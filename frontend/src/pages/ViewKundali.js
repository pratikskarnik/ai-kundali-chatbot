import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MessageCircle, Sparkles } from 'lucide-react';
import axios from 'axios';
import ChartVisualizer from '../components/ChartVisualizer';
import DashaTimeline from '../components/DashaTimeline';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ViewKundali = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [kundali, setKundali] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState('D1'); // D1 or Navamsha

  useEffect(() => {
    fetchKundali();
  }, [id]);

  const fetchKundali = async () => {
    try {
      const response = await axios.get(`${API_URL}/kundali/${id}`);
      setKundali(response.data);
    } catch (error) {
      console.error('Error fetching kundali:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Sparkles className="w-12 h-12 text-primary-main animate-spin" />
      </div>
    );
  }

  if (!kundali) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary font-manrope">Kundali not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 bg-primary-main text-black font-bold hover:bg-primary-light transition-all rounded-full px-6 py-2 font-manrope"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { birth_details, chart_data } = kundali;

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header */}
      <div className="relative z-10 border-b border-white/10 bg-background-paper/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              data-testid="back-btn"
              onClick={() => navigate('/dashboard')}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <Star className="w-8 h-8 text-primary-main" />
              <h1 className="text-2xl font-cinzel font-bold text-text-primary">{birth_details.name}</h1>
            </div>
          </div>
          <button
            data-testid="chat-with-kundali-btn"
            onClick={() => navigate(`/chat/${id}`)}
            className="bg-accent-cyan text-black font-bold hover:bg-accent-cyan/80 transition-all rounded-full px-6 py-2 font-manrope flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Chat About This Chart
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Visualization - 2 columns */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 glass-card rounded-2xl p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-cinzel font-bold text-text-primary">Birth Chart</h2>
              <div className="flex gap-2">
                <button
                  data-testid="d1-chart-btn"
                  onClick={() => setActiveChart('D1')}
                  className={`px-4 py-2 rounded-full font-manrope text-sm transition-all ${
                    activeChart === 'D1'
                      ? 'bg-primary-main text-black'
                      : 'border border-white/10 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  D1
                </button>
                <button
                  data-testid="navamsha-chart-btn"
                  onClick={() => setActiveChart('Navamsha')}
                  className={`px-4 py-2 rounded-full font-manrope text-sm transition-all ${
                    activeChart === 'Navamsha'
                      ? 'bg-primary-main text-black'
                      : 'border border-white/10 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  Navamsha (D9)
                </button>
              </div>
            </div>

            <ChartVisualizer
              chartData={activeChart === 'D1' ? chart_data : { ...chart_data, planets: chart_data.navamsha }}
              type={activeChart}
            />
          </motion.div>

          {/* Details - 1 column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Birth Details */}
            <div className="glass-card rounded-2xl p-8" data-testid="birth-details">
              <h2 className="text-2xl font-cinzel font-bold text-text-primary mb-6">Birth Details</h2>
              <div className="space-y-3 font-manrope">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Date:</span>
                  <span className="text-text-primary font-semibold">{birth_details.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Time:</span>
                  <span className="text-text-primary font-semibold">{birth_details.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Location:</span>
                  <span className="text-text-primary font-semibold">
                    {birth_details.latitude.toFixed(4)}, {birth_details.longitude.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 mt-3">
                  <span className="text-text-secondary">Zodiac System:</span>
                  <span className="text-accent-cyan font-semibold text-sm">
                    {chart_data.zodiac_type || 'Vedic Sidereal'}
                  </span>
                </div>
                {chart_data.ayanamsa && (
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Ayanamsa:</span>
                    <span className="text-text-muted text-sm">{chart_data.ayanamsa.toFixed(4)}°</span>
                  </div>
                )}
              </div>
            </div>

            {/* Ascendant */}
            <div className="glass-card rounded-2xl p-8" data-testid="ascendant-info">
              <h2 className="text-2xl font-cinzel font-bold text-text-primary mb-6">Ascendant (Lagna)</h2>
              <div className="flex items-center gap-4">
                <Star className="w-12 h-12 text-primary-main" />
                <div className="font-manrope">
                  <p className="text-3xl font-bold text-text-primary">{chart_data.ascendant.sign}</p>
                  <p className="text-text-secondary">{chart_data.ascendant.degree.toFixed(2)}°</p>
                </div>
              </div>
            </div>

            {/* Planetary Positions */}
            <div className="glass-card rounded-2xl p-8" data-testid="planetary-positions">
              <h2 className="text-2xl font-cinzel font-bold text-text-primary mb-6">Planetary Positions</h2>
              <div className="space-y-3 font-manrope">
                {Object.entries(chart_data.planets).map(([planet, pos]) => (
                  <div key={planet} className="flex items-center justify-between group hover:bg-white/5 p-2 rounded transition-colors">
                    <span className="text-text-primary font-semibold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary-main"></span>
                      {planet}
                    </span>
                    <div className="text-right">
                      <span className="text-text-primary">{pos.sign}</span>
                      <span className="text-text-secondary text-sm ml-2">{pos.degree.toFixed(2)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Vimshottari Dasha Section - Full Width Below */}
        {chart_data.vimshottari_dasha && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <DashaTimeline dashaData={chart_data.vimshottari_dasha} />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ViewKundali;