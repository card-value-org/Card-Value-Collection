import { useCookie } from '#app'
import { ref, watch, type Ref } from 'vue'

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

// Preferencias chicas (tema, idioma, moneda, layouts, set y filtro de Checklists) en cookies, no en localStorage:
// el servidor las lee en cada pedido y pinta lo mismo que el navegador, sin parpadeo al recargar.
// Un valor guardado que ya no es válido vuelve al valor por defecto.
export function usePreferenceCookie<T extends string>(name: string, allowedValues: readonly T[], defaultValue: T): Ref<T> {
  const cookie = useCookie<string | null>(name, {
    default: () => null,
    maxAge: ONE_YEAR_SECONDS,
    sameSite: 'lax',
  })
  const value = ref(allowedValues.find((allowed) => allowed === cookie.value) ?? defaultValue) as Ref<T>
  watch(value, (next) => (cookie.value = next), { flush: 'sync' })
  return value
}
