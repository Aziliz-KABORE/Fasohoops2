import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#16192B',
          orange: '#E8590C',
          gold: '#F2A93B',
          court: '#C85A17',
          emerald: '#059669',
        },
        surface: {
          light: '#F8FAFC',
          dark: '#0B0F1A',
          cardLight: '#FFFFFF',
          cardDark: '#161B2E',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '1rem',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(22, 25, 43, 0.08)',
        elevated: '0 16px 38px -6px rgba(22, 25, 43, 0.18)',
        glow: '0 0 32px -4px rgba(232, 89, 12, 0.35)',
      },
      transitionDuration: {
        ui: '200ms',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatBall: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-8px) rotate(6deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.04)' },
        },
        courtDraw: {
          '0%': { strokeDashoffset: '420' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 480ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-ball': 'floatBall 4.5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3.2s ease-in-out infinite',
        'court-draw': 'courtDraw 1.8s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
