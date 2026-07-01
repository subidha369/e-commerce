/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  extend: {
    fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    colors: {

      // MAIN BRAND RED
      primary: {
       50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#e11d48',
          600: '#BE1E2D',
          700: '#9f1239',
          800: '#881337',
          900: '#4c0519',
      },

      // NEUTRAL TECH GRAYS
      secondary: {
        50:  '#fafafa',
        100: '#f4f4f5',
        200: '#e4e4e7',
        300: '#d4d4d8',
        400: '#a1a1aa',
        500: '#71717a',
        600: '#52525b',
        700: '#3f3f46',
        800: '#27272a',
        900: '#18181b',
      },

      // // MAIN BACKGROUNDS
      // background: {
      //   DEFAULT: '#050505',
      //   soft: '#0b0b0c',
      //   muted: '#111111',
      //   elevated: '#18181b',
      //   card: '#1f1f23',
      //   light: '#fafafa',
      // },

      // CARD / SECTION COLORS
      surface: {
        DEFAULT: '#111111',
        secondary: '#18181b',
        tertiary: '#232326',
        hover: '#2a2a2f',
        glass: 'rgba(255,255,255,0.04)',
      },

      // TEXT COLORS
      text: {
        primary: '#ffffff',
        secondary: '#d4d4d8',
        muted: '#a1a1aa',
        soft: '#71717a',
        dark: '#18181b',
      },

      // ACCENTS
      accent: {
        50:  '#eff6ff',
        100: '#dbeafe',
        200: '#bfdbfe',
        300: '#93c5fd',
        400: '#60a5fa',
        500: '#3b82f6',
        600: '#2563eb',
        700: '#1d4ed8',
        800: '#1e40af',
        900: '#172554',
      },

      // EXTRA HIGHLIGHT COLORS
      success: {
        50: '#f0fdf4',
        500: '#22c55e',
        700: '#15803d',
      },

      warning: {
        50: '#fffbeb',
        500: '#f59e0b',
        700: '#b45309',
      },

      danger: {
        50: '#fef2f2',
        500: '#ef4444',
        700: '#b91c1c',
      },

      // BORDER COLORS
      border: {
        DEFAULT: '#27272a',
        soft: '#3f3f46',
        strong: '#52525b',
        subtle: '#1f1f23',
      },

      // BUTTON SPECIFIC
      button: {
        primary: '#BE1E2D',
        primaryHover: '#9f1239',
        secondary: '#27272a',
        secondaryHover: '#3f3f46',
      }
    }
  }
},

  plugins: [],
};