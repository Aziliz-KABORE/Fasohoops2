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
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        heroEnter: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 460ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'hero-enter': 'heroEnter 500ms cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
