/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        factory: {
          dark:   'rgb(var(--c-dark) / <alpha-value>)',
          panel:  'rgb(var(--c-panel) / <alpha-value>)',
          card:   'rgb(var(--c-card) / <alpha-value>)',
          border: 'rgb(var(--c-border) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
}
