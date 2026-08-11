import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { CartoonClouds } from './CartoonClouds';
import { createCartoonMarkerIcon } from './CustomMarker';
import { MapControls } from './MapControls';
import { CITY_METADATA } from '../../data/places';
import { Star, MapPin, ArrowRight, Heart, Sparkles, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper component to control Map center and zoom programmatically
function MapViewController({ center, zoom, selectedPlace }) {
  const map = useMap();

  useEffect(() => {
    if (selectedPlace) {
      map.flyTo([selectedPlace.lat, selectedPlace.lng], 15, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    } else if (center) {
      map.flyTo([center.lat, center.lng], zoom || 13, {
        duration: 1.2
      });
    }
  }, [center, zoom, selectedPlace, map]);

  return null;
}

export function CityMap({
  places,
  selectedPlace,
  onSelectPlace,
  onOpenDetails,
  cityCenter = CITY_METADATA.center,
  zoom = CITY_METADATA.zoom,
  itineraryRoute = [],
  isFavorite,
  onToggleFavorite
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapEngine, setMapEngine] = useState('cartoon'); // 'cartoon' | 'google'
  const mapRef = useRef(null);

  const handleZoomIn = () => {
    if (mapRef.current) mapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapRef.current) mapRef.current.zoomOut();
  };

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.flyTo([cityCenter.lat, cityCenter.lng], zoom, { duration: 1.2 });
    }
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`relative w-full transition-all duration-300 ${
      isFullscreen
        ? 'fixed inset-0 z-50 p-4 bg-slate-900/80 backdrop-blur-xl'
        : 'h-[460px] sm:h-[540px] rounded-3xl shadow-xl border-4 border-white/80 overflow-hidden'
    }`}>
      
      {/* Cartoon Clouds Animation Overlay */}
      <CartoonClouds />

      {/* Floating Category Legend Pill */}
      <div className="absolute top-4 left-4 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg text-xs font-extrabold text-slate-700">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>Cartoon Map • {places.length} markers</span>
      </div>

      {/* Floating Map Controls */}
      <MapControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onRecenter={handleRecenter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        mapEngine={mapEngine}
        onToggleEngine={() => setMapEngine(mapEngine === 'cartoon' ? 'google' : 'cartoon')}
      />

      {/* Leaflet Interactive Map Container */}
      <MapContainer
        center={[cityCenter.lat, cityCenter.lng]}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%' }}
        ref={mapRef}
        zoomControl={false}
      >
        {/* Custom Cartoon Styled Tile Layer (CartoDB Voyager / Positron with saturation filter) */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          className="cartoon-tile-layer"
          maxZoom={19}
        />

        {/* Viewport Smooth Controller */}
        <MapViewController center={cityCenter} zoom={zoom} selectedPlace={selectedPlace} />

        {/* Custom Animated Cartoon Markers */}
        {places.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          return (
            <Marker
              key={place.id}
              position={[place.lat, place.lng]}
              icon={createCartoonMarkerIcon(place, isSelected)}
              eventHandlers={{
                click: () => onSelectPlace(place)
              }}
            />
          );
        })}
      </MapContainer>

      {/* Floating Selected Place Info Card Overlay */}
      <AnimatePresence>
        {selectedPlace && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-sm z-30"
          >
            <div className="glass-panel p-3.5 rounded-2xl shadow-2xl border border-white/80 bg-white/95">
              <div className="flex gap-3">
                <img
                  src={selectedPlace.image}
                  alt={selectedPlace.name}
                  className="w-20 h-20 rounded-xl object-cover shadow-sm shrink-0"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-extrabold text-slate-900 text-sm truncate">
                      {selectedPlace.name}
                    </h4>
                    <button
                      onClick={() => onToggleFavorite(selectedPlace.id)}
                      className={`p-1 rounded-full ${isFavorite(selectedPlace.id) ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                    >
                      <Heart className={`w-4 h-4 ${isFavorite(selectedPlace.id) ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {selectedPlace.shortDesc}
                  </p>

                  <div className="flex items-center gap-3 text-xs mt-2">
                    <span className="font-bold text-amber-500 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {selectedPlace.rating}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600 font-semibold flex items-center gap-0.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedPlace.distance}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="font-extrabold text-emerald-600">
                      {selectedPlace.priceLevel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onOpenDetails(selectedPlace)}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm transition-all"
                >
                  <span>Explore Place</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onSelectPlace(null)}
                  className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
