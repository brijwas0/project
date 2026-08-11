import React from 'react';
import { PlaceCard } from './PlaceCard';
import { Heart, Trash2, Compass, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function SavedPlaces({ places, favorites, isFavorite, onToggleFavorite, onSelectPlace, onOpenDetails, onClearAll, onExploreMore }) {
  const savedPlacesList = places.filter(p => favorites.includes(p.id));

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 font-extrabold text-xl shadow-sm">
            ❤️
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Saved Places
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              You have {savedPlacesList.length} saved {savedPlacesList.length === 1 ? 'place' : 'places'} in your wishlist
            </p>
          </div>
        </div>

        {savedPlacesList.length > 0 && (
          <button
            onClick={onClearAll}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold text-xs sm:text-sm transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {savedPlacesList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-rose-50 flex items-center justify-center text-rose-400 text-3xl">
            💔
          </div>
          <h3 className="text-xl font-extrabold text-slate-800">No saved places yet</h3>
          <p className="text-sm font-medium text-slate-500 max-w-md mx-auto">
            Click the heart icon on any place card or map marker to add your favorite spots to your wishlist!
          </p>
          <button
            onClick={onExploreMore}
            className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25 inline-flex items-center gap-2 transition-all hover-lift"
          >
            <Compass className="w-4 h-4" />
            <span>Explore City Places</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {savedPlacesList.map((place) => (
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
        </div>
      )}
    </section>
  );
}
