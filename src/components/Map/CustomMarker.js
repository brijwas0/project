import L from 'leaflet';

const CATEGORY_EMOJIS = {
  tourist: '🏛️',
  restaurant: '🍔',
  cafe: '☕',
  hotel: '🏨',
  park: '🌳',
  shopping: '🛍️',
  entertainment: '🎭'
};

const CATEGORY_BG_COLORS = {
  tourist: '#FD79A8',
  restaurant: '#FF7675',
  cafe: '#E17055',
  hotel: '#74B9FF',
  park: '#00B894',
  shopping: '#A29BFE',
  entertainment: '#FDCB6E'
};

export function createCartoonMarkerIcon(place, isSelected = false) {
  const emoji = CATEGORY_EMOJIS[place.category] || '📍';
  const bgColor = CATEGORY_BG_COLORS[place.category] || '#6C5CE7';

  const html = `
    <div class="relative group cursor-pointer" style="transform: translate(-50%, -100%);">
      ${isSelected ? `
        <div class="absolute -inset-2 rounded-full bg-indigo-500/30 animate-ping"></div>
        <div class="absolute -inset-4 rounded-full border-2 border-indigo-500/60 animate-pulse-ring"></div>
      ` : ''}
      
      <div class="relative flex flex-col items-center">
        <!-- Floating Marker Pill -->
        <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-white font-extrabold text-xs shadow-xl transition-all duration-300 ${isSelected ? 'scale-125 z-50 ring-4 ring-white ring-offset-2' : 'hover:scale-110'}" style="background-color: ${bgColor}; box-shadow: 0 8px 20px ${bgColor}55;">
          <span class="text-base">${emoji}</span>
          <span class="truncate max-w-[90px] font-bold">${place.name.split(' ')[0]}</span>
          <span class="bg-white/30 text-white text-[10px] px-1.5 py-0.2 rounded-md font-bold">★${place.rating}</span>
        </div>

        <!-- Pin Tip Pointer -->
        <div class="w-3 h-3 rotate-45 -mt-1.5 rounded-xs" style="background-color: ${bgColor};"></div>
        
        <!-- Shadow Circle -->
        <div class="w-6 h-2 bg-black/20 rounded-full blur-[2px] mt-0.5"></div>
      </div>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: 'custom-cartoon-marker-wrapper',
    iconSize: [40, 40],
    iconAnchor: [20, 40]
  });
}
