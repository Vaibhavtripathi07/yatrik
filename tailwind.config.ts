import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#14532D',
          dark: '#0E3B20',
          light: '#166534',
          soft: '#ECFDF5',
        },
        secondary: {
          DEFAULT: '#38BDF8',
          dark: '#0284C7',
          soft: '#E0F2FE',
        },
        accent: {
          DEFAULT: '#F59E0B',
          dark: '#D97706',
          soft: '#FEF3C7',
        },
        background: '#F8FAFC',
        ink: {
          DEFAULT: '#172033',
          muted: '#475569',
          subtle: '#64748B',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(23, 32, 51, 0.06)',
        'card-hover': '0 16px 36px rgba(20, 83, 45, 0.12)',
        glass: '0 20px 50px rgba(15, 23, 42, 0.18)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
