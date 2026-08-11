/**
 * QuickShare — Signaling Server
 * Handles WebRTC signaling via Socket.io rooms.
 * No files stored; only ephemeral connection metadata held in memory.
 */

const express = require("express");
const http    = require("http");
const { Server } = require("socket.io");
const path    = require("path");
const os      = require("os");

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: "*" },
  maxHttpBufferSize: 1e7  // 10 MB cap for signaling payloads
});

const PORT = process.env.PORT || 4321;

// Serve static frontend
app.use(express.static(path.join(__dirname, "../public")));

// In-memory room registry: roomId → Set of socketIds
const rooms = new Map();

io.on("connection", (socket) => {
  console.log(`[+] Connected : ${socket.id}`);

  /* ── Join Room ─────────────────────────────────────────────── */
  socket.on("join-room", (roomId) => {
    if (!roomId || typeof roomId !== "string") return;
    roomId = roomId.trim().toUpperCase();

    // Leave any previous room first (handles retries cleanly)
    const prevRoom = socket.data.roomId;
    if (prevRoom && prevRoom !== roomId && rooms.has(prevRoom)) {
      rooms.get(prevRoom).delete(socket.id);
      if (rooms.get(prevRoom).size === 0) rooms.delete(prevRoom);
      socket.leave(prevRoom);
      console.log(`[Room ${prevRoom}] ${socket.id} auto-left (joining new room)`);
    }

    if (!rooms.has(roomId)) rooms.set(roomId, new Set());
    const room = rooms.get(roomId);

    if (room.size >= 2) {
      socket.emit("room-full");
      return;
    }

    room.add(socket.id);
    socket.join(roomId);
    socket.data.roomId = roomId;

    const peerCount = room.size;
    console.log(`[Room ${roomId}] ${socket.id} joined (${peerCount}/2)`);

    socket.emit("room-joined", { roomId, peerCount });

    if (peerCount === 2) {
      io.to(roomId).emit("peer-connected");
    }
  });

  /* ── Leave Room (explicit — called by goHome) ───────────────── */
  socket.on("leave-room", () => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    if (rooms.has(roomId)) {
      rooms.get(roomId).delete(socket.id);
      if (rooms.get(roomId).size === 0) {
        rooms.delete(roomId);
      } else {
        socket.to(roomId).emit("peer-disconnected");
      }
    }
    socket.leave(roomId);
    socket.data.roomId = null;
    console.log(`[Room ${roomId}] ${socket.id} left explicitly`);
  });

  /* ── WebRTC Signaling (relay only, no inspection) ───────────── */
  socket.on("offer", ({ roomId, offer }) => {
    socket.to(roomId).emit("offer", { offer });
  });

  socket.on("answer", ({ roomId, answer }) => {
    socket.to(roomId).emit("answer", { answer });
  });

  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", { candidate });
  });


  /* ── Disconnect ─────────────────────────────────────────────── */
  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;
    if (roomId && rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.delete(socket.id);
      if (room.size === 0) {
        rooms.delete(roomId);
      } else {
        io.to(roomId).emit("peer-disconnected");
      }
    }
    console.log(`[-] Disconnected: ${socket.id}`);
  });
});

/* ── Start ─────────────────────────────────────────────────────── */
function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const iface of Object.values(nets)) {
    for (const net of iface) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "localhost";
}

server.listen(PORT, "0.0.0.0", () => {
  const localIP = getLocalIP();
  console.log(`
⚡ QuickShare server is running!
   Local   → http://localhost:${PORT}
   Network → http://${localIP}:${PORT}

   Open the Network URL on your phone (same WiFi).
`);
});