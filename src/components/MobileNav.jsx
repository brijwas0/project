import React from 'react';
import { Compass, MapPin, Heart, Sparkles, User } from 'lucide-react';

export function MobileNav({ activeTab, setActiveTab, savedCount, onPlanDayClick }) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-2 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 shadow-2xl">
      <div className="flex items-center justify-around max-w-md mx-auto">
        
        {/* Explore */}
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-colors ${
            activeTab === 'explore' ? 'text-indigo-600 font-extrabold' : 'text-slate-500 font-bold'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px]">Explore</span>
        </button>

        {/* Places */}
        <button
          onClick={() => setActiveTab('places')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-colors ${
            activeTab === 'places' ? 'text-indigo-600 font-extrabold' : 'text-slate-500 font-bold'
          }`}
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[10px]">Places</span>
        </button>

        {/* Plan Day Center Button */}
        <button
          onClick={onPlanDayClick}
          className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 -mt-5 hover:scale-105 transition-transform"
          title="Plan My Day"
        >
          <Sparkles className="w-6 h-6 text-amber-300 animate-spin-slow" />
        </button>

        {/* Saved */}
        <button
          onClick={() => setActiveTab('saved')}
          className={`relative flex flex-col items-center gap-1 p-1.5 transition-colors ${
            activeTab === 'saved' ? 'text-rose-500 font-extrabold' : 'text-slate-500 font-bold'
          }`}
        >
          <Heart className={`w-5 h-5 ${activeTab === 'saved' ? 'fill-rose-500' : ''}`} />
          <span className="text-[10px]">Saved</span>
          {savedCount > 0 && (
            <span className="absolute -top-1 right-2 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
              {savedCount}
            </span>
          )}
        </button>

        {/* Profile */}
        <button
          onClick={() => alert('Profile settings & city preferences')}
          className="flex flex-col items-center gap-1 p-1.5 text-slate-500 font-bold"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">Profile</span>
        </button>

      </div>
    </div>
  );
}
