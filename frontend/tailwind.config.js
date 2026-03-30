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
        // Light mode
        primary: {
          DEFAULT: '#007AFF',
          dark: '#0A84FF',
        },
        secondary: {
          DEFAULT: '#34C759',
          dark: '#30D158',
        },
        background: {
          DEFAULT: '#FFFFFF',
          secondary: '#F5F5F7',
          'dark': '#1E1E1E',
          'dark-secondary': '#2D2D2D',
        },
        text: {
          primary: '#1D1D1F',
          secondary: '#86868B',
          'dark': '#F5F5F7',
          'dark-secondary': '#A1A1A6',
        },
        border: {
          DEFAULT: '#E5E5E5',
          'dark': '#3D3D3D',
        },
        error: {
          DEFAULT: '#FF3B30',
          dark: '#FF453A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
      },
    },
  },
  plugins: [],
}
