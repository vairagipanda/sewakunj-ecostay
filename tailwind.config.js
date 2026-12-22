/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm parchment canvas
        parchment: {
          50: '#FCF9F3',
          100: '#F4EDE0',
          200: '#EBE0CC',
          300: '#DECDB1',
          400: '#CBB492',
        },
        // Terracotta rust accent (primary CTA & Stay band)
        terracotta: {
          50: '#FBF1EC',
          100: '#F4DDD1',
          200: '#E8B8A0',
          300: '#D48C6A',
          400: '#BD6840',
          500: '#A14B25',
          600: '#8A3E1D',
          700: '#6F3116',
          800: '#552511',
        },
        // Forest sage green (secondary accent & Guest Notes band)
        sage: {
          50: '#F2F5EC',
          100: '#E2E9D4',
          200: '#C8D6B0',
          300: '#A4B883',
          400: '#7D955D',
          500: '#5B7345',
          600: '#495E36',
          700: '#394A2A',
          800: '#2A371F',
        },
        // Deep organic charcoal ink
        ink: {
          500: '#696256',
          600: '#4F493E',
          700: '#3A352C',
          800: '#2A2721',
          900: '#1E211C',
        },
        // Keep primary/secondary mapped to terracotta & sage so any legacy utility stays cohesive
        primary: {
          50: '#FBF1EC',
          100: '#F4DDD1',
          200: '#E8B8A0',
          300: '#D48C6A',
          400: '#BD6840',
          500: '#A14B25',
          600: '#8A3E1D',
          700: '#6F3116',
          800: '#552511',
          900: '#3E1A0B',
        },
        secondary: {
          50: '#F2F5EC',
          100: '#E2E9D4',
          200: '#C8D6B0',
          300: '#A4B883',
          400: '#7D955D',
          500: '#5B7345',
          600: '#495E36',
          700: '#394A2A',
          800: '#2A371F',
          900: '#1C2614',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Barlow Condensed', 'Impact', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      boxShadow: {
        warm: '0 10px 30px -10px rgba(30, 33, 28, 0.16)',
        'warm-lg': '0 22px 48px -14px rgba(30, 33, 28, 0.24)',
        polaroid: '0 14px 32px rgba(20, 22, 16, 0.34)',
      },
      animation: {
        'fade-in': 'fadeIn 0.55s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(18px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
