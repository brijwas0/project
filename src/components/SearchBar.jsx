import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function SearchBar({ searchQuery, setSearchQuery, places, onSelectPlace }) {
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef(null);

  // Filter places based on search query
  const searchResults = searchQuery.trim() === '' ? [] : places.filter(place => {
    const q = searchQuery.toLowerCase();
    return (
      place.name.toLowerCase().includes(q) ||
      place.categoryName.toLowerCase().includes(q) ||
      place.description.toLowerCase().includes(q) ||
      place.tags.some(tag => tag.toLowerCase().includes(q))
    );
  }).slice(0, 5);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl mx-auto">
      <div className={`relative flex items-center bg-white rounded-2xl border transition-all duration-300 shadow-lg ${
        isFocused ? 'border-indigo-500 ring-4 ring-indigo-500/15 shadow-indigo-500/10' : 'border-slate-200 hover:border-slate-300'
      }`}>
        <div className="pl-4 pr-2 text-indigo-500 flex items-center justify-center">
          <Search className="w-5 h-5" />
        </div>
        
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search places, cafes, restaurants, forts..."
          className="w-full py-3.5 pr-10 text-slate-800 font-semibold text-sm sm:text-base bg-transparent focus:outline-none placeholder:text-slate-400"
        />

        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="pr-4 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Live Dropdown Suggestions */}
      <AnimatePresence>
        {isFocused && searchResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-xl z-50 overflow-hidden"
          >
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
              <span>Matching Places ({searchResults.length})</span>
              <span className="text-[10px] text-slate-400">Click to locate</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {searchResults.map((place) => (
                <div
                  key={place.id}
                  onClick={() => {
                    onSelectPlace(place);
                    setIsFocused(false);
                  }}
                  className="p-3 hover:bg-indigo-50/60 cursor-pointer transition-colors flex items-center gap-3 group"
                >
                  <img
                    src={place.image}
                    alt={place.name}
                    className="w-12 h-12 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-800 text-sm truncate group-hover:text-indigo-600 transition-colors">
                        {place.name}
                      </h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {place.categoryName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1 font-semibold text-amber-500">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {place.rating}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-indigo-400" />
                        {place.distance}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
