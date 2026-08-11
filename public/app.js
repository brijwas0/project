/**
 * QuickShare · app.js
 *
 * WebRTC Flow:
 *  - Receiver joins room first, waits.
 *  - Sender scans QR / enters Room ID, joins room.
 *  - Server emits "peer-connected" to both.
 *  - Sender (peerCount === 2) creates offer → sends over signaling.
 *  - Receiver answers.
 *  - ICE candidates exchanged.
 *  - DataChannel opens → both sides are live.
 *
 * Data Transfer:
 *  - Text  : JSON string { type:"text", content:"..." }
 *  - File  : JSON "file-start" → ArrayBuffer chunks → JSON "file-end"
 */

"use strict";

/* ─────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────── */
const ICE_SERVERS = [
  // Google STUN (most reliable)
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun3.l.google.com:19302" },
  // Open Relay TURN — UDP port 80
  {
    urls: "turn:openrelay.metered.ca:80",
    username: "openrelayproject",
    credential: "openrelayproject"
  },
  // Open Relay TURN — TCP port 443 (works through most firewalls)
  {
    urls: "turn:openrelay.metered.ca:443?transport=tcp",
    username: "openrelayproject",
    credential: "openrelayproject"
  },
  // Backup TURN via TLS
  {
    urls: "turns:openrelay.metered.ca:443",
    username: "openrelayproject",
    credential: "openrelayproject"
  }
];

const CHUNK_SIZE = 16 * 1024; // 16 KB

/* ─────────────────────────────────────────────────────────────
   STATE
───────────────────────────────────────────────────────────── */
let socket          = null;
let peerConn        = null;
let dataChannel     = null;
let currentMode     = null;   // "send" | "receive"
let currentRoomId   = null;
let isSender        = false;  // true when this peer is the one who creates the offer
let qrScanner       = null;

// Incoming file assembly
let inMeta      = null;
let inChunks    = [];
let inReceived  = 0;

// File to send (persists across the compose → panel transition)
let pendingFile = null;

// ICE candidate queue — holds candidates that arrive before remoteDescription is set
let iceCandidateQueue = [];
let connectionTimer   = null;

/* ─────────────────────────────────────────────────────────────
   DOM HELPERS
───────────────────────────────────────────────────────────── */
const $  = (id) => document.getElementById(id);
const show = (id) => $( id)?.classList.remove("hidden");
const hide = (id) => $( id)?.classList.add("hidden");

function showScreen(name) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(`screen-${name}`)?.classList.add("active");
}

/* ─────────────────────────────────────────────────────────────
   TOAST NOTIFICATIONS
───────────────────────────────────────────────────────────── */
let toastTimer = null;
function toast(msg, type = "info", duration = 4000) {
  const el = $("toast");
  if (!el) return;
  clearTimeout(toastTimer);

  el.textContent = msg;
  el.className   = `toast visible ${type}`;

  toastTimer = setTimeout(() => {
    el.classList.add("gone");
    setTimeout(() => { el.className = "toast hidden"; }, 350);
  }, duration);
}

