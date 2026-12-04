import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { cards } from '@/data/cards'
import { demoCollection } from '@/data/collection'
import type { CollectionEntry, CollectionItem, CollectionTab, TradingCard } from '@/types'

const ITEMS_STORAGE_KEY = 'cvc-collection'
const TAB_STORAGE_KEY = 'cvc-collection-tab'
const TABS: readonly CollectionTab[] = ['all', 'graded', 'raw', 'sealed']

function isCollectionItem(value: unknown): value is CollectionItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.cardId === 'string' &&
    typeof item.purchasePrice === 'number' &&
    typeof item.addedAt === 'string'
  )
}

// Sin datos guardados se carga la demo; si lo guardado está dañado, se descarta en vez de romper la vista.
function readItems(): CollectionItem[] {
  const stored = localStorage.getItem(ITEMS_STORAGE_KEY)
  if (stored === null) return demoCollection.map((item) => ({ ...item }))
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter(isCollectionItem) : []
  } catch {
    return []
  }
}

function readTab(): CollectionTab {
  const stored = localStorage.getItem(TAB_STORAGE_KEY)
  return TABS.find((tab) => tab === stored) ?? 'all'
}

function matchesTab(card: TradingCard, tab: CollectionTab): boolean {
  if (tab === 'sealed') return card.isSealed
  if (tab === 'graded') return !card.isSealed && card.grade.grader !== 'Raw'
  if (tab === 'raw') return !card.isSealed && card.grade.grader === 'Raw'
  return true
}

function percentChange(from: number, to: number): number {
  return from === 0 ? 0 : ((to - from) / from) * 100
}

export const useCollectionStore = defineStore('collection', () => {
  const items = ref<CollectionItem[]>(readItems())
  const tab = ref<CollectionTab>(readTab())

  watch(items, (value) => localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(value)), {
    deep: true,
    flush: 'sync',
  })
  watch(tab, (value) => localStorage.setItem(TAB_STORAGE_KEY, value), { flush: 'sync' })

  // Ítems cuya carta ya no existe en el catálogo se ignoran.
  const entries = computed<CollectionEntry[]>(() =>
    items.value.flatMap((item) => {
      const card = cards.find((candidate) => candidate.id === item.cardId)
      return card ? [{ item, card }] : []
    }),
  )

  const visibleEntries = computed(() => entries.value.filter(({ card }) => matchesTab(card, tab.value)))

  const tabCounts = computed<Record<CollectionTab, number>>(() => {
    const count = (key: CollectionTab) => entries.value.filter(({ card }) => matchesTab(card, key)).length
    return { all: count('all'), graded: count('graded'), raw: count('raw'), sealed: count('sealed') }
  })

  const summary = computed(() => {
    const totalValue = entries.value.reduce((sum, { card }) => sum + card.lastSold, 0)
    const totalCost = entries.value.reduce((sum, { item }) => sum + item.purchasePrice, 0)
    const valueMonthAgo = entries.value.reduce(
      (sum, { card }) => sum + card.lastSold / (1 + card.monthlyChange / 100),
      0,
    )
    const sealedSets = [
      ...new Set(entries.value.filter(({ card }) => card.isSealed).map(({ card }) => card.set)),
    ]
    return {
      totalValue,
      gain: totalValue - totalCost,
      roi: percentChange(totalCost, totalValue),
      monthGain: totalValue - valueMonthAgo,
      monthChange: percentChange(valueMonthAgo, totalValue),
      sealedSets,
    }
  })

  function addItem(cardId: string, purchasePrice: number): void {
    items.value.push({
      id: crypto.randomUUID(),
      cardId,
      purchasePrice,
      addedAt: new Date().toISOString().slice(0, 10),
    })
  }

  function removeItem(id: string): void {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return { items, tab, entries, visibleEntries, tabCounts, summary, addItem, removeItem }
})
