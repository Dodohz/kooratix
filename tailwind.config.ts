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
        // ألوان النظام الأساسية - مستوحاة من تطبيقات الرياضة الحديثة
        primary: {
          DEFAULT: '#0ea5e9',
          dark: '#0284c7',
          light: '#38bdf8',
        },
        live: {
          DEFAULT: '#ef4444', // اللون الأحمر للمباريات الجارية
          bg: '#fef2f2',
        },
        surface: {
          DEFAULT: '#ffffff',
          dark: '#0f172a',
          card: '#1e293b',
        },
      },
      fontFamily: {
        sans: ['var(--font-cairo)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'pulse-live': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        'pulse-live': 'pulse-live 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