/* ─────────────────────────────────────────────────────────────
   SOCKET — created once, reused
───────────────────────────────────────────────────────────── */
function getSocket() {
  if (socket && socket.connected) return socket;

  socket = io({ transports: ["websocket", "polling"] });

  socket.on("connect", () => {
    console.log("[socket] connected:", socket.id);
  });

  socket.on("connect_error", (err) => {
    console.error("[socket] error:", err.message);
    toast("Server connection error. Refresh and try again.", "danger");
  });

  socket.on("disconnect", (reason) => {
    console.log("[socket] disconnected:", reason);
  });

  /* ── Signaling events ── */
  socket.on("room-full", () => {
    toast("Room is full. Try a different Room ID.", "danger");
    goHome();
  });

  socket.on("room-joined", ({ roomId, peerCount }) => {
    console.log(`[room] joined ${roomId} — peer #${peerCount}`);
    currentRoomId = roomId;

    // The second peer to join is always the sender; they create the offer
    if (peerCount === 2) {
      isSender = true;
      startConnectionTimer();
      startOffer();
    }
  });

  socket.on("offer", async ({ offer }) => {
    console.log("[webrtc] received offer");
    startConnectionTimer();
    try {
      await ensurePeerConn();
      await peerConn.setRemoteDescription(new RTCSessionDescription(offer));
      // Drain any ICE candidates that arrived before remote description was ready
      await drainIceCandidateQueue();
      const answer = await peerConn.createAnswer();
      await peerConn.setLocalDescription(answer);
      socket.emit("answer", { roomId: currentRoomId, answer });
    } catch (err) {
      console.error("[webrtc] offer handling failed:", err);
      toast("WebRTC negotiation failed. Please try again.", "danger");
    }
  });

  socket.on("answer", async ({ answer }) => {
    console.log("[webrtc] received answer");
    try {
      await peerConn.setRemoteDescription(new RTCSessionDescription(answer));
      // Drain any ICE candidates that arrived before remote description was ready
      await drainIceCandidateQueue();
    } catch (err) {
      console.error("[webrtc] answer handling failed:", err);
    }
  });

  // ICE candidate handler: queue if peerConn or remoteDescription not ready yet
  socket.on("ice-candidate", async ({ candidate }) => {
    if (!candidate) return;
    if (peerConn && peerConn.remoteDescription) {
      try {
        await peerConn.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.warn("[ice] addIceCandidate failed:", err.message);
      }
    } else {
      // Queue for later — will be drained after setRemoteDescription
      console.log("[ice] queuing candidate (no remoteDescription yet)");
      iceCandidateQueue.push(candidate);
    }
  });

  socket.on("peer-connected", () => {
    console.log("[room] peer joined the room");

    if (currentMode === "receive") {
      hide("recv-waiting");
      show("recv-connecting");
    } else if (currentMode === "send") {
      // Ensure connecting overlay is visible on sender side too
      hide("send-connect");
      show("send-connecting");
    }
  });

  socket.on("peer-disconnected", () => {
    console.log("[room] peer left via socket");
    onPeerGone("🔌 The other device disconnected.");
  });

  return socket;
}

