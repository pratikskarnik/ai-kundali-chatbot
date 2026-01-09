import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Sparkles, MapPin, Search } from 'lucide-react';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CreateKundali = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '',
    latitude: '',
    longitude: '',
    timezone_offset: '5.5', // Default IST
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [placeSearch, setPlaceSearch] = useState('');
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState('');

  // Search for places using Nominatim (OpenStreetMap)
  const searchPlaces = async (query) => {
    if (query.length < 3) {
      setPlaceSuggestions([]);
      return;
    }

    setSearchingPlace(true);
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
        {
          headers: {
            'User-Agent': 'Kundalytics Vedic Astrology App',
          },
        }
      );
      setPlaceSuggestions(response.data);
    } catch (err) {
      console.error('Error searching places:', err);
    } finally {
      setSearchingPlace(false);
    }
  };

  const handlePlaceSelect = (place) => {
    setSelectedPlace(place.display_name);
    setPlaceSearch(place.display_name);
    setFormData({
      ...formData,
      latitude: place.lat,
      longitude: place.lon,
    });
    setPlaceSuggestions([]);
  };

  const handlePlaceSearchChange = (e) => {
    const query = e.target.value;
    setPlaceSearch(query);
    setSelectedPlace('');
    
    // Debounce the search
    if (window.placeSearchTimeout) {
      clearTimeout(window.placeSearchTimeout);
    }
    window.placeSearchTimeout = setTimeout(() => {
      searchPlaces(query);
    }, 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/kundali/create`, {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        timezone_offset: parseFloat(formData.timezone_offset),
      });
      navigate(`/kundali/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create kundali');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header */}
      <div className="relative z-10 border-b border-white/10 bg-background-paper/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            data-testid="back-btn"
            onClick={() => navigate('/dashboard')}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <Star className="w-8 h-8 text-primary-main" />
            <h1 className="text-2xl font-cinzel font-bold text-text-primary">Create Kundali</h1>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8"
        >
          <div className="text-center mb-8">
            <Sparkles className="w-12 h-12 text-primary-main mx-auto mb-4" />
            <h2 className="text-3xl font-cinzel font-bold text-text-primary mb-2">Birth Details</h2>
            <p className="text-text-secondary font-manrope">Enter accurate details for precise calculations</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-text-secondary text-sm font-manrope mb-2">Full Name</label>
              <input
                data-testid="name-input"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Birth Date</label>
                <input
                  data-testid="date-input"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white font-manrope"
                  required
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Birth Time</label>
                <input
                  data-testid="time-input"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white font-manrope"
                  required
                />
              </div>
            </div>

            {/* Place Search */}
            <div className="relative">
              <label className="block text-text-secondary text-sm font-manrope mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Birth Place
              </label>
              <div className="relative">
                <input
                  data-testid="place-search-input"
                  type="text"
                  value={placeSearch}
                  onChange={handlePlaceSearchChange}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 pl-10 text-white placeholder:text-gray-600 font-manrope"
                  placeholder="Search for a city or location..."
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
                {searchingPlace && (
                  <Sparkles className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary-main animate-spin" />
                )}
              </div>

              {/* Suggestions Dropdown */}
              {placeSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-2 glass-card rounded-lg border border-primary-main/30 max-h-60 overflow-y-auto">
                  {placeSuggestions.map((place, index) => (
                    <button
                      key={index}
                      data-testid={`place-suggestion-${index}`}
                      type="button"
                      onClick={() => handlePlaceSelect(place)}
                      className="w-full text-left p-3 hover:bg-white/10 transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-primary-main mt-1 flex-shrink-0" />
                        <div>
                          <p className="text-text-primary font-manrope text-sm">{place.display_name}</p>
                          <p className="text-text-muted text-xs font-manrope mt-1">
                            Lat: {parseFloat(place.lat).toFixed(4)}, Lon: {parseFloat(place.lon).toFixed(4)}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {selectedPlace && (
                <p className="text-accent-cyan text-xs mt-2 font-manrope flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Location confirmed: {selectedPlace.split(',').slice(0, 3).join(',')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Latitude</label>
                <input
                  data-testid="latitude-input"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                  placeholder="Auto-filled from place search"
                  required
                  readOnly={selectedPlace !== ''}
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Longitude</label>
                <input
                  data-testid="longitude-input"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                  placeholder="Auto-filled from place search"
                  required
                  readOnly={selectedPlace !== ''}
                />
              </div>
            </div>

            <div>
              <label className="block text-text-secondary text-sm font-manrope mb-2">Timezone Offset (hours)</label>
              <input
                data-testid="timezone-input"
                type="number"
                step="0.5"
                value={formData.timezone_offset}
                onChange={(e) => setFormData({ ...formData, timezone_offset: e.target.value })}
                className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                placeholder="e.g., 5.5 for IST"
                required
              />
              <p className="text-text-muted text-xs mt-1 font-manrope">IST: 5.5, EST: -5, GMT: 0</p>
            </div>

            {error && (
              <div data-testid="error-message" className="text-accent-rose text-sm font-manrope bg-accent-rose/10 p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              data-testid="submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-primary-main text-black font-bold hover:bg-primary-light transition-all shadow-glow rounded-full px-8 py-4 text-lg font-manrope disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 animate-spin" />
                  Calculating...
                </span>
              ) : (
                'Generate Kundali'
              )}
            </button>
          </form>
        </motion.div>

        {/* Tip */}
        <div className="mt-6 text-center text-text-muted text-sm font-manrope">
          <p>Tip: Start typing a city name and select from suggestions for automatic coordinates</p>
        </div>
      </div>
    </div>
  );
};

export default CreateKundali;