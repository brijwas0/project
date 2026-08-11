import React, { useState } from 'react';
import { Compass, MapPin, Heart, User, Sparkles, Menu, X, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar({ activeTab, setActiveTab, savedCount, currentCity, onLocationClick, onPlanDayClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'places', label: 'Places', icon: MapPin },
    { id: 'saved', label: 'Saved', icon: Heart, badge: savedCount },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-4 py-3 sm:px-8 glass-panel border-b border-white/40 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('explore')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-500 to-pink-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
            🗺️
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">
                CITYGO
              </span>
              <span className="bg-amber-400/20 text-amber-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                EXPLORER
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-400 tracking-wide">Cartoon City Guide</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/70 p-1.5 rounded-2xl border border-slate-200/50">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`relative px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-200 ${
                  isActive ? 'text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbar-active-pill"
                    className="absolute inset-0 bg-white rounded-xl shadow-sm border border-slate-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-500'}`} />
                  {link.label}
                  {link.badge > 0 && (
                    <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                      {link.badge}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Location Indicator & Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={onLocationClick}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 border border-slate-200/80 hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm hover-lift transition-all"
            title="Locate & switch city"
          >
            <Navigation className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>📍 {currentCity}</span>
          </button>

          <button
            onClick={onPlanDayClick}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 hover-lift transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
            <span>✨ Plan My Day</span>
          </button>

          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-orange-400 p-0.5 cursor-pointer shadow-sm hover:scale-105 transition-transform" title="Profile">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-slate-700 font-bold text-xs">
              👤
            </div>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={onPlanDayClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Plan Day</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-sm"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-3 pt-3 border-t border-slate-200/60 overflow-hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActiveTab(link.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl font-bold text-sm ${
                      isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </div>
                    {link.badge > 0 && (
                      <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                        {link.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    onLocationClick();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 text-xs font-bold text-slate-600"
                >
                  <Navigation className="w-3.5 h-3.5 text-indigo-600" />
                  Exploring: {currentCity}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
