/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#39FF14', // Neon Green
        secondary: '#FF5F1F', // Bright Orange
        dark: '#0F172A', // Slate 900
        'dark-lighter': '#1E293B', // Slate 800
        accent: '#D946EF', // Fuchsia
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
