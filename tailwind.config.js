/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        mono: ['"Space Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0a0a0a',
          900: '#111111',
          800: '#1a1a1a',
          700: '#262626',
          600: '#404040',
          500: '#737373',
          400: '#a3a3a3',
        },
        pass: '#22c55e',
        warn: '#f97316',
        fail: '#ef4444',
        accent: '#3b82f6',
        hi: '#a855f7',
      },
      boxShadow: {
        'inset-hard': 'inset -1px -1px 0 0 rgba(255,255,255,0.05), inset 1px 1px 0 0 rgba(0,0,0,0.5)',
        'press': '1px 1px 0 0 rgba(0,0,0,0.8)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 1.5s ease-in-out',
        'count-up': 'count-up 0.4s ease-out',
        'stagger-in': 'stagger-in 0.6s ease-out both',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.4)' },
          '50%': { boxShadow: '0 0 12px 2px rgba(34, 197, 94, 0.6)' },
        },
        'count-up': {
          '0%': { transform: 'translateY(8px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        'stagger-in': {
          '0%': { transform: 'translateY(16px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
