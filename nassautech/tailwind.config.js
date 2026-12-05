/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'] },
      colors: {
        petrol: { 50: '#eef6f7', 100: '#d5e8eb', 500: '#1f7a8c', 600: '#17616f', 700: '#0f4c5c', 900: '#0a2f39' },
        coral: { 50: '#fff1f1', 500: '#f2545b', 700: '#c23a41' },
      },
    },
  },
  plugins: [],
};
