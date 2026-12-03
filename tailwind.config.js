
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4F6F2F', // Darker olive for text/borders
          light: '#6B8E23',   // Standard olive for backgrounds
          dark: '#3A5220',
        },
        accent: '#8BC34A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'sans-serif'],
        scripts: [
          '"Noto Sans JP"',
          '"Noto Sans KR"',
          '"Noto Sans SC"',
          '"Noto Sans Arabic"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Hebrew"',
          '"Bricolage Grotesque"',
          'Inter',
          'sans-serif',
        ],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '3rem',
      }
    },
  },
  plugins: [],
}
