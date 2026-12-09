import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { useCardSearch } from '@/composables/useCardSearch'
import { cards } from '@/data/cards'
import type { CardSearchMode } from '@/types'

describe('useCardSearch', () => {
  it('sin texto devuelve todo el catálogo', () => {
    const { results } = useCardSearch(cards)
    expect(results.value).toHaveLength(cards.length)
  })

  it('busca por nombre sin importar mayúsculas', () => {
    const { query, results } = useCardSearch(cards)
    query.value = 'YAMAL'
    expect(results.value.length).toBeGreaterThan(0)
    expect(results.value.every((card) => card.name.includes('Yamal'))).toBe(true)
  })

  it('en modo certificado solo busca en certificado y UPC', () => {
    const mode = ref<CardSearchMode>('cert')
    const { query, results } = useCardSearch(cards, mode)
    query.value = '48291037'
    expect(results.value.map((card) => card.id)).toEqual(['messi-2014-prizm-world-cup-12'])
    query.value = 'Messi'
    expect(results.value).toHaveLength(0)
  })
})
