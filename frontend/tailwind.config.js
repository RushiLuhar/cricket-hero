/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 90s Cricket Broadcast palette
        'pitch': {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        'scoreboard': {
          amber: '#f59e0b',
          gold: '#fbbf24',
          cream: '#fef3c7',
          dark: '#1c1917',
          panel: '#292524',
        },
        'broadcast': {
          red: '#dc2626',
          blue: '#1d4ed8',
          navy: '#1e3a5a',
          sky: '#0ea5e9',
        },
        'leather': {
          red: '#b91c1c',
          dark: '#7f1d1d',
          seam: '#fef2f2',
        },
        'willow': {
          light: '#f5f0e6',
          grain: '#d4c4a8',
          dark: '#8b7355',
        },
      },
      fontFamily: {
        'display': ['"Archivo Black"', 'Impact', 'sans-serif'],
        'body': ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        'mono': ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        'broadcast': '0 4px 20px -2px rgba(0, 0, 0, 0.3)',
        'card': '0 2px 8px -1px rgba(0, 0, 0, 0.15), 0 1px 3px -1px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 8px 25px -5px rgba(0, 0, 0, 0.2), 0 4px 10px -3px rgba(0, 0, 0, 0.1)',
        'scoreboard': 'inset 0 2px 4px rgba(0, 0, 0, 0.3)',
        'button': '0 2px 0 0 rgba(0, 0, 0, 0.2)',
        'button-active': '0 0 0 0 rgba(0, 0, 0, 0.2)',
      },
      backgroundImage: {
        'pitch-gradient': 'linear-gradient(180deg, #16a34a 0%, #15803d 50%, #166534 100%)',
        'scoreboard-gradient': 'linear-gradient(180deg, #292524 0%, #1c1917 100%)',
        'broadcast-stripe': 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-ball': 'bounceBall 1.2s ease-in-out infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        bounceBall: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(180deg)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
