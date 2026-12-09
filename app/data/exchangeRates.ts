// Tasas mock (unidades de cada moneda por 1 USD); se reemplazarán por una API de cotizaciones en la fase Backend.
import type { Currency } from '@/types'

export const CURRENCIES: readonly Currency[] = ['USD', 'EUR', 'ARS', 'BRL', 'JPY', 'CNY']

export const USD_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  ARS: 1450,
  BRL: 5.4,
  JPY: 152,
  CNY: 7.2,
}
