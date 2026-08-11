import React from 'react';
import { CATEGORIES } from '../data/places';
import { Sparkles, Landmark, Utensils, Coffee, Hotel, Trees, ShoppingBag, Theater } from 'lucide-react';
import { motion } from 'framer-motion';

// Icon Map
const ICON_MAP = {
  Sparkles,
  Landmark,
  Utensils,
  Coffee,
  Hotel,
  Trees,
  ShoppingBag,
  Theater
};

export function CategoryBar({ selectedCategory, setSelectedCategory, totalResults }) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-4">
      {/* Category Header & Result Count */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-extrabold text-slate-800 text-lg sm:text-xl">Categories</h3>
          <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
            {totalResults} {totalResults === 1 ? 'place' : 'places'} found
          </span>
        </div>
        
        {selectedCategory !== 'all' && (
          <button
            onClick={() => setSelectedCategory('all')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline transition-colors"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Scrollable Chip Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth">
        {CATEGORIES.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Sparkles;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all duration-200 shrink-0 ${
                isSelected
                  ? 'text-white shadow-lg shadow-indigo-500/25 scale-[1.02]'
                  : 'bg-white/80 border border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:border-slate-300 shadow-sm'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="active-category-bg"
                  className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl -z-0"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              
              <span className="relative z-10 flex items-center gap-2">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : ''}`} style={{ color: !isSelected ? cat.color : undefined }} />
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
