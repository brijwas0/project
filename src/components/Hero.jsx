import React from 'react';
import { SearchBar } from './SearchBar';
import { Navigation, Sparkles, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export function Hero({ currentCity, onLocationClick, searchQuery, setSearchQuery, places, onSelectPlace }) {
  return (
    <section className="relative overflow-hidden pt-8 pb-10 px-4 sm:px-8">
      {/* Decorative Gradient Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl -z-10 animate-pulse-ring" />
      <div className="absolute top-10 right-1/4 w-80 h-80 bg-pink-400/20 rounded-full blur-3xl -z-10" />

      <div className="max-w-4xl mx-auto text-center space-y-6">
        
        {/* Location Indicator Pill */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-slate-200 shadow-sm text-xs sm:text-sm font-bold text-slate-700 backdrop-blur-md"
        >
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
          </span>
          <span>📍 Exploring: <strong className="text-indigo-600">{currentCity}</strong></span>
          <span className="text-slate-300">|</span>
          <button
            onClick={onLocationClick}
            className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-bold underline transition-colors"
          >
            <Navigation className="w-3 h-3" />
            <span>Use my location</span>
          </button>
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight"
        >
          Explore Your City with{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Fun & Magic
          </span>
        </motion.h1>

        {/* Hero Description */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-600 font-medium text-base sm:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          Discover famous tourist places, hidden cafes, top restaurants, peaceful parks, and boutique hotels on an interactive cartoon map.
        </motion.p>

        {/* Search Bar Component */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="pt-2"
        >
          <SearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            places={places}
            onSelectPlace={onSelectPlace}
          />
        </motion.div>
      </div>
    </section>
  );
}
