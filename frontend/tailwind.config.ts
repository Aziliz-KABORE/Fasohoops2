import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#16192B',
          orange: '#E8590C',
          gold: '#F2A93B',
        },
        surface: {
          light: '#F8FAFC',
          dark: '#0F1220',
          cardLight: '#FFFFFF',
          cardDark: '#1E2238',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '0.875rem',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(22, 25, 43, 0.08)',
        elevated: '0 12px 32px -4px rgba(22, 25, 43, 0.16)',
      },
      transitionDuration: {
        ui: '200ms',
      },
    },
  },
  plugins: [],
};

export default config;
