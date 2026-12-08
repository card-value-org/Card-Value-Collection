import { describe, expect, it } from 'vitest'
import { checklistSets } from '@/data/checklists'
import { useChecklistStore } from '@/stores/useChecklistStore'

describe('useChecklistStore', () => {
  it('marca y desmarca cromos, y el progreso acompaña', () => {
    localStorage.setItem('cvc-checklist-owned', '[]')
    const checklist = useChecklistStore()
    const first = checklist.selectedSet.cards[0]!
    expect(checklist.progress.owned).toBe(0)

    checklist.toggleOwned(first.id)
    expect(checklist.isOwned(first.id)).toBe(true)
    expect(checklist.progress.owned).toBe(1)

    checklist.toggleOwned(first.id)
    expect(checklist.isOwned(first.id)).toBe(false)
  })

  it('los filtros Tengo / Me faltan suman el total del set', () => {
    const checklist = useChecklistStore()
    const { all, owned, missing } = checklist.filterCounts
    expect(owned + missing).toBe(all)
  })

  it('progressFor calcula cualquier set, no solo el abierto', () => {
    localStorage.setItem('cvc-checklist-owned', '[]')
    const checklist = useChecklistStore()
    const other = checklistSets[1]!
    expect(checklist.progressFor(other)).toEqual({ owned: 0, total: other.cards.length, percent: 0 })
  })

  it('enlaza un cromo con su ficha de Mercado cuando existe en el catálogo', () => {
    const checklist = useChecklistStore()
    checklist.selectedSetId = 'topps-chrome-ucc-2324'
    const yamal = checklist.selectedSet.cards.find((card) => card.number === '104')!
    expect(checklist.marketCardId(yamal)).toBe('yamal-2023-topps-chrome-uefa-104')
    const salah = checklist.selectedSet.cards.find((card) => card.number === '77')!
    expect(checklist.marketCardId(salah)).toBeUndefined()
  })
})
