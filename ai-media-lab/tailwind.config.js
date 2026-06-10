/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#0a0a1a',
          blue: '#6366f1',
          purple: '#8b5cf6',
          cyan: '#06b6d4',
          pink: '#ec4899',
          glow: '#a855f7',
        }
      },
      gridTemplateColumns: {
        '16': 'repeat(16, minmax(0, 1fr))',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'flow-border': 'flowBorder 3s linear infinite',
        'scanline': 'scanline 8s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'hud-pulse': 'hudPulse 4s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
