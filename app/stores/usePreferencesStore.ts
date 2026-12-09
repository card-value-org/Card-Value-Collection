import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { CURRENCIES } from '@/data/exchangeRates'
import { LOCALES } from '@/i18n/locales'
import type { Currency, Locale, MarketLayout } from '@/types'

type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'cvc-theme'
const CURRENCY_STORAGE_KEY = 'cvc-currency'
const LOCALE_STORAGE_KEY = 'cvc-locale'
const MARKET_LAYOUT_STORAGE_KEY = 'cvc-market-layout'
const COLLECTION_LAYOUT_STORAGE_KEY = 'cvc-collection-layout'

function readPreference<T extends string>(
  key: string,
  allowedValues: readonly T[],
  defaultValue: T,
): T {
  const storedValue = localStorage.getItem(key)
  return allowedValues.find((value) => value === storedValue) ?? defaultValue
}

export const usePreferencesStore = defineStore('preferences', () => {
  const theme = ref<Theme>(readPreference<Theme>(THEME_STORAGE_KEY, ['light', 'dark'], 'light'))
  const currency = ref<Currency>(
    readPreference<Currency>(CURRENCY_STORAGE_KEY, CURRENCIES, 'USD'),
  )

  watch(theme, (value) => localStorage.setItem(THEME_STORAGE_KEY, value), { flush: 'sync' })
  const locale = ref<Locale>(readPreference<Locale>(LOCALE_STORAGE_KEY, LOCALES, 'es'))

  watch(currency, (value) => localStorage.setItem(CURRENCY_STORAGE_KEY, value), {
    flush: 'sync',
  })
  watch(locale, (value) => localStorage.setItem(LOCALE_STORAGE_KEY, value), { flush: 'sync' })

  const marketLayout = ref<MarketLayout>(
    readPreference<MarketLayout>(MARKET_LAYOUT_STORAGE_KEY, ['list', 'grid'], 'grid'),
  )
  watch(marketLayout, (value) => localStorage.setItem(MARKET_LAYOUT_STORAGE_KEY, value), {
    flush: 'sync',
  })

  const collectionLayout = ref<MarketLayout>(
    readPreference<MarketLayout>(COLLECTION_LAYOUT_STORAGE_KEY, ['list', 'grid'], 'grid'),
  )
  watch(collectionLayout, (value) => localStorage.setItem(COLLECTION_LAYOUT_STORAGE_KEY, value), {
    flush: 'sync',
  })

  return { theme, currency, locale, marketLayout, collectionLayout }
})
