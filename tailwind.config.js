/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: 'var(--color-brand-red)',
          green: 'var(--color-brand-green)',
          blue: 'var(--color-brand-blue)',
          yellow: 'var(--color-brand-yellow)',
        },
        bg: 'var(--theme-bg)',
        surface: 'var(--theme-surface)',
        text: 'var(--theme-txt)',
        muted: 'var(--theme-muted)',
        border: 'var(--theme-bdr)',
        accent: 'var(--accent)',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
