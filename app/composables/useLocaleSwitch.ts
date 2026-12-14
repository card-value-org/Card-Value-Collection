import { navigateTo } from '#app'
import { useSwitchLocalePath } from '#i18n'
import { computed, type WritableComputedRef } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import type { Locale } from '@/types'

/**
 * Idioma activo como v-model para los selectores: leerlo da el idioma de la URL; asignarlo navega a la
 * misma página en el otro idioma (/mercado → /en/mercado) y lo recuerda en la cookie `cvc-locale`.
 */
export function useLocaleSwitch(): WritableComputedRef<Locale> {
  const { locale } = useI18n()
  const switchLocalePath = useSwitchLocalePath()
  const preferences = usePreferencesStore()

  return computed({
    get: () => locale.value,
    set: (code) => {
      preferences.locale = code
      void navigateTo(switchLocalePath(code))
    },
  })
}
