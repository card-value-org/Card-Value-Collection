import type { Locale } from '@/types'

// Orden en el selector de idioma. Español es el idioma por defecto y el respaldo de traducciones faltantes.
export const LOCALES: readonly Locale[] = ['es', 'en', 'fr', 'pt', 'ja', 'zh']
