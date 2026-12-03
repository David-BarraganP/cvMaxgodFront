/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#f6f3ee',
        sand: '#e9e1d4',
        ink: '#111111',
        brand: {
          DEFAULT: '#ffcc00',
          dark: '#e0b400',
        },
        gold: {
          DEFAULT: '#e49709',
          dark: '#9a6b00',
        },
        // La escala "primary" la usan los componentes existentes: queda en negro/neutros
        primary: {
          50: '#faf8f5',
          100: '#f6f3ee',
          200: '#e9e1d4',
          300: '#c9bfb0',
          400: '#8a7a68',
          500: '#333333',
          600: '#111111',
          700: '#000000',
          800: '#000000',
          900: '#000000',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

