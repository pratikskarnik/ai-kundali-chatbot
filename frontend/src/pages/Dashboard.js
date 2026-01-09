import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Star, Plus, MessageCircle, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [kundalis, setKundalis] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKundalis();
  }, []);

  const fetchKundalis = async () => {
    try {
      const response = await axios.get(`${API_URL}/kundali/list`);
      setKundalis(response.data);
    } catch (error) {
      console.error('Error fetching kundalis:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header */}
      <div className="relative z-10 border-b border-white/10 bg-background-paper/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Star className="w-8 h-8 text-primary-main" />
            <h1 className="text-2xl font-cinzel font-bold text-text-primary">Kundalytics</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-text-secondary text-sm font-manrope">Welcome, {user?.name}</p>
              <p className="text-primary-main font-bold font-manrope text-sm">
                {user?.free_questions_remaining || 0} questions remaining
              </p>
            </div>
            <button
              data-testid="logout-btn"
              onClick={logout}
              className="text-text-secondary hover:text-accent-rose transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h2 className="text-4xl font-cinzel font-bold text-text-primary mb-4 glow-text">Dashboard</h2>
          <p className="text-text-secondary font-manrope">Manage your birth charts and consult with our AI astrologer</p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <motion.button
            data-testid="create-kundali-btn"
            onClick={() => navigate('/create-kundali')}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-xl p-8 hover:border-primary-main/50 transition-all text-left group"
          >
            <Plus className="w-12 h-12 text-primary-main mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-2xl font-cinzel font-bold text-text-primary mb-2">Create Kundali</h3>
            <p className="text-text-secondary font-manrope">Generate a new birth chart with planetary positions</p>
          </motion.button>

          <motion.button
            data-testid="ai-chat-btn"
            onClick={() => navigate('/chat')}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-xl p-8 hover:border-accent-cyan/50 transition-all text-left group"
          >
            <MessageCircle className="w-12 h-12 text-accent-cyan mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-2xl font-cinzel font-bold text-text-primary mb-2">AI Astrologer</h3>
            <p className="text-text-secondary font-manrope">Chat with our AI expert for personalized guidance</p>
          </motion.button>
        </div>

        {/* Kundali List */}
        <div>
          <h3 className="text-2xl font-cinzel font-bold text-text-primary mb-6">Your Kundalis</h3>
          {loading ? (
            <div data-testid="loading-spinner" className="text-center py-12">
              <Sparkles className="w-12 h-12 text-primary-main animate-spin mx-auto" />
              <p className="text-text-secondary mt-4 font-manrope">Loading...</p>
            </div>
          ) : kundalis.length === 0 ? (
            <div data-testid="no-kundalis" className="glass-card rounded-xl p-12 text-center">
              <Star className="w-16 h-16 text-text-muted mx-auto mb-4" />
              <p className="text-text-secondary font-manrope">No kundalis created yet</p>
              <button
                onClick={() => navigate('/create-kundali')}
                className="mt-6 bg-primary-main text-black font-bold hover:bg-primary-light transition-all rounded-full px-6 py-2 font-manrope"
              >
                Create Your First Kundali
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kundalis.map((kundali, index) => (
                <motion.div
                  key={kundali.id}
                  data-testid={`kundali-card-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => navigate(`/kundali/${kundali.id}`)}
                  className="glass-card rounded-xl p-6 hover:border-primary-main/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <Star className="w-8 h-8 text-primary-main group-hover:rotate-180 transition-transform duration-500" />
                    <span className="text-xs text-text-muted font-manrope">
                      {new Date(kundali.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xl font-cinzel font-bold text-text-primary mb-2">
                    {kundali.birth_details.name}
                  </h4>
                  <p className="text-text-secondary text-sm font-manrope mb-1">
                    {kundali.birth_details.date} at {kundali.birth_details.time}
                  </p>
                  <p className="text-primary-main text-sm font-manrope">
                    Ascendant: {kundali.chart_data.ascendant.sign}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;