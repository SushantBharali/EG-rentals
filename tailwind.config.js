/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        trail: '#141613',
        basalt: '#20241D',
        moss: '#2B3222',
        lichen: '#454B3D',
        sand: '#EAE6D6',
        linen: '#B4B5A4',
        orange: '#F26A21',
      },
    },
  },
  plugins: [],
};
