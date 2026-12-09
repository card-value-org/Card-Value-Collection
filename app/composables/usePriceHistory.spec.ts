import { describe, expect, it } from 'vitest'
import { buildPriceHistory, changeOverDays, formatAxisDate, formatDate } from '@/composables/usePriceHistory'
import { cards } from '@/data/cards'
import type { ChartRange, TradingCard } from '@/types'

const card = cards[0] as TradingCard

describe('usePriceHistory', () => {
  it.each<[ChartRange, number]>([
    ['1m', 30],
    ['6m', 26],
    ['1y', 12],
    ['max', 36],
  ])('el rango %s tiene %i puntos', (range, count) => {
    expect(buildPriceHistory(card, range)).toHaveLength(count)
  })

  it('termina en la última venta real y es determinístico', () => {
    const first = buildPriceHistory(card, '6m')
    expect(first[first.length - 1]?.price).toBe(card.lastSold)
    expect(buildPriceHistory(card, '6m')).toEqual(first)
  })

  it('las fechas están en orden y todos los precios son positivos', () => {
    const points = buildPriceHistory(card, '1y')
    const dates = points.map((point) => point.date)
    expect([...dates].sort()).toEqual(dates)
    expect(points.every((point) => point.price > 0)).toBe(true)
  })

  it('changeOverDays devuelve un % finito', () => {
    expect(Number.isFinite(changeOverDays(card, 7))).toBe(true)
  })

  it('formatea fechas en UTC según el idioma', () => {
    expect(formatDate('2026-11-04', 'en')).toBe('Nov 04, 2026')
    expect(formatAxisDate('2026-11-04', 'en', false)).toBe('Nov 4')
    expect(formatAxisDate('2026-11-04', 'en', true)).toBe('Nov 26')
  })
})
