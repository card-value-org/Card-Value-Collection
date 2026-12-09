import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { cards } from '@/data/cards'
import type { MarketFilters, MarketSort, PriceRange, TradingCard } from '@/types'

// Filtros y orden de Mercado: viven en el store para conservarse al navegar entre vistas.
const PRICE_RANGES: Record<PriceRange, [min: number, max: number]> = {
  'under-500': [0, 500],
  '500-2000': [500, 2000],
  '2000-5000': [2000, 5000],
  'over-5000': [5000, Infinity],
}

const SORTERS: Record<MarketSort, (a: TradingCard, b: TradingCard) => number> = {
  'price-desc': (a, b) => b.lastSold - a.lastSold,
  'price-asc': (a, b) => a.lastSold - b.lastSold,
  'change-desc': (a, b) => b.monthlyChange - a.monthlyChange,
  'liquidity-desc': (a, b) => b.liquidity.salesPerMonth - a.liquidity.salesPerMonth,
}

const DEFAULT_FILTERS: MarketFilters = { competition: 'all', grader: 'all', format: 'all', range: 'all' }

function matches(card: TradingCard, filters: MarketFilters): boolean {
  if (filters.competition !== 'all' && card.competition !== filters.competition) return false
  if (filters.grader !== 'all' && card.grade.grader !== filters.grader) return false
  if (filters.format !== 'all' && card.isSealed !== (filters.format === 'sealed')) return false
  if (filters.range !== 'all') {
    const [min, max] = PRICE_RANGES[filters.range]
    if (card.lastSold < min || card.lastSold >= max) return false
  }
  return true
}

export const useMarketStore = defineStore('market', () => {
  const filters = ref<MarketFilters>({ ...DEFAULT_FILTERS })
  const sort = ref<MarketSort>('price-desc')

  const results = computed(() =>
    cards.filter((card) => matches(card, filters.value)).sort(SORTERS[sort.value]),
  )

  function resetFilters() {
    filters.value = { ...DEFAULT_FILTERS }
  }

  return { filters, sort, results, resetFilters }
})
