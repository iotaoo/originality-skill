/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hextech: {
          bg: '#0a1428',
          card: '#10233f',
          hover: '#16304f',
          border: '#25415f',
          gold: '#c8aa6e',
          teal: '#0ac8b9',
        },
      },
    },
  },
  plugins: [],
};
