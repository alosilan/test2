/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3'
        }
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.08)'
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Noto Kufi Arabic', 'Noto Sans Arabic', 'Tahoma', 'Arial', 'sans-serif']
      }
    },
  },
  plugins: [],
};
