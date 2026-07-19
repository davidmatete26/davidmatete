/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05070d',
          900: '#0a0e1a',
          850: '#0d1322',
          800: '#111829',
          700: '#1a2236',
          600: '#243049',
          500: '#334155',
        },
        brand: {
          50: '#eaf4ff',
          100: '#d2e8ff',
          200: '#a8d0ff',
          300: '#74b1ff',
          400: '#3e8bff',
          500: '#1565ff',
          600: '#0a4fd4',
          700: '#0a3fa8',
          800: '#0d3385',
          900: '#102a6b',
        },
        gold: {
          50: '#fff8e6',
          100: '#ffeebd',
          200: '#ffe07a',
          300: '#ffd23a',
          400: '#f5b50a',
          500: '#d99200',
          600: '#a86c00',
          700: '#7a4d00',
        },
        success: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        warning: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
        danger: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      fontFamily: {
        display: ['"Rajdhani"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(21,101,255,0.4), 0 8px 30px rgba(21,101,255,0.25)',
        gold: '0 0 0 1px rgba(245,181,10,0.4), 0 8px 30px rgba(245,181,10,0.2)',
        card: '0 10px 40px -10px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
        'radial-spot':
          'radial-gradient(900px 500px at 50% -10%, rgba(21,101,255,0.25), transparent 60%)',
      },
      backgroundSize: {
        grid: '48px 48px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(21,101,255,0.5)' },
          '70%': { boxShadow: '0 0 0 12px rgba(21,101,255,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(21,101,255,0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'scale-in': 'scale-in 0.3s ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
        'pulse-ring': 'pulse-ring 2s ease-out infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
