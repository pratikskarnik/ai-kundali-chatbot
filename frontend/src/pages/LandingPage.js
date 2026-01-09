import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { login, register } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = isLogin
      ? await login(formData.email, formData.password)
      : await register(formData.email, formData.password, formData.name);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Hero Section */}
      <div
        className="min-h-screen relative"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1679615845580-8691c78fd7d3?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background"></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <div className="flex items-center justify-center gap-3 mb-8">
              <Star className="w-10 h-10 text-primary-main" />
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-cinzel font-bold text-text-primary glow-text uppercase tracking-tight">
                Kundalytics
              </h1>
              <Moon className="w-10 h-10 text-primary-main" />
            </div>

            <p className="text-lg sm:text-xl text-text-secondary mb-12 font-manrope max-w-2xl mx-auto leading-relaxed">
              Unlock the ancient wisdom of Vedic astrology with AI-powered insights.
              Create your personalized Kundali and receive divine guidance.
            </p>

            <div className="flex flex-wrap gap-4 justify-center mb-16">
              <button
                data-testid="get-started-btn"
                onClick={() => setShowAuth(true)}
                className="bg-primary-main text-black font-bold hover:bg-primary-light transition-all shadow-glow rounded-full px-8 py-4 text-lg font-manrope"
              >
                Get Started - 5 Free Questions
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-xl p-8 hover:border-primary-main/30 transition-all"
              >
                <Sun className="w-12 h-12 text-primary-main mx-auto mb-4" />
                <h3 className="text-xl font-cinzel font-bold mb-2 text-text-primary">Kundali Creation</h3>
                <p className="text-text-secondary font-manrope text-sm">Generate detailed birth charts with planetary positions and houses</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card rounded-xl p-8 hover:border-primary-main/30 transition-all"
              >
                <Sparkles className="w-12 h-12 text-accent-cyan mx-auto mb-4" />
                <h3 className="text-xl font-cinzel font-bold mb-2 text-text-primary">Navamsha Charts</h3>
                <p className="text-text-secondary font-manrope text-sm">Explore D9 charts and divisional analysis for deeper insights</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-card rounded-xl p-8 hover:border-primary-main/30 transition-all"
              >
                <Moon className="w-12 h-12 text-secondary-light mx-auto mb-4" />
                <h3 className="text-xl font-cinzel font-bold mb-2 text-text-primary">AI Astrologer</h3>
                <p className="text-text-secondary font-manrope text-sm">Chat with our AI expert for personalized Vedic guidance</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-8 max-w-md w-full relative"
          >
            <button
              data-testid="close-auth-modal"
              onClick={() => setShowAuth(false)}
              className="absolute top-4 right-4 text-text-secondary hover:text-text-primary"
            >
              ✕
            </button>

            <h2 className="text-3xl font-cinzel font-bold text-center mb-6 text-text-primary">
              {isLogin ? 'Welcome Back' : 'Join Kundalytics'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-text-secondary text-sm font-manrope mb-2">Name</label>
                  <input
                    data-testid="auth-name-input"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                    placeholder="Your name"
                    required={!isLogin}
                  />
                </div>
              )}

              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Email</label>
                <input
                  data-testid="auth-email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm font-manrope mb-2">Password</label>
                <input
                  data-testid="auth-password-input"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 focus:border-primary-main/50 rounded-lg p-3 text-white placeholder:text-gray-600 font-manrope"
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <div data-testid="auth-error" className="text-accent-rose text-sm font-manrope">
                  {error}
                </div>
              )}

              <button
                data-testid="auth-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-primary-main text-black font-bold hover:bg-primary-light transition-all shadow-glow rounded-full px-8 py-3 font-manrope"
              >
                {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                data-testid="toggle-auth-mode"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-text-secondary hover:text-primary-main transition-colors font-manrope text-sm"
              >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;