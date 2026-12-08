/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pw: {
          bg: '#080B12',
          bgSecondary: '#101622',
          surface: '#151E2B',
          surfaceElevated: '#1A2434',
          border: 'rgba(255, 255, 255, 0.08)',
          borderStrong: 'rgba(255, 255, 255, 0.14)',
          accent: '#8B5CF6',
          cyan: '#20D6C7',
          positive: '#27D69B',
          negative: '#FF647C',
          text: '#F5F7FA',
          muted: '#929BAD',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Manrope"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Manrope"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backgroundImage: {
        'pw-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #20D6C7 100%)',
        'pw-gradient-subtle': 'linear-gradient(135deg, rgba(139,92,246,0.16) 0%, rgba(32,214,199,0.12) 100%)',
        'pw-radial': 'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(139,92,246,0.14), transparent 70%)',
      },
      boxShadow: {
        'pw-card': '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 12px 32px -12px rgba(0,0,0,0.65)',
        'pw-accent': '0 0 0 1px rgba(139,92,246,0.35), 0 12px 32px -8px rgba(139,92,246,0.22)',
      },
    },
  },
  plugins: [],
};
