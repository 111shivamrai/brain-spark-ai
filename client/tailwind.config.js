/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        theme: {
          bg: 'var(--bg-0)',
          s1: 'var(--surface-1)',
          s2: 'var(--surface-2)',
          s3: 'var(--surface-3)',
          border: 'var(--color-border)',
          borderHover: 'var(--color-border-hover)',
          primary: 'var(--color-primary)',
          teal: 'var(--color-teal)',
          amber: 'var(--color-amber)',
          rose: 'var(--color-rose)',
          success: 'var(--color-success)',
          text: 'var(--color-text-primary)',
          textSecondary: 'var(--color-text-secondary)',
          textMuted: 'var(--color-text-muted)',
        },
      },
      fontFamily: {
        heading: ['Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'glow-primary': '0 0 35px var(--color-glow)',
        'premium-card': 'var(--card-shadow)',
      },
    },
  },
  plugins: [],
}
