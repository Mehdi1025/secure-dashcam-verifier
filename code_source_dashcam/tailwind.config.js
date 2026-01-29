/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0a0a0f',
          card: '#1a1a2e',
          accent: '#16213e',
          border: '#0f3460',
          text: '#eaeaea',
          primary: '#00d4ff',
          secondary: '#533483',
        }
      }
    },
  },
  plugins: [],
}

