/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kids: {
          pink: '#FF6B8B',
          'pink-light': '#FFE4EC',
          purple: '#8B5CF6',
          'purple-light': '#EDE9FE',
          blue: '#3B82F6',
          'blue-light': '#DBEAFE',
          cyan: '#06B6D4',
          'cyan-light': '#CFFAFE',
          green: '#10B981',
          'green-light': '#D1FAE5',
          yellow: '#F59E0B',
          'yellow-light': '#FEF3C7',
          orange: '#F97316',
          'orange-light': '#FFEDD5',
          red: '#EF4444',
          'red-light': '#FEE2E2',
          card: '#FFFFFF',
          bg: '#F0F9FF',
        }
      },
      fontFamily: {
        kids: ['"Comic Sans MS"', '"Chalkboard SE"', '"Bubblegum Sans"', 'Fredoka', 'Quicksand', 'system-ui', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', '"Hind"', '"Poppins"', 'sans-serif'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pop': 'pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'sparkle': 'sparkle 1.5s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        sparkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(1.2)' },
        }
      },
      boxShadow: {
        'kid-sm': '0 4px 0 rgba(0, 0, 0, 0.08)',
        'kid': '0 6px 0 rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.06)',
        'kid-lg': '0 8px 0 rgba(0, 0, 0, 0.14), 0 12px 24px rgba(0, 0, 0, 0.08)',
        'kid-button': '0 5px 0 rgba(0,0,0,0.15)',
        'kid-button-pressed': '0 2px 0 rgba(0,0,0,0.15)',
      }
    },
  },
  plugins: [],
}
