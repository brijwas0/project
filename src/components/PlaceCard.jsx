import React from 'react';
import { Star, MapPin, Heart, ArrowRight, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export function PlaceCard({ place, isFavorite, onToggleFavorite, onSelect, onOpenDetails }) {
  const categoryBadgeClasses = {
    tourist: 'badge-tourist',
    restaurant: 'badge-restaurants',
    cafe: 'badge-cafes',
    hotel: 'badge-hotels',
    park: 'badge-parks',
    shopping: 'badge-shopping',
    entertainment: 'badge-entertainment'
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className="group relative bg-white rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:shadow-indigo-500/10 overflow-hidden flex flex-col justify-between"
    >
      {/* Top Image Container */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        
        {/* Dark Vignette Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Favorite Heart Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(place.id);
          }}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg ${
            isFavorite
              ? 'bg-rose-500 text-white scale-110'
              : 'bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
          title={isFavorite ? 'Remove from saved' : 'Save place'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className={`cartoon-badge ${categoryBadgeClasses[place.category] || 'badge-tourist'}`}>
            {place.categoryName}
          </span>
        </div>

        {/* Price & Rating Floating Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
          <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{place.rating}</span>
            <span className="text-white/70 font-normal">({place.reviewsCount})</span>
          </div>

          <div className="bg-emerald-500/90 backdrop-blur-md px-2.5 py-1 rounded-full text-white font-extrabold shadow-sm">
            {place.priceLevel}
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
            <span>{place.distance} away</span>
            <span>•</span>
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">{place.openingHours}</span>
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {place.name}
          </h3>

          <p className="text-xs text-slate-600 font-medium line-clamp-2 leading-relaxed">
            {place.description}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {place.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200/60"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            onClick={() => onSelect(place)}
            className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center gap-1 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
            <span>View on Map</span>
          </button>

          <button
            onClick={() => onOpenDetails(place)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all group-hover:shadow-indigo-500/25"
          >
            <span>Explore</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
