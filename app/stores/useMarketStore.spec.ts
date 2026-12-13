import { describe, expect, it } from 'vitest'
import { cards } from '@/data/cards'
import { useMarketStore } from '@/stores/useMarketStore'

describe('useMarketStore', () => {
  it('sin filtros muestra todo, de mayor a menor valor', () => {
    const market = useMarketStore()
    expect(market.results).toHaveLength(cards.length)
    const prices = market.results.map((card) => card.lastSold)
    expect(prices).toEqual([...prices].sort((a, b) => b - a))
  })

  it('combina filtros de grader y formato', () => {
    const market = useMarketStore()
    market.filters.grader = 'PSA'
    market.filters.format = 'card'
    expect(market.results.length).toBeGreaterThan(0)
    expect(market.results.every((card) => card.grade.grader === 'PSA' && !card.isSealed)).toBe(true)
  })

  it('el rango de precio respeta los límites', () => {
    const market = useMarketStore()
    market.filters.range = 'under-500'
    expect(market.results.every((card) => card.lastSold < 500)).toBe(true)
  })

  it('ordena por mayor suba 30D y resetFilters vuelve a mostrar todo', () => {
    const market = useMarketStore()
    market.sort = 'change-desc'
    const changes = market.results.map((card) => card.monthlyChange)
    expect(changes).toEqual([...changes].sort((a, b) => b - a))

    market.filters.grader = 'BGS'
    market.resetFilters()
    expect(market.results).toHaveLength(cards.length)
  })
})
