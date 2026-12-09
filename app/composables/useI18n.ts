import { useNuxtApp } from '#app'
import { computed, type ComputedRef } from 'vue'
import type { Locale, MessageKey } from '@/types'

// Fachada sobre @nuxtjs/i18n (CVC-71): los componentes siguen usando `t('clave')` con claves tipadas.
// El idioma activo sale de la URL (/mercado = es, /en/mercado = en); se cambia con `useLocaleSwitch`.
export function useI18n(): { locale: ComputedRef<Locale>; t: (key: MessageKey) => string } {
  const i18n = useNuxtApp().$i18n
  const locale = computed(() => i18n.locale.value as Locale)

  function t(key: MessageKey): string {
    return i18n.t(key)
  }

  return { locale, t }
}
