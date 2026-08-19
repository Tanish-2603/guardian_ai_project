import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Locate, Shield, Cross, Radio, Building2, Search, AlertCircle, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import SafePlaceCard from '../components/SafePlaceCard';

export default function SafePlacesPage() {
  const [placesData, setPlacesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('Requesting GPS coordinates...');

  useEffect(() => {
    detectLocationAndFetch();
  }, []);

  const detectLocationAndFetch = () => {
    setLoading(true);
    if (navigator.geolocation) {
      setLocationStatus('Acquiring high-accuracy GPS coordinates...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setUserLocation(coords);
          setLocationStatus('Live location acquired.');
          fetchPlaces(coords.latitude, coords.longitude);
        },
        (err) => {
          console.warn('Geolocation denied or timed out:', err);
          setLocationStatus('GPS access unavailable. Displaying Metro Area safe havens.');
          fetchPlaces(null, null);
        },
        { timeout: 6000 }
      );
    } else {
      setLocationStatus('Browser does not support geolocation. Displaying standard safe havens.');
      fetchPlaces(null, null);
    }
  };

  const fetchPlaces = async (lat, lng) => {
    try {
      const data = await api.getSafePlaces(lat, lng);
      setPlacesData(data);
    } catch (e) {
      console.error('Error fetching safe places:', e);
    } finally {
      setLoading(false);
    }
  };

  const allPlaces = placesData?.places || [];
  const filteredPlaces = allPlaces.filter((p) => {
    const matchesCategory =
      selectedCategory === 'ALL' ||
      (selectedCategory === 'POLICE' && p.type === 'police') ||
      (selectedCategory === 'HOSPITAL' && p.type === 'hospital') ||
      (selectedCategory === 'CAMPUS' && p.type === 'campus_security') ||
      (selectedCategory === 'TRANSIT' && p.type === 'transit');

    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-gray-800">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-white">
              Safe Havens & Emergency Locations Radar
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Verified 24/7 public safety zones, police precincts, trauma centers, and campus safety blue-lights.
            </p>
          </div>
        </div>

        <button
          onClick={detectLocationAndFetch}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-700 text-xs font-semibold shadow transition"
        >
          <RefreshCw className="w-4 h-4 text-emerald-400" />
          Refresh Radar
        </button>
      </div>

      {/* Status Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 text-xs">
        <div className="flex items-center gap-2 text-gray-300">
          <Locate className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>{locationStatus}</span>
        </div>

        <div className="text-[11px] text-indigo-300 font-mono">
          Radar Source: {placesData?.source === 'google_places' ? 'Google Places API (Live)' : 'Curated Emergency Safety Directory'}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-900/70 rounded-xl border border-gray-800">
          {[
            { id: 'ALL', label: 'All Safe Havens' },
            { id: 'POLICE', label: 'Police Stations' },
            { id: 'HOSPITAL', label: 'Hospitals / ER' },
            { id: 'CAMPUS', label: 'Campus Security' },
            { id: 'TRANSIT', label: 'Transit Hubs' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by facility name or street..."
            className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-gray-950/80 border border-gray-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Safe Places Card Grid */}
      {loading ? (
        <div className="p-12 text-center text-gray-400 text-xs">Scanning nearby safety perimeter...</div>
      ) : filteredPlaces.length === 0 ? (
        <div className="p-12 rounded-3xl glass-panel border border-gray-800 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No Safe Places Found Matching Filter</h3>
          <p className="text-xs text-gray-400">Try clearing the search query or selecting "All Safe Havens".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlaces.map((place) => (
            <SafePlaceCard key={place.id} place={place} />
          ))}
        </div>
      )}
    </div>
  );
}
