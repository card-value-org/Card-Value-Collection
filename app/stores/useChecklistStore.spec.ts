import { describe, expect, it } from 'vitest'
import { checklistSets, demoOwnedCardIds } from '@/data/checklists'
import { useChecklistStore } from '@/stores/useChecklistStore'
import { finishTestHydration, testHydration } from '@/test/nuxtApp'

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

  it('guarda el set y el filtro elegidos en cookies (no en localStorage) para que el servidor los pinte', () => {
    const checklist = useChecklistStore()
    checklist.selectedSetId = 'topps-chrome-ucc-2324'
    checklist.filter = 'missing'
    expect(document.cookie).toContain('cvc-checklist-set=topps-chrome-ucc-2324')
    expect(document.cookie).toContain('cvc-checklist-filter=missing')
    expect(localStorage.getItem('cvc-checklist-set')).toBeNull()
  })

  it('lee el set y el filtro de las cookies y descarta valores que ya no existen', () => {
    document.cookie = 'cvc-checklist-set=topps-chrome-ucc-2324; path=/'
    document.cookie = 'cvc-checklist-filter=cualquiera; path=/'
    const checklist = useChecklistStore()
    expect(checklist.selectedSetId).toBe('topps-chrome-ucc-2324')
    expect(checklist.filter).toBe('all')
  })

  it('con SSR aplica las marcas guardadas recién al terminar la hidratación', () => {
    localStorage.setItem('cvc-checklist-owned', '[]')
    testHydration.isHydrating = true
    const checklist = useChecklistStore()
    const demoId = demoOwnedCardIds.find((id) => checklist.selectedSet.cards.some((card) => card.id === id))!
    expect(checklist.isOwned(demoId)).toBe(true)

    finishTestHydration()
    expect(checklist.isOwned(demoId)).toBe(false)
  })
})
