import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { USD_RATES } from '@/data/exchangeRates'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import type { Currency } from '@/types'

/** `symbol` va delante del monto; `short` es la versión corta para cuando el código ya se muestra al lado. */
const FORMATS: Record<Currency, { symbol: string; short: string; decimals: number }> = {
  USD: { symbol: '$', short: '$', decimals: 2 },
  EUR: { symbol: '€', short: '€', decimals: 2 },
  ARS: { symbol: 'ARS $', short: '$', decimals: 2 },
  BRL: { symbol: 'R$', short: 'R$', decimals: 2 },
  JPY: { symbol: '¥', short: '¥', decimals: 0 },
  CNY: { symbol: 'CN¥', short: '¥', decimals: 2 },
}

// Los montos de la UI se muestran redondeados (como antes de CVC-41); `decimals` solo aplica a los inputs.
const amountFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

/** Conversión y formato de precios según la moneda elegida en la barra superior. */
export function useMoney() {
  const { currency } = storeToRefs(usePreferencesStore())

  const format = computed(() => FORMATS[currency.value])
  const symbol = computed(() => format.value.symbol)
  const shortSymbol = computed(() => format.value.short)
  /** Paso del input numérico: JPY no usa decimales. */
  const inputStep = computed(() => (format.value.decimals === 0 ? '1' : '0.01'))

  function fromUsd(usd: number): number {
    return usd * USD_RATES[currency.value]
  }

  function toUsd(amount: number): number {
    return amount / USD_RATES[currency.value]
  }

  /** Monto convertido y redondeado para precargar un input. */
  function toInputValue(usd: number): number {
    const factor = 10 ** format.value.decimals
    return Math.round(fromUsd(usd) * factor) / factor
  }

  /** Número sin símbolo, ej. 4850 USD → '4,462' en EUR. */
  function formatAmountIn(usd: number): string {
    return amountFormatter.format(fromUsd(usd))
  }

  /** '$4,850', 'ARS $7,032,500'; con `signed` antepone '+' o '-'. */
  function formatMoney(usd: number, options: { signed?: boolean } = {}): string {
    const sign = options.signed ? (usd < 0 ? '-' : '+') : usd < 0 ? '-' : ''
    return `${sign}${symbol.value}${formatAmountIn(Math.abs(usd))}`
  }

  /** Etiqueta corta de eje para un monto ya convertido a la moneda elegida, ej. 9500 → '$9.5K'. */
  function formatCompactAmount(amount: number): string {
    return `${shortSymbol.value}${compactFormatter.format(amount)}`
  }

  return {
    currency,
    symbol,
    shortSymbol,
    inputStep,
    fromUsd,
    toUsd,
    toInputValue,
    formatAmountIn,
    formatMoney,
    formatCompactAmount,
  }
}
