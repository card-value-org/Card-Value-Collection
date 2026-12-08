import type { ChartRange, PricePoint, TradingCard } from '@/types'

// Historial mock hasta tener API: se genera a partir de la carta para que siempre
// dibuje la misma curva y termine en su última venta real.

const RANGE_STEPS: Record<ChartRange, { points: number; unit: 'day' | 'week' | 'month' }> = {
  '1m': { points: 30, unit: 'day' },
  '6m': { points: 26, unit: 'week' },
  '1y': { points: 12, unit: 'month' },
  max: { points: 36, unit: 'month' },
}

const DAY_MS = 86_400_000
const NOISE = 0.04
/** Pasados los 30 días la tendencia se suaviza para no generar precios irreales. */
const LONG_TERM_DAMPING = 10
const MIN_PRICE_RATIO = 0.05

function hashString(text: string): number {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

/** Generador pseudoaleatorio con semilla: mismos valores en cada render. */
function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function latestSaleDate(card: TradingCard): Date {
  const dates = card.recentSales.map((sale) => sale.date).sort()
  const latest = dates[dates.length - 1]
  return latest ? new Date(`${latest}T00:00:00Z`) : new Date()
}

function stepBack(anchor: Date, unit: 'day' | 'week' | 'month', steps: number): Date {
  const date = new Date(anchor)
  if (unit === 'month') date.setUTCMonth(date.getUTCMonth() - steps)
  else date.setTime(anchor.getTime() - steps * (unit === 'week' ? 7 : 1) * DAY_MS)
  return date
}

function trendPrice(card: TradingCard, daysBack: number): number {
  const change = card.monthlyChange / 100
  const priceMonthAgo = card.lastSold / (1 + change)
  const price =
    daysBack <= 30
      ? card.lastSold / (1 + (change * daysBack) / 30)
      : priceMonthAgo / (1 + change / LONG_TERM_DAMPING) ** ((daysBack - 30) / 30)
  return Math.max(price, card.lastSold * MIN_PRICE_RATIO)
}

export function buildPriceHistory(card: TradingCard, range: ChartRange): PricePoint[] {
  const { points, unit } = RANGE_STEPS[range]
  const anchor = latestSaleDate(card)
  const random = seededRandom(hashString(`${card.id}:${range}`))

  return Array.from({ length: points }, (_, index) => {
    const stepsBack = points - 1 - index
    const date = stepBack(anchor, unit, stepsBack)
    const daysBack = Math.round((anchor.getTime() - date.getTime()) / DAY_MS)
    const noise = stepsBack === 0 ? 1 : 1 + (random() * 2 - 1) * NOISE
    return {
      date: date.toISOString().slice(0, 10),
      price: Math.round(trendPrice(card, daysBack) * noise),
    }
  })
}

export function formatDate(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

/** Fecha corta para el eje X: '15 oct' en rangos de días/semanas, 'oct 26' en rangos de meses. */
export function formatAxisDate(isoDate: string, locale: string, monthly: boolean): string {
  return new Intl.DateTimeFormat(locale, {
    ...(monthly ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }),
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`))
}

/** Variación % de los últimos `days` días (máx. 29) sobre el historial diario de 1 mes. */
export function changeOverDays(card: TradingCard, days: number): number {
  const points = buildPriceHistory(card, '1m')
  const last = points[points.length - 1]?.price ?? 0
  const start = points[Math.max(points.length - 1 - days, 0)]?.price ?? 0
  return start === 0 ? 0 : ((last - start) / start) * 100
}
