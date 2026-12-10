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
          navy: '#10243A',
          navyLight: '#1B3654',
          teal: '#147D78',
          tealHover: '#0F625E',
          gold: '#C5A45D',
          bg: '#F4F6F9',
          surface: '#FFFFFF',
          text: '#172B3A',
          muted: '#718096',
          border: '#E2E8F0',
          success: '#16845B',
          error: '#D64545',
        }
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
