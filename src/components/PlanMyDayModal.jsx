import React, { useState } from 'react';
import { X, Sparkles, Clock, DollarSign, Compass, Utensils, Coffee, Landmark, ShoppingBag, ArrowRight, Check, MapPin, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

export function PlanMyDayModal({ places, isOpen, onClose, onSelectItineraryPlace }) {
  const [step, setStep] = useState(1); // 1: Preferences, 2: Generated Itinerary
  const [selectedVibes, setSelectedVibes] = useState(['explore', 'food', 'relax']);
  const [budget, setBudget] = useState('₹1000');
  const [time, setTime] = useState('6 hours');
  const [itinerary, setItinerary] = useState([]);

  if (!isOpen) return null;

  const vibesOptions = [
    { id: 'explore', label: 'Explore', icon: Landmark, color: '#FD79A8' },
    { id: 'food', label: 'Food', icon: Utensils, color: '#FF7675' },
    { id: 'relax', label: 'Relax', icon: Coffee, color: '#E17055' },
    { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: '#A29BFE' },
    { id: 'adventure', label: 'Adventure', icon: Compass, color: '#00B894' }
  ];

  const budgetOptions = ['₹500', '₹1000', '₹2000+'];
  const timeOptions = ['2 hours', '4 hours', '6 hours', 'Full day'];

  const toggleVibe = (id) => {
    setSelectedVibes(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  const generatePlan = () => {
    // Pick 3 to 4 complementary places from mock dataset based on vibes
    const touristPlaces = places.filter(p => p.category === 'tourist');
    const foodPlaces = places.filter(p => p.category === 'restaurant');
    const cafePlaces = places.filter(p => p.category === 'cafe');
    const parkPlaces = places.filter(p => p.category === 'park');

    const selectedItinerary = [
      { time: '10:00 AM', activity: 'Morning Cultural Heritage Visit', place: touristPlaces[0] || places[0] },
      { time: '12:30 PM', activity: 'Artisanal Coffee & Chill', place: cafePlaces[0] || places[1] },
      { time: '01:30 PM', activity: 'Authentic Royal Feast Lunch', place: foodPlaces[0] || places[2] },
      { time: '04:00 PM', activity: 'Evening Stroll & Sunset View', place: parkPlaces[0] || touristPlaces[4] || places[3] },
    ];

    setItinerary(selectedItinerary);
    setStep(2);

    // Launch fun confetti!
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const totalCost = itinerary.reduce((acc, curr) => acc + (curr.place?.estimatedCost || 0), 0);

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

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 my-8 border border-slate-200"
        >
          {/* Top Decorative Banner */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-6 sm:p-8 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 animate-spin-slow" />
              <span>Personalized City Itinerary Generator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {step === 1 ? 'What do you want to do today?' : '✨ Your Custom City Adventure'}
            </h2>
            <p className="text-indigo-100 text-xs sm:text-sm mt-1">
              {step === 1 ? 'Select your mood, budget and available time.' : 'Handpicked timeline tailored for your perfect day in the city.'}
            </p>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {step === 1 ? (
              <>
                {/* Vibe Chips Selector */}
                <div className="space-y-3">
                  <label className="font-extrabold text-slate-800 text-sm block">
                    Choose your vibe (select multiple)
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {vibesOptions.map((vibe) => {
                      const Icon = vibe.icon;
                      const isSelected = selectedVibes.includes(vibe.id);
                      return (
                        <button
                          key={vibe.id}
                          onClick={() => toggleVibe(vibe.id)}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm border transition-all ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20 scale-105'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : ''}`} style={{ color: !isSelected ? vibe.color : undefined }} />
                          <span>{vibe.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Selector */}
                <div className="space-y-3">
                  <label className="font-extrabold text-slate-800 text-sm block">
                    Target Budget
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {budgetOptions.map((b) => (
                      <button
                        key={b}
                        onClick={() => setBudget(b)}
                        className={`py-3 rounded-2xl font-extrabold text-xs sm:text-sm border transition-all ${
                          budget === b
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-500 ring-2 ring-indigo-500/20'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration Selector */}
                <div className="space-y-3">
                  <label className="font-extrabold text-slate-800 text-sm block">
                    Available Time
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {timeOptions.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTime(t)}
                        className={`py-2.5 rounded-2xl font-bold text-xs border transition-all ${
                          time === t
                            ? 'bg-purple-50 text-purple-700 border-purple-500 ring-2 ring-purple-500/20'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={generatePlan}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:opacity-95 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2 hover-lift transition-all mt-4"
                >
                  <Sparkles className="w-5 h-5 text-amber-300 animate-spin-slow" />
                  <span>Create My Plan</span>
                </button>
              </>
            ) : (
              <>
                {/* Timeline UI */}
                <div className="space-y-4">
                  {itinerary.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative pl-6 border-l-2 border-indigo-200 space-y-1.5"
                    >
                      {/* Timeline Dot */}
                      <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow-sm" />

                      <div className="flex items-center justify-between text-xs font-bold text-indigo-600">
                        <span>{item.time}</span>
                        <span className="text-slate-400 font-normal">Est. cost: ₹{item.place?.estimatedCost || 0}</span>
                      </div>

                      <div 
                        onClick={() => {
                          onSelectItineraryPlace(item.place);
                          onClose();
                        }}
                        className="p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200/80 cursor-pointer group transition-all flex items-center gap-3"
                      >
                        <img
                          src={item.place.image}
                          alt={item.place.name}
                          className="w-14 h-14 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-extrabold text-slate-800 text-sm truncate group-hover:text-indigo-600 transition-colors">
                            {item.place.name}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {item.activity}
                          </p>
                          <span className="inline-block mt-1 text-[10px] font-bold text-indigo-600">
                            📍 {item.place.distance} away
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Cost & Summary Bar */}
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-amber-800 uppercase">Estimated Total Cost</p>
                    <p className="text-lg font-extrabold text-amber-900">₹{totalCost}</p>
                  </div>
                  <div className="text-right text-xs font-semibold text-amber-700">
                    <p>4 Curated Stops</p>
                    <p>Duration: {time}</p>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setStep(1)}
                    className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-plan</span>
                  </button>

                  <button
                    onClick={onClose}
                    className="flex-1 py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>View Itinerary on Map</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
