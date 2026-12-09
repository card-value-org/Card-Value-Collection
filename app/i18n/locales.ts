import type { Locale } from '@/types'

// Orden en el selector de idioma. Español es el idioma por defecto y el respaldo de traducciones faltantes.
export const LOCALES: readonly Locale[] = ['es', 'en', 'fr', 'pt', 'ja', 'zh']

/** Nombre de cada idioma en su propia lengua: se muestra igual sin importar el idioma activo. */
export const LOCALE_NAMES: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  fr: 'Français',
  pt: 'Português',
  ja: '日本語',
  zh: '中文',
}
