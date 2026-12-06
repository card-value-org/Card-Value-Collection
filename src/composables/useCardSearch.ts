import { computed, ref, type Ref } from 'vue'
import type { CardSearchMode, TradingCard } from '@/types'

// 'cert' busca solo certificado / UPC; 'text' busca en todo, certificado incluido.
function searchableText(card: TradingCard, mode: CardSearchMode): string {
  const codes = [card.cert ? `${card.grade.grader} ${card.cert}` : '', card.upc ?? ''].join(' ')
  if (mode === 'cert') return codes
  return [card.name, card.set, card.variant, `#${card.number}`, codes].join(' ')
}

export function useCardSearch(
  source: Ref<TradingCard[]> | TradingCard[],
  mode: Ref<CardSearchMode> = ref<CardSearchMode>('text'),
) {
  const query = ref('')

  const results = computed(() => {
    const list = Array.isArray(source) ? source : source.value
    const term = query.value.trim().toLowerCase()
    if (!term) return list
    return list.filter((card) => searchableText(card, mode.value).toLowerCase().includes(term))
  })

  return { query, results }
}
