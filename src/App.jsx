import React, { useState, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategoryBar } from './components/CategoryBar';
import { CityMap } from './components/Map/CityMap';
import { PlaceGrid } from './components/PlaceGrid';
import { PopularPlaces } from './components/PopularPlaces';
import { PlaceDetailsModal } from './components/PlaceDetailsModal';
import { PlanMyDayModal } from './components/PlanMyDayModal';
import { SavedPlaces } from './components/SavedPlaces';
import { MobileNav } from './components/MobileNav';
import { PLACES_DATA, CITY_METADATA } from './data/places';
import { useFavorites } from './hooks/useFavorites';
import { Compass, Sparkles, MapPin, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function App() {
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'places' | 'saved'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [modalPlace, setModalPlace] = useState(null);
  const [isPlanDayOpen, setIsPlanDayOpen] = useState(false);
  const [currentCity, setCurrentCity] = useState(CITY_METADATA.name);
  const [cityCenter, setCityCenter] = useState(CITY_METADATA.center);

  const { favorites, toggleFavorite, isFavorite, clearAllFavorites, favoritesCount } = useFavorites();

  // Filtered Places computed value
  const filteredPlaces = useMemo(() => {
    return PLACES_DATA.filter(place => {
      // Category Filter
      const matchCategory = selectedCategory === 'all' || place.category === selectedCategory;

      // Search Query Filter
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = q === '' || (
        place.name.toLowerCase().includes(q) ||
        place.categoryName.toLowerCase().includes(q) ||
        place.description.toLowerCase().includes(q) ||
        place.tags.some(tag => tag.toLowerCase().includes(q))
      );

      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Geolocation Handler
  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCityCenter({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setCurrentCity('Your Location');
        },
        (error) => {
          console.warn('Geolocation failed or denied, retaining default city', error);
          alert('Could not retrieve exact location. Displaying Jaipur city map!');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-indigo-50/40 via-purple-50/20 to-pink-50/30 text-slate-900 pb-20 md:pb-12">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={favoritesCount}
        currentCity={currentCity}
        onLocationClick={handleUseLocation}
        onPlanDayClick={() => setIsPlanDayOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 space-y-4">
        
        {activeTab === 'saved' ? (
          /* Saved Places View */
          <SavedPlaces
            places={PLACES_DATA}
            favorites={favorites}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              setActiveTab('explore');
            }}
            onOpenDetails={setModalPlace}
            onClearAll={clearAllFavorites}
            onExploreMore={() => setActiveTab('explore')}
          />
        ) : (
          /* Main Exploration & Places View */
          <>
            {/* Hero Section */}
            <Hero
              currentCity={currentCity}
              onLocationClick={handleUseLocation}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              places={PLACES_DATA}
              onSelectPlace={(place) => {
                setSelectedPlace(place);
                // Scroll smoothly to map
                const mapElem = document.getElementById('map-section');
                if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Category Scrollbar */}
            <CategoryBar
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              totalResults={filteredPlaces.length}
            />

            {/* Interactive Cartoon Map Section */}
            <section id="map-section" className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-2">
              <CityMap
                places={filteredPlaces}
                selectedPlace={selectedPlace}
                onSelectPlace={setSelectedPlace}
                onOpenDetails={setModalPlace}
                cityCenter={cityCenter}
                zoom={CITY_METADATA.zoom}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
              />
            </section>

            {/* Places Grid */}
            <PlaceGrid
              places={filteredPlaces}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
              onSelectPlace={(place) => {
                setSelectedPlace(place);
                const mapElem = document.getElementById('map-section');
                if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenDetails={setModalPlace}
              onResetFilter={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            />

            {/* Popular Highlights Section */}
            {selectedCategory === 'all' && searchQuery === '' && (
              <PopularPlaces
                places={PLACES_DATA}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFavorite}
                onSelectPlace={(place) => {
                  setSelectedPlace(place);
                  const mapElem = document.getElementById('map-section');
                  if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
                }}
                onOpenDetails={setModalPlace}
                onViewAll={() => setActiveTab('places')}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/60 mt-12 py-8 px-4 text-center bg-white/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800 text-sm tracking-tight">CITYGO</span>
            <span>— Interactive Local City Discovery Platform</span>
          </div>
          <p>© 2026 CITYGO. Built with React, Framer Motion & Cartoon Maps.</p>
        </div>
      </footer>

      {/* Place Details Modal Drawer */}
      <PlaceDetailsModal
        place={modalPlace}
        onClose={() => setModalPlace(null)}
        isFavorite={isFavorite(modalPlace?.id)}
        onToggleFavorite={toggleFavorite}
        onSelectOnMap={(place) => {
          setSelectedPlace(place);
          const mapElem = document.getElementById('map-section');
          if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Plan My Day Itinerary Generator Modal */}
      <PlanMyDayModal
        places={PLACES_DATA}
        isOpen={isPlanDayOpen}
        onClose={() => setIsPlanDayOpen(false)}
        onSelectItineraryPlace={(place) => {
          setSelectedPlace(place);
          const mapElem = document.getElementById('map-section');
          if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Mobile Bottom Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={favoritesCount}
        onPlanDayClick={() => setIsPlanDayOpen(true)}
      />
    </div>
  );
}

export default App;
