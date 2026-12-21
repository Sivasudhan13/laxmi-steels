/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F6F2',
        charcoal: '#242424',
        beige: '#EAE5DC',
        champagne: '#B49A70',
        bronze: '#756047',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 10px 40px -12px rgba(36, 36, 36, 0.08)',
        card: '0 4px 24px -6px rgba(36, 36, 36, 0.06)',
      },
    },
  },
  plugins: [],
};