/* ─────────────────────────────────────────────────────────────
   ICE CANDIDATE QUEUE — drain after remoteDescription is set
───────────────────────────────────────────────────────────── */
async function drainIceCandidateQueue() {
  console.log(`[ice] draining ${iceCandidateQueue.length} queued candidate(s)`);
  while (iceCandidateQueue.length > 0) {
    const candidate = iceCandidateQueue.shift();
    try {
      await peerConn.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      console.warn("[ice] queued candidate failed:", err.message);
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   CONNECTION TIMEOUT — fail gracefully if ICE takes too long
───────────────────────────────────────────────────────────── */
function startConnectionTimer() {
  clearTimeout(connectionTimer);
  connectionTimer = setTimeout(() => {
    if (!dataChannel || dataChannel.readyState !== "open") {
      toast("Connection timed out. Check your network and try again.", "danger", 6000);
      // Don't auto-go-home — let user decide. Just surface the error.
    }
  }, 30000);
}

function clearConnectionTimer() {
  clearTimeout(connectionTimer);
  connectionTimer = null;
}

/* ─────────────────────────────────────────────────────────────
   WEBRTC — PEER CONNECTION
───────────────────────────────────────────────────────────── */
async function ensurePeerConn() {
  if (peerConn) return;

  peerConn = new RTCPeerConnection({
    iceServers: ICE_SERVERS,
    iceTransportPolicy: "all"
  });

  /* ICE candidates → relay to other peer */
  peerConn.onicecandidate = ({ candidate }) => {
    if (candidate) {
      socket.emit("ice-candidate", { roomId: currentRoomId, candidate });
    }
  };

  // Log all ICE candidates for debugging
  peerConn.onicecandidateerror = (e) => {
    console.warn("[ice] candidate error:", e.errorCode, e.errorText, e.url);
  };

  /*
   * ICE connection state
   * ──────────────────────────────────────────
   * "disconnected" → transient blip, wait 5 s then give up
   * "failed"       → ICE is permanently stuck, show disconnect
   * NOTE: we do NOT call restartIce() — it requires re-sending a new
   *       offer/answer through the signaling server which this app
   *       doesn’t support after initial negotiation.
   */
  peerConn.oniceconnectionstatechange = () => {
    const state = peerConn?.iceConnectionState;
    console.log("[ice state]", state);

    if (state === "disconnected") {
      toast("⚠️ Connection interrupted — trying to recover…", "danger", 5000);
      // Give WebRTC 6 s to self-recover (it often does on transient blips)
      clearTimeout(window._iceRecoveryTimer);
      window._iceRecoveryTimer = setTimeout(() => {
        if (peerConn && peerConn.iceConnectionState === "disconnected") {
          onPeerGone("🔌 Connection could not recover. Please reconnect.");
        }
      }, 6000);
    }

    if (state === "failed") {
      clearTimeout(window._iceRecoveryTimer);
      onPeerGone("❌ ICE negotiation failed. Both devices must be on the same WiFi, or try again.");
    }
  };

  /*
   * Overall peer connection state
   * Only act on "failed" — "closed" is handled by dc.onclose / onPeerGone
   */
  peerConn.onconnectionstatechange = () => {
    const state = peerConn?.connectionState;
    console.log("[peer conn state]", state);
    if (state === "failed") {
      clearTimeout(window._iceRecoveryTimer);
      onPeerGone("❌ Connection failed. Please go back and try again.");
    }
  };

  /* Receiver side: DataChannel arrives via this event */
  peerConn.ondatachannel = (event) => {
    console.log("[dc] received data channel from sender");
    attachDataChannel(event.channel);
  };
}

/* ─────────────────────────────────────────────────────────────
   WEBRTC — SENDER CREATES OFFER
───────────────────────────────────────────────────────────── */
async function startOffer() {
  console.log("[webrtc] creating offer as sender");
  try {
    await ensurePeerConn();

    // Sender owns the DataChannel
    dataChannel = peerConn.createDataChannel("quickshare", {
      ordered: true
    });
    attachDataChannel(dataChannel);

    const offer = await peerConn.createOffer();
    await peerConn.setLocalDescription(offer);
    socket.emit("offer", { roomId: currentRoomId, offer });
  } catch (err) {
    console.error("[webrtc] startOffer failed:", err);
    toast("Failed to initiate connection. Please retry.", "danger");
  }
}

/* ─────────────────────────────────────────────────────────────
   DATA CHANNEL — EVENTS
───────────────────────────────────────────────────────────── */
function attachDataChannel(dc) {
  dataChannel = dc;
  dc.binaryType = "arraybuffer";

  dc.onopen = () => {
    console.log("[dc] open — P2P ready!");
    clearTimeout(window._iceRecoveryTimer);
    onConnected();
  };

  dc.onclose = () => {
    console.log("[dc] closed");
    // Only surface as an error if we were actually connected (not just cleaning up)
    if (currentMode !== null) {
      onPeerGone("🔌 Data channel closed. The other device may have left.");
    }
  };

  dc.onerror = (err) => {
    console.error("[dc] error:", err);
    onPeerGone("❌ Data channel error. Please reconnect.");
  };

  dc.onmessage = (event) => handleIncoming(event.data);
}

/* ─────────────────────────────────────────────────────────────
   INCOMING DATA HANDLING (receiver side)
───────────────────────────────────────────────────────────── */
function handleIncoming(data) {
  if (typeof data === "string") {
    let msg;
    try { msg = JSON.parse(data); } catch (_) {
      // Plain string → treat as text
      displayReceivedText(data);
      return;
    }

    if (msg.type === "text") {
      displayReceivedText(msg.content);
      return;
    }

    if (msg.type === "file-start") {
      inMeta     = msg;
      inChunks   = [];
      inReceived = 0;
      show("recv-transfer-indicator");
      show("recv-progress");
      setProgress("recv-progress-fill", "recv-progress-label", 0);
      return;
    }

    if (msg.type === "file-end") {
      assembleFile();
      return;
    }

    return;
  }

  // Binary chunk
  if (data instanceof ArrayBuffer && inMeta) {
    inChunks.push(data);
    inReceived += data.byteLength;
    const pct = Math.min(100, Math.round((inReceived / inMeta.size) * 100));
    setProgress("recv-progress-fill", "recv-progress-label", pct);
  }
}

function displayReceivedText(text) {
  $("recv-text").textContent = text;
  show("recv-data");
  show("recv-text-wrap");
}

function assembleFile() {
  const blob = new Blob(inChunks, { type: inMeta.fileType || "application/octet-stream" });
  const url  = URL.createObjectURL(blob);
  const link = $("download-link");
  link.href     = url;
  link.download = inMeta.name;

  $("recv-file-name").textContent = inMeta.name;
  $("recv-file-size").textContent = formatBytes(inMeta.size);

  hide("recv-transfer-indicator");
  hide("recv-progress");
  show("recv-data");
  show("recv-file-wrap");
}

/* ─────────────────────────────────────────────────────────────
   CONNECTED — update UI
───────────────────────────────────────────────────────────── */
function onConnected() {
  clearConnectionTimer(); // ICE succeeded — cancel the timeout

  if (currentMode === "receive") {
    hide("recv-connecting");
    show("recv-connected-banner");
    // Data panel auto-populates as transfers arrive
    show("recv-data");
  } else {
    // Sender
    hide("send-connecting");
    show("send-connected-banner");
    setTimeout(() => {
      hide("send-connected-banner");
      show("send-panel");
    }, 1500);
  }
}

/* ─────────────────────────────────────────────────────────────
   PEER GONE — connection interrupted or closed
   Shows a full-screen overlay with reason + "Go Back" button.
   Guards against double-firing with a flag.
───────────────────────────────────────────────────────────── */
let _peerGoneFired = false;
function onPeerGone(reason) {
  if (_peerGoneFired) return;
  _peerGoneFired = true;

  clearConnectionTimer();
  clearTimeout(window._iceRecoveryTimer);
  console.warn("[conn] peer gone:", reason);

  // Tear down WebRTC without triggering dc.onclose again
  if (dataChannel) {
    dataChannel.onclose = null;
    dataChannel.onerror = null;
    try { dataChannel.close(); } catch (_) {}
    dataChannel = null;
  }
  if (peerConn) {
    peerConn.oniceconnectionstatechange = null;
    peerConn.onconnectionstatechange    = null;
    try { peerConn.close(); } catch (_) {}
    peerConn = null;
  }

  // Show disconnect overlay
  const overlay = $("disconnect-overlay");
  const msgEl   = $("disconnect-msg");
  if (overlay && msgEl) {
    msgEl.textContent = reason;
    show("disconnect-overlay");
  } else {
    // Fallback if overlay not in DOM yet
    toast(reason, "danger", 8000);
  }
}

/* ─────────────────────────────────────────────────────────────
   SEND TEXT
───────────────────────────────────────────────────────────── */
function sendText(text) {
  if (!isChannelReady()) return;
  dataChannel.send(JSON.stringify({ type: "text", content: text }));
  setSendStatus("✅ Text sent!", "success");
}

/* ─────────────────────────────────────────────────────────────
   SEND FILE (chunked)
───────────────────────────────────────────────────────────── */
function sendFile(file) {
  if (!isChannelReady()) return;

  // Send metadata
  dataChannel.send(JSON.stringify({
    type:     "file-start",
    name:     file.name,
    size:     file.size,
    fileType: file.type
  }));

  show("send-progress");
  setProgress("send-progress-fill", "send-progress-label", 0);

  const reader = new FileReader();
  let offset = 0;

  reader.onload = (e) => {
    // Back-pressure: wait for buffer to drain before sending more
    const sendChunk = () => {
      if (dataChannel.bufferedAmount > CHUNK_SIZE * 8) {
        setTimeout(sendChunk, 50);
        return;
      }
      dataChannel.send(e.target.result);
      offset += e.target.result.byteLength;
      const pct = Math.min(100, Math.round((offset / file.size) * 100));
      setProgress("send-progress-fill", "send-progress-label", pct);

      if (offset < file.size) {
        readNext();
      } else {
        dataChannel.send(JSON.stringify({ type: "file-end" }));
        hide("send-progress");
        setSendStatus("✅ File sent!", "success");
      }
    };
    sendChunk();
  };

  reader.onerror = () => setSendStatus("❌ File read error.", "danger");

  function readNext() {
    reader.readAsArrayBuffer(file.slice(offset, offset + CHUNK_SIZE));
  }

  readNext();
}

function isChannelReady() {
  if (!dataChannel || dataChannel.readyState !== "open") {
    toast("Not connected yet. Wait for the P2P link to open.", "danger");
    return false;
  }
  return true;
}

/* ─────────────────────────────────────────────────────────────
   ROOM & CONNECTION HELPERS
───────────────────────────────────────────────────────────── */
function generateRoomId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no confusable chars
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function joinRoom(roomId) {
  const s = getSocket();
  s.emit("join-room", roomId);
}

function connectToRoom(roomId) {
  roomId = roomId.trim().toUpperCase();
  if (!roomId || roomId.length !== 8) {
    toast("Enter a valid 8-character Room ID.", "danger");
    return;
  }

  hide("send-connect");
  show("send-connecting");
  currentRoomId = roomId;
  joinRoom(roomId);
}

/* ─────────────────────────────────────────────────────────────
   QR — GENERATE
───────────────────────────────────────────────────────────── */
function generateQR(roomId) {
  const container = $("qr-container");
  container.innerHTML = "";
  new QRCode(container, {
    text:         roomId,
    width:        180,
    height:       180,
    colorDark:    "#000000",
    colorLight:   "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
}

/* ─────────────────────────────────────────────────────────────
   QR — SCAN
───────────────────────────────────────────────────────────── */
function startQRScanner() {
  show("send-scanner-wrap");

  // Small delay so the DOM is visible before initializing camera
  setTimeout(() => {
    qrScanner = new Html5Qrcode("qr-reader");
    qrScanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      (decoded) => {
        stopQRScanner();
        connectToRoom(decoded.trim().toUpperCase());
      },
      (_err) => { /* per-frame errors are normal, ignore */ }
    ).catch((err) => {
      console.warn("[qr] camera error:", err);
      stopQRScanner();
      toast("Camera not available. Enter the Room ID manually.", "danger");
    });
  }, 100);
}

function stopQRScanner() {
  if (qrScanner) {
    qrScanner.stop().catch(() => {});
    qrScanner.clear?.();
    qrScanner = null;
  }
  hide("send-scanner-wrap");
}

/* ─────────────────────────────────────────────────────────────
   UTILITY
───────────────────────────────────────────────────────────── */
function setProgress(fillId, labelId, pct) {
  $(fillId).style.width    = `${pct}%`;
  $(labelId).textContent   = `${pct}%`;
}

function formatBytes(n) {
  if (n < 1024)            return `${n} B`;
  if (n < 1024 * 1024)     return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3)       return `${(n / 1024 / 1024).toFixed(2)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

function setSendStatus(msg, type) {
  const el = $("send-status");
  el.textContent = msg;
  el.className   = `status-badge ${type}`;
  show("send-status");
  setTimeout(() => hide("send-status"), 4000);
}

function isMobile() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

/* ─────────────────────────────────────────────────────────────
   RESET / GO HOME
───────────────────────────────────────────────────────────── */
function goHome() {
  stopQRScanner();

  // Tell server to free the room slot immediately
  if (socket && socket.connected && currentRoomId) {
    socket.emit("leave-room");
  }

  // Null out handlers before closing to prevent onPeerGone re-entry
  if (dataChannel) {
    dataChannel.onclose = null;
    dataChannel.onerror = null;
    try { dataChannel.close(); } catch (_) {}
    dataChannel = null;
  }
  if (peerConn) {
    peerConn.oniceconnectionstatechange = null;
    peerConn.onconnectionstatechange    = null;
    peerConn.ondatachannel              = null;
    try { peerConn.close(); } catch (_) {}
    peerConn = null;
  }

  // Don't destroy socket — reuse the connection
  clearConnectionTimer();
  clearTimeout(window._iceRecoveryTimer);
  iceCandidateQueue = [];
  currentMode   = null;
  currentRoomId = null;
  isSender      = false;
  pendingFile   = null;
  inMeta        = null;
  inChunks      = [];


  // Reset receive screen
  show("recv-waiting");
  hide("recv-connecting");
  hide("recv-connected-banner");
  hide("recv-data");
  hide("recv-text-wrap");
  hide("recv-file-wrap");
  hide("recv-progress");
  $("recv-text").textContent = "";
  $("qr-container").innerHTML = "";

  // Reset send screen
  show("send-connect");
  hide("send-scanner-wrap");
  hide("send-connecting");
  hide("send-connected-banner");
  hide("send-panel");
  hide("send-progress");
  hide("send-status");
  $("send-text-input").value = "";
  $("manual-room-id").value  = "";
  $("drop-zone").classList.remove("has-file", "drag-over");
  $("drop-zone-content").innerHTML = `<span class="drop-icon">📁</span><span class="drop-text">Click or drag a file here</span>`;

  // Reset disconnect overlay
  hide("disconnect-overlay");
  _peerGoneFired = false;
  clearTimeout(window._iceRecoveryTimer);

  showScreen("home");
}

/* ─────────────────────────────────────────────────────────────
   DROP ZONE SETUP
───────────────────────────────────────────────────────────── */
function setupDropZone() {
  const zone  = $("drop-zone");
  const input = $("file-input");

  const updateZone = (file) => {
    pendingFile = file;
    zone.classList.add("has-file");
    $("drop-zone-content").innerHTML =
      `<span class="drop-icon">✅</span><span class="drop-text">${file.name} (${formatBytes(file.size)})</span>`;
  };

  zone.addEventListener("click", (e) => {
    // Don't double-trigger if clicking the hidden input itself
    if (e.target === input) return;
    input.click();
  });

  input.addEventListener("change", () => {
    if (input.files[0]) updateZone(input.files[0]);
  });

  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    zone.classList.add("drag-over");
  });

  zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));

  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("drag-over");
    const file = e.dataTransfer.files[0];
    if (file) {
      // Sync to input for consistency
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      updateZone(file);
    }
  });
}

/* ─────────────────────────────────────────────────────────────
   BOOT — wire up all event listeners after DOM is ready
───────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {

  /* ── Mobile hint: auto-reorder cards ── */
  if (isMobile()) {
    // On mobile, put Send first
    $("btn-send").style.order = "-1";
  }

  /* ── Home: Receive ── */
  $("btn-receive").addEventListener("click", () => {
    currentMode = "receive";
    isSender    = false;

    const roomId = generateRoomId();
    currentRoomId = roomId;

    $("room-id-display").textContent = roomId;
    generateQR(roomId);
    showScreen("receive");

    // Join the room on the signaling server
    joinRoom(roomId);
  });

  /* ── Home: Send ── */
  $("btn-send").addEventListener("click", () => {
    currentMode = "send";
    showScreen("send");
  });

  /* ── Back buttons ── */
  $("back-from-receive").addEventListener("click", goHome);
  $("back-from-send").addEventListener("click", goHome);
  $("btn-disconnect-back").addEventListener("click", goHome);


  /* ── Copy Room ID ── */
  $("copy-room-id").addEventListener("click", () => {
    if (!currentRoomId) return;
    navigator.clipboard.writeText(currentRoomId)
      .then(() => toast("Room ID copied!", "success", 2000))
      .catch(() => toast("Copy failed — select text manually.", "danger"));
  });

  /* ── Scan QR ── */
  $("btn-open-scanner").addEventListener("click", () => {
    hide("send-connect");
    startQRScanner();
  });

  $("btn-cancel-scan").addEventListener("click", () => {
    stopQRScanner();
    show("send-connect");
  });

  /* ── Manual connect ── */
  $("btn-manual-connect").addEventListener("click", () => {
    connectToRoom($("manual-room-id").value);
  });

  $("manual-room-id").addEventListener("keydown", (e) => {
    if (e.key === "Enter") connectToRoom($("manual-room-id").value);
    // Auto-uppercase as user types
    e.target.value = e.target.value.toUpperCase();
  });

  $("manual-room-id").addEventListener("input", (e) => {
    e.target.value = e.target.value.toUpperCase();
  });

  /* ── Send Text ── */
  $("btn-send-text").addEventListener("click", () => {
    const text = $("send-text-input").value.trim();
    if (!text) { toast("Nothing to send — type some text first.", "danger"); return; }
    sendText(text);
  });

  /* ── Send File ── */
  $("btn-send-file").addEventListener("click", () => {
    if (!pendingFile) { toast("No file selected yet.", "danger"); return; }
    sendFile(pendingFile);
  });

  /* ── Copy received text ── */
  $("copy-recv-text").addEventListener("click", () => {
    const txt = $("recv-text").textContent;
    if (!txt) return;
    navigator.clipboard.writeText(txt)
      .then(() => {
        $("copy-recv-text").textContent = "✓ Copied!";
        setTimeout(() => { $("copy-recv-text").textContent = "⧉ Copy"; }, 2000);
      })
      .catch(() => toast("Copy failed.", "danger"));
  });

  /* ── Drop zone ── */
  setupDropZone();

  /* ── Pre-connect socket ── */
  // Eagerly open socket so first interaction is fast
  getSocket();

  console.log("⚡ QuickShare ready.");
});