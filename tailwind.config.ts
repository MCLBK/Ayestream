import type { Config } from 'tailwindcss'

/**
 * Système de design AyeStream.
 *
 * Les couleurs "brand" et "ink" sont pilotées par des variables CSS
 * (canaux RGB) injectées par <BrandTheme /> à partir des réglages de
 * l'admin : modifier la couleur principale ou secondaire dans le
 * back-office re-thématise réellement tout le site, sans rebuild.
 * Les valeurs par défaut sont définies dans globals.css.
 */
const channel = (name: string) => `rgb(var(${name}) / <alpha-value>)`

const config: Config = {
  darkMode: 'class',
  content: ['./src/app/**/*.{ts,tsx}', './src/components/**/*.{ts,tsx}', './src/emails/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: channel('--ink-800'),
          950: channel('--ink-950'),
          900: channel('--ink-900'),
          800: channel('--ink-800'),
          700: channel('--ink-700'),
          600: channel('--ink-600'),
        },
        brand: {
          DEFAULT: channel('--brand-500'),
          50: channel('--brand-50'),
          100: channel('--brand-100'),
          300: channel('--brand-300'),
          400: channel('--brand-300'),
          500: channel('--brand-500'),
          600: channel('--brand-600'),
          700: channel('--brand-700'),
          fg: channel('--brand-fg'),
        },
        surface: {
          DEFAULT: '#FFFFFF',
          paper: '#FAFAF8',
          muted: '#F3F4F6',
          sunken: '#ECEDEF',
        },
        // Couleurs fonctionnelles — utilisées uniquement pour les statuts
        warn: { 50: '#FFF8EB', 500: '#D98A00', 700: '#8A5600' },
        danger: { 50: '#FEF2F2', 500: '#DC2626', 700: '#A61B1B' },
        info: { 50: '#EFF5FF', 500: '#2F6FEB', 700: '#1D4CB0' },
        whatsapp: { DEFAULT: '#25D366', dark: '#1DA851' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Échelle éditoriale : fluide sur les grands titres uniquement
        display: ['clamp(2.5rem, 5.4vw, 4.4rem)', { lineHeight: '0.98', letterSpacing: '-0.045em' }],
        title: ['clamp(1.9rem, 3.6vw, 2.9rem)', { lineHeight: '1.05', letterSpacing: '-0.035em' }],
        heading: ['1.375rem', { lineHeight: '1.25', letterSpacing: '-0.02em' }],
        micro: ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.08em' }],
      },
      borderRadius: {
        // Contrôles 12px · cartes 20px · grands panneaux 28px
        lg: '0.625rem',
        xl: '0.75rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(14,15,14,0.05)',
        soft: '0 1px 2px rgba(14,15,14,0.04), 0 4px 12px -4px rgba(14,15,14,0.06)',
        lift: '0 1px 2px rgba(14,15,14,0.04), 0 12px 32px -12px rgba(14,15,14,0.18)',
        overlay: '0 24px 64px -16px rgba(14,15,14,0.35), 0 2px 6px rgba(14,15,14,0.06)',
        ring: '0 0 0 1px rgba(14,15,14,0.06)',
      },
      maxWidth: {
        content: '76rem',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'signal-pulse': {
          '0%': { boxShadow: '0 0 0 0 rgb(var(--brand-500) / 0.55)' },
          '70%': { boxShadow: '0 0 0 7px rgb(var(--brand-500) / 0)' },
          '100%': { boxShadow: '0 0 0 0 rgb(var(--brand-500) / 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        progress: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(250%)' },
        },
      },
      animation: {
        signal: 'signal-pulse 2.2s cubic-bezier(0.16, 1, 0.3, 1) infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        progress: 'progress 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite',
      },
    },
  },
  plugins: [],
}
export default config
