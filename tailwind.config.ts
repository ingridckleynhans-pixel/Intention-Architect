/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-sage': 'var(--bg-background)',
        'secondary-sage': 'var(--border-color)',
        'accent-sage': 'var(--color-secondary)',
        'accent-coral': 'var(--color-primary)',
        'accent-gold': '#EB5E55',
        'text-sage': 'var(--text-main)',
        'stone-light': 'var(--text-muted)',
        'stone-dark': 'var(--bg-surface)',
        'charcoal': '#121212',
        brand: {
          midnight: '#121633',
          dark: '#121633',
          slate: '#1E293B',
          coral: '#EB5E55',
          accent: '#475569',
          nexus: '#475569',
          watermark: '#1D244D',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Montserrat', 'sans-serif'],
        accent: ['"Plus Jakarta Sans"', 'sans-serif'],
        header: ['Montserrat', 'sans-serif'],
        protocol: ['Inter', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      animation: {
        'discovery-pulse': 'discovery-pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gold-glow': 'gold-glow 4s ease-in-out infinite',
        'bloom-pulse': 'bloom-pulse 2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
      keyframes: {
        'discovery-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(71, 85, 105, 0)' },
          '50%': { boxShadow: '0 0 25px 2px rgba(71, 85, 105, 0.25)' },
        },
        'gold-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(235, 94, 85, 0.1)', borderColor: 'rgba(235, 94, 85, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(235, 94, 85, 0.3)', borderColor: 'rgba(235, 94, 85, 0.6)' },
        },
        'bloom-pulse': {
          '0%': { boxShadow: 'inset 0 0 0 0px rgba(71, 85, 105, 0)' },
          '50%': { boxShadow: 'inset 0 0 0 8px rgba(71, 85, 105, 0.4)' },
          '100%': { boxShadow: 'inset 0 0 0 0px rgba(71, 85, 105, 0)' },
        }
      }
    },
  },
  plugins: [],
}
