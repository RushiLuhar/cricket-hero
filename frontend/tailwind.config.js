/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cricket-green': '#50C878',
        'cricket-dark-green': '#228B22',
        'ball-red': '#C41E3A',
        'nes-blue': '#209CEE',
        'nes-dark': '#212529',
        'nes-light': '#f8f9fa',
      },
      fontFamily: {
        'pixel-heading': ['"Press Start 2P"', 'cursive'],
        'pixel-body': ['"Pixelify Sans"', 'sans-serif'],
      },
      boxShadow: {
        'pixel': '4px 4px 0px 0px rgba(0,0,0,1)',
        'pixel-sm': '2px 2px 0px 0px rgba(0,0,0,1)',
        'pixel-hover': '6px 6px 0px 0px rgba(0,0,0,1)',
      },
    },
  },
  plugins: [],
}
