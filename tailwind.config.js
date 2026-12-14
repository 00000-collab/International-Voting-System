/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        civic: {
          navy: '#14243A',
          navy2: '#253F5B',
          teal: '#17847C',
          gold: '#D5B875',
          bg: '#F5F6F8',
          surface: '#FFFFFF',
          text: '#182638',
          muted: '#718096',
          border: '#E3E8EF',
          success: '#198754',
          warning: '#D69E36',
          error: '#C74646',
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 36, 58, 0.05), 0 8px 24px rgba(20, 36, 58, 0.04)',
      },
      keyframes: {
        fadeSlideIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      animation: {
        'fade-in': 'fadeSlideIn 0.22s ease-out forwards',
        'shimmer': 'shimmer 2.2s linear infinite',
      }
    },
  },
  plugins: [],
};
