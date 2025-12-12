/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        priority: {
          1: '#6b7280', // gray - minimal
          2: '#3b82f6', // blue - low
          3: '#eab308', // yellow - medium
          4: '#f97316', // orange - high
          5: '#ef4444', // red - critical
        }
      }
    },
  },
  plugins: [],
}
