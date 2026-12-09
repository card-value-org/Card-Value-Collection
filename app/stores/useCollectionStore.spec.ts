import { describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { demoCollection } from '@/data/collection'
import { useCollectionStore } from '@/stores/useCollectionStore'

describe('useCollectionStore', () => {
  it('sin datos guardados carga la colección demo', () => {
    const collection = useCollectionStore()
    expect(collection.entries).toHaveLength(demoCollection.length)
  })

  it('agrega, edita y elimina ítems, y lo persiste', () => {
    const collection = useCollectionStore()
    collection.addItem({ cardId: 'maradona-1986-panini-foot-191', purchasePrice: 5000, addedAt: '2026-12-01' })
    const added = collection.items[collection.items.length - 1]
    expect(added?.cardId).toBe('maradona-1986-panini-foot-191')

    collection.updateItem(added!.id, { cardId: 'maradona-1986-panini-foot-191', purchasePrice: 5500, addedAt: '2026-12-01' })
    expect(collection.items.find((item) => item.id === added!.id)?.purchasePrice).toBe(5500)

    setActivePinia(createPinia())
    const reloaded = useCollectionStore()
    expect(reloaded.items.some((item) => item.id === added!.id)).toBe(true)

    reloaded.removeItems([added!.id])
    expect(reloaded.items.some((item) => item.id === added!.id)).toBe(false)
  })

  it('las pestañas filtran gradeadas, raw y sellado', () => {
    const collection = useCollectionStore()
    const { all, graded, raw, sealed } = collection.tabCounts
    expect(graded + raw + sealed).toBe(all)

    collection.tab = 'sealed'
    expect(collection.visibleEntries.every((entry) => entry.isSealed)).toBe(true)
  })

  it('el resumen calcula valor total y ganancia contra el costo', () => {
    const collection = useCollectionStore()
    const totalValue = collection.entries.reduce((sum, entry) => sum + entry.currentValue, 0)
    const totalCost = collection.items.reduce((sum, item) => sum + item.purchasePrice, 0)
    expect(collection.summary.totalValue).toBe(totalValue)
    expect(collection.summary.gain).toBe(totalValue - totalCost)
  })

  it('descarta datos guardados dañados en vez de romperse', () => {
    localStorage.setItem('cvc-collection', '{no es json')
    const collection = useCollectionStore()
    expect(collection.items).toEqual([])
  })
})
