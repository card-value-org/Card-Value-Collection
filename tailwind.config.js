// color-mix permite usar opacidad (ej. bg-ink/40) con variables CSS en formato hex.
const token = (name) =>
  `color-mix(in srgb, var(--color-${name}) calc(<alpha-value> * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{vue,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Escritorio con poca altura (ej. 1280×720 o 1366×768 con la barra del navegador): compacta Inicio para que entre sin scroll.
      screens: {
        short: { raw: '(min-width: 1024px) and (max-height: 820px)' },
        tiny: { raw: '(min-width: 1024px) and (max-height: 640px)' },
      },
      colors: {
        canvas: token('bg-canvas'),
        surface: token('bg-surface'),
        subtle: token('bg-subtle'),
        ink: {
          DEFAULT: token('ink-primary'),
          heading: token('ink-heading'),
          muted: token('ink-muted'),
        },
        brand: {
          DEFAULT: token('brand-primary'),
          crimson: token('brand-crimson'),
          'crimson-text': token('brand-crimson-text'),
          'crimson-soft': token('brand-crimson-soft'),
          // Alias legacy: los componentes actuales los usan hasta su migración (CVC-6 / CVC-8).
          dark: token('ink-heading'),
          soft: token('bg-subtle'),
        },
        hairline: token('border-hairline'),
        positive: token('positive'),
        success: token('success'),
        warning: token('warning'),
        error: token('error'),
        info: token('info'),
        series: {
          1: token('series-1'),
          2: token('series-2'),
          3: token('series-3'),
        },
        overlay: token('overlay'),
        gold: token('gold'),
        'logo-tile': token('logo-tile'),
        ribbon: {
          mid: token('ribbon-mid'),
        },
        ticker: {
          DEFAULT: token('ticker-bg'),
          ink: token('ticker-ink'),
          accent: token('ticker-accent'),
          up: token('ticker-up'),
          live: token('ticker-live'),
        },
        showcase: {
          from: token('showcase-from'),
          to: token('showcase-to'),
          gold: token('showcase-gold'),
          ink: token('showcase-ink'),
          plate: token('showcase-plate'),
          up: token('showcase-up'),
          down: token('showcase-down'),
          slab: token('showcase-slab'),
        },
        // Alias legacy
        line: token('border-hairline'),
        negative: token('brand-crimson-text'),
        grade: {
          psa: token('brand-crimson-text'),
          bgs: token('ink-heading'),
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      keyframes: {
        scan: {
          '0%, 100%': { top: '0%' },
          '50%': { top: 'calc(100% - 2px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        scan: 'scan 1.6s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
      },
    },
  },
  plugins: [],
}
