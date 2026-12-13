import { useCookie } from '#app'
import { defineStore } from 'pinia'
import { ref, watch, type Ref } from 'vue'
import { CURRENCIES } from '@/data/exchangeRates'
import { LOCALES } from '@/i18n/locales'
import type { Currency, Locale, MarketLayout } from '@/types'

type Theme = 'light' | 'dark'

const THEME_COOKIE = 'cvc-theme'
const CURRENCY_COOKIE = 'cvc-currency'
const LOCALE_COOKIE = 'cvc-locale'
const MARKET_LAYOUT_COOKIE = 'cvc-market-layout'
const COLLECTION_LAYOUT_COOKIE = 'cvc-collection-layout'
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

// Las preferencias viven en cookies (no en localStorage) para que el servidor las lea en cada pedido
// y pinte el mismo tema, idioma y moneda que el navegador, sin parpadeo al recargar.
function usePreferenceCookie<T extends string>(name: string, allowedValues: readonly T[], defaultValue: T): Ref<T> {
  const cookie = useCookie<string | null>(name, {
    default: () => null,
    maxAge: ONE_YEAR_SECONDS,
    sameSite: 'lax',
  })
  const value = ref(allowedValues.find((allowed) => allowed === cookie.value) ?? defaultValue) as Ref<T>
  watch(value, (next) => (cookie.value = next), { flush: 'sync' })
  return value
}

export const usePreferencesStore = defineStore('preferences', () => {
  const theme = usePreferenceCookie<Theme>(THEME_COOKIE, ['light', 'dark'], 'light')
  const currency = usePreferenceCookie<Currency>(CURRENCY_COOKIE, CURRENCIES, 'USD')
  const locale = usePreferenceCookie<Locale>(LOCALE_COOKIE, LOCALES, 'es')
  const marketLayout = usePreferenceCookie<MarketLayout>(MARKET_LAYOUT_COOKIE, ['list', 'grid'], 'grid')
  const collectionLayout = usePreferenceCookie<MarketLayout>(COLLECTION_LAYOUT_COOKIE, ['list', 'grid'], 'grid')

  return { theme, currency, locale, marketLayout, collectionLayout }
})
