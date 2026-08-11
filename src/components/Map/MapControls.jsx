import React from 'react';
import { Plus, Minus, Navigation, Maximize2, Minimize2, Map } from 'lucide-react';

export function MapControls({ onZoomIn, onZoomOut, onRecenter, isFullscreen, onToggleFullscreen, mapEngine, onToggleEngine }) {
  return (
    <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
      {/* Zoom Controls */}
      <div className="flex flex-col rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg overflow-hidden">
        <button
          onClick={onZoomIn}
          className="p-2.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border-b border-slate-100"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={onZoomOut}
          className="p-2.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Recenter Location Button */}
      <button
        onClick={onRecenter}
        className="p-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all hover:scale-105"
        title="Re-center Map"
      >
        <Navigation className="w-4 h-4" />
      </button>

      {/* Toggle Map Engine (Cartoon vs Google Maps) */}
      <button
        onClick={onToggleEngine}
        className="px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg text-slate-700 hover:text-indigo-600 font-bold text-xs flex items-center gap-1.5 transition-all"
        title="Toggle Map Engine"
      >
        <Map className="w-3.5 h-3.5 text-amber-500" />
        <span className="hidden sm:inline">{mapEngine === 'cartoon' ? 'Cartoon' : 'Google'}</span>
      </button>

      {/* Fullscreen Toggle */}
      <button
        onClick={onToggleFullscreen}
        className="p-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg text-slate-700 hover:bg-slate-100 transition-all"
        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
      </button>
    </div>
  );
}
