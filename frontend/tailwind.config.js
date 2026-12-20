/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        blush: {
          50: '#FDF9F9',
          100: '#F9EEEE',
          200: '#F5DEDE',
          300: '#F2AEAD',
          500: '#D97276',
          600: '#C4555D',
          700: '#9E3B42',
          900: '#2B1B1D',
        },
      },
      boxShadow: {
        neon: '0 10px 30px -8px rgba(242, 174, 173, 0.45)',
        'neon-purple': '0 10px 28px -6px rgba(217, 114, 118, 0.35)',
        'neon-cyan': '0 10px 28px -6px rgba(242, 174, 173, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
