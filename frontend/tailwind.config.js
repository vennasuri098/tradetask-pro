/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Custom dark theme accentuating trading vibes (profits/losses/markets)
        darkBg: '#0b0f19',
        darkCard: '#151c2c',
        darkBorder: '#1f293d',
        brandGreen: '#10b981', // green candle
        brandRed: '#ef4444',   // red candle
        brandBlue: '#4f46e5'   // primary UI accent
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
