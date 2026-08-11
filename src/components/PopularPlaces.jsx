import React from 'react';
import { PlaceCard } from './PlaceCard';
import { Sparkles, Flame, ArrowRight } from 'lucide-react';

export function PopularPlaces({ places, isFavorite, onToggleFavorite, onSelectPlace, onOpenDetails, onViewAll }) {
  const popularPlaces = places.filter(p => p.popular).slice(0, 6);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-10">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center font-bold">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Popular Around You
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              Top rated spots & must-visit city attractions
            </p>
          </div>
        </div>

        <button
          onClick={onViewAll}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-indigo-600 font-bold text-xs sm:text-sm hover:bg-indigo-50 shadow-sm transition-all"
        >
          <span>View all ({places.length})</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid / Horizontal Scroll */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {popularPlaces.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            isFavorite={isFavorite(place.id)}
            onToggleFavorite={onToggleFavorite}
            onSelect={onSelectPlace}
            onOpenDetails={onOpenDetails}
          />
        ))}
      </div>
    </section>
  );
}
