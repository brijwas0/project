import React from 'react';
import { PlaceCard } from './PlaceCard';
import { Sparkles, Frown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PlaceGrid({ places, isFavorite, onToggleFavorite, onSelectPlace, onOpenDetails, onResetFilter }) {
  if (places.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-4 shadow-sm">
          <Frown className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-extrabold text-slate-800">No matching places found</h3>
        <p className="text-sm font-medium text-slate-500 max-w-md mx-auto mt-1 mb-6">
          We couldn't find any places matching your current category filter or search terms.
        </p>
        <button
          onClick={onResetFilter}
          className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 transition-all"
        >
          View All Places
        </button>
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-6">
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence>
          {places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isFavorite={isFavorite(place.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectPlace}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
