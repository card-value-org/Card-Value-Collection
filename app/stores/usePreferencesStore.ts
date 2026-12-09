import { defineStore } from 'pinia'
import { usePreferenceCookie } from '@/composables/usePreferenceCookie'
import { CURRENCIES } from '@/data/exchangeRates'
import { LOCALES } from '@/i18n/locales'
import type { Currency, Locale, MarketLayout } from '@/types'

type Theme = 'light' | 'dark'

const THEME_COOKIE = 'cvc-theme'
const CURRENCY_COOKIE = 'cvc-currency'
const LOCALE_COOKIE = 'cvc-locale'
const MARKET_LAYOUT_COOKIE = 'cvc-market-layout'
const COLLECTION_LAYOUT_COOKIE = 'cvc-collection-layout'

export const usePreferencesStore = defineStore('preferences', () => {
  const theme = usePreferenceCookie<Theme>(THEME_COOKIE, ['light', 'dark'], 'light')
  const currency = usePreferenceCookie<Currency>(CURRENCY_COOKIE, CURRENCIES, 'USD')
  const locale = usePreferenceCookie<Locale>(LOCALE_COOKIE, LOCALES, 'es')
  const marketLayout = usePreferenceCookie<MarketLayout>(MARKET_LAYOUT_COOKIE, ['list', 'grid'], 'grid')
  const collectionLayout = usePreferenceCookie<MarketLayout>(COLLECTION_LAYOUT_COOKIE, ['list', 'grid'], 'grid')

  return { theme, currency, locale, marketLayout, collectionLayout }
})
