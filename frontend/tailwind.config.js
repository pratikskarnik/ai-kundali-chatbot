/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'cinzel': ['Cinzel', 'serif'],
        'manrope': ['Manrope', 'sans-serif'],
      },
      colors: {
        background: {
          DEFAULT: '#020617',
          paper: '#0f172a',
          card: '#1e293b',
        },
        primary: {
          main: '#fbbf24',
          light: '#fde68a',
          dark: '#d97706',
        },
        secondary: {
          main: '#a855f7',
          light: '#d8b4fe',
          dark: '#7e22ce',
        },
        accent: {
          cyan: '#22d3ee',
          rose: '#fb7185',
        },
        text: {
          primary: '#f8fafc',
          secondary: '#94a3b8',
          muted: '#64748b',
        },
        border: {
          subtle: 'rgba(255, 255, 255, 0.1)',
          highlight: 'rgba(251, 191, 36, 0.3)',
        },
      },
      backgroundImage: {
        'cosmic': 'linear-gradient(135deg, #0f172a 0%, #312e81 50%, #4c1d95 100%)',
        'gold-glow': 'linear-gradient(to right, #fbbf24, #d97706)',
        'glass': 'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(251, 191, 36, 0.15)',
        'deep': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
}