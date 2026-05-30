/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'cyber-bg': '#0a1628',
        'cyber-bg-light': '#0f1d35',
        'cyber-bg-card': '#0c1a30',
        'cyber-blue': '#00d4ff',
        'cyber-blue-dim': '#0088aa',
        'cyber-green': '#2ed573',
        'cyber-orange': '#ffa502',
        'cyber-red': '#ff4757',
        'cyber-purple': '#a55eea',
        'cyber-border': '#1a3a5c',
        'cyber-border-light': '#2a5a8c',
        'cyber-text': '#b8d4e8',
        'cyber-text-dim': '#5a7a94',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'monospace'],
        noto: ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'pulse-glow-fast': 'pulseGlow 1s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-in-left': 'slideInLeft 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.5s ease-out',
        'fade-in': 'fadeIn 0.8s ease-out',
        'number-roll': 'numberRoll 0.6s ease-out',
        'border-flow': 'borderFlow 3s linear infinite',
        'scan-line': 'scanLine 4s linear infinite',
        'breathing': 'breathing 3s ease-in-out infinite',
        'data-pulse': 'dataPulse 2s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 4px currentColor)' },
          '50%': { opacity: '0.7', filter: 'drop-shadow(0 0 12px currentColor)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        numberRoll: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        borderFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        breathing: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        dataPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.8' },
        },
      },
      boxShadow: {
        'cyber': '0 0 15px rgba(0, 212, 255, 0.15)',
        'cyber-strong': '0 0 30px rgba(0, 212, 255, 0.25)',
        'cyber-red': '0 0 15px rgba(255, 71, 87, 0.2)',
        'inner-cyber': 'inset 0 0 15px rgba(0, 212, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
