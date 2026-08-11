import React from 'react';
import { X, Star, MapPin, Clock, Heart, Navigation, Share2, Tag, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PlaceDetailsModal({ place, onClose, isFavorite, onToggleFavorite, onSelectOnMap }) {
  if (!place) return null;

  const handleDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
    window.open(url, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: place.name,
        text: place.description,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 my-8 border border-slate-200"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Hero Image */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-100">
            <img
              src={place.image}
              alt={place.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {/* Top Bar Badges */}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-slate-900 font-extrabold text-xs shadow-md">
                {place.categoryName}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500 text-white font-extrabold text-xs shadow-md">
                {place.priceLevel}
              </span>
            </div>

            {/* Hero Overlay Info */}
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-1">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{place.rating}</span>
                <span className="text-white/70 font-normal">({place.reviewsCount} reviews)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {place.name}
              </h2>
            </div>
          </div>

          {/* Content Body */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Quick Metadata Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Distance</p>
                  <p className="text-xs font-bold text-slate-800">{place.distance} away</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-600">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Opening Hours</p>
                  <p className="text-xs font-bold text-slate-800 truncate">{place.openingHours}</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3 col-span-2 sm:col-span-1">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">Visit Duration</p>
                  <p className="text-xs font-bold text-slate-800">{place.recommendedTime || '1-2 hours'}</p>
                </div>
              </div>
            </div>

            {/* Quote / Highlight */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100/80 text-indigo-900 font-semibold text-sm italic">
              "{place.shortDesc}"
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-slate-900 text-sm">About this Place</h4>
              <p className="text-slate-600 text-sm font-medium leading-relaxed">
                {place.description}
              </p>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-900 text-sm">Address & Location</h4>
              <p className="text-slate-600 text-xs font-medium flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>{place.address}</span>
              </p>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {place.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1"
                >
                  <Tag className="w-3 h-3 text-slate-400" />
                  {tag}
                </span>
              ))}
            </div>

            {/* Action Buttons Footer */}
            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleFavorite(place.id)}
                  className={`p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-bold ${
                    isFavorite
                      ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/25'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
                  <span>{isFavorite ? 'Saved' : 'Save Place'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-2"
                  title="Share Place"
                >
                  <Share2 className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    onSelectOnMap(place);
                    onClose();
                  }}
                  className="px-4 py-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-2 transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>View on Map</span>
                </button>

                <button
                  onClick={handleDirections}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
