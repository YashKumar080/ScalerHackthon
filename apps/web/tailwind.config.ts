import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        leaf: 'var(--leaf)',
        'leaf-deep': 'var(--leaf-deep)',
        marigold: 'var(--marigold)',
        'marigold-soft': 'var(--marigold-soft)',
        chili: 'var(--chili)',
        turmeric: 'var(--turmeric)',
        sky: 'var(--sky)',
        line: 'var(--line)',
      },
      fontFamily: {
        display: ['"Baloo 2"', '"Baloo Tamma 2"', 'sans-serif'],
        sans: [
          '"Noto Sans"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Kannada"',
          'system-ui',
          'sans-serif',
        ],
        mono: ['"Space Grotesk"', 'monospace'],
      },
      borderRadius: {
        card: '20px',
        sheet: '28px',
      },
      boxShadow: {
        warm: '0 8px 24px rgba(120, 80, 0, 0.12)',
      },
    },
  },
  plugins: [],
} satisfies Config;
