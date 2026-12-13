import { defineStore, skipHydrate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '@/composables/useClientStorage'
import { cards } from '@/data/cards'
import { demoCollection } from '@/data/collection'
import type {
  CollectionEntry,
  CollectionItem,
  CollectionItemDraft,
  CollectionTab,
  ManualItemDetails,
} from '@/types'

const ITEMS_STORAGE_KEY = 'cvc-collection'
const TAB_STORAGE_KEY = 'cvc-collection-tab'
const TABS: readonly CollectionTab[] = ['all', 'graded', 'raw', 'sealed']
const PLACEHOLDER_IMAGE = '/cards/placeholder-card.svg'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isManualDetails(value: unknown): value is ManualItemDetails {
  if (!isRecord(value) || !isRecord(value.grade)) return false
  return (
    typeof value.name === 'string' &&
    typeof value.set === 'string' &&
    typeof value.number === 'string' &&
    (value.format === 'card' || value.format === 'sealed') &&
    ['PSA', 'BGS', 'Raw'].includes(String(value.grade.grader)) &&
    (value.currentValue === undefined || typeof value.currentValue === 'number')
  )
}

// Acepta ítems guardados por versiones anteriores (solo `cardId`) y los nuevos manuales.
function isCollectionItem(value: unknown): value is CollectionItem {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.purchasePrice === 'number' &&
    typeof value.addedAt === 'string' &&
    (value.lotId === undefined || typeof value.lotId === 'string') &&
    (typeof value.cardId === 'string' || isManualDetails(value.manual))
  )
}

// Sin datos guardados se carga la demo; si lo guardado está dañado, se descarta en vez de romper la vista.
function readItems(): CollectionItem[] {
  const stored = readStorage(ITEMS_STORAGE_KEY)
  if (stored === null) return demoCollection.map((item) => ({ ...item }))
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter(isCollectionItem) : []
  } catch {
    return []
  }
}

function readTab(): CollectionTab {
  const stored = readStorage(TAB_STORAGE_KEY)
  return TABS.find((tab) => tab === stored) ?? 'all'
}

// Ítems del catálogo cuya carta ya no existe se ignoran.
function toEntry(item: CollectionItem): CollectionEntry | null {
  if (item.manual) {
    const { name, set, number, format, grade, currentValue } = item.manual
    return {
      item,
      name,
      number,
      set,
      variant: '',
      grade,
      isSealed: format === 'sealed',
      image: PLACEHOLDER_IMAGE,
      currentValue: currentValue ?? item.purchasePrice,
      monthlyChange: 0,
    }
  }
  const card = cards.find((candidate) => candidate.id === item.cardId)
  if (!card) return null
  return {
    item,
    name: card.name,
    number: card.number,
    set: card.set,
    variant: card.variant,
    grade: card.grade,
    isSealed: card.isSealed,
    image: card.image,
    currentValue: card.lastSold,
    monthlyChange: card.monthlyChange,
    cardId: card.id,
  }
}

function matchesTab(entry: CollectionEntry, tab: CollectionTab): boolean {
  if (tab === 'sealed') return entry.isSealed
  if (tab === 'graded') return !entry.isSealed && entry.grade.grader !== 'Raw'
  if (tab === 'raw') return !entry.isSealed && entry.grade.grader === 'Raw'
  return true
}

function percentChange(from: number, to: number): number {
  return from === 0 ? 0 : ((to - from) / from) * 100
}

export const useCollectionStore = defineStore('collection', () => {
  const items = ref<CollectionItem[]>(readItems())
  const tab = ref<CollectionTab>(readTab())

  watch(items, (value) => writeStorage(ITEMS_STORAGE_KEY, JSON.stringify(value)), {
    deep: true,
    flush: 'sync',
  })
  watch(tab, (value) => writeStorage(TAB_STORAGE_KEY, value), { flush: 'sync' })

  const entries = computed<CollectionEntry[]>(() =>
    items.value.flatMap((item) => {
      const entry = toEntry(item)
      return entry ? [entry] : []
    }),
  )

  const visibleEntries = computed(() => entries.value.filter((entry) => matchesTab(entry, tab.value)))

  const tabCounts = computed<Record<CollectionTab, number>>(() => {
    const count = (key: CollectionTab) => entries.value.filter((entry) => matchesTab(entry, key)).length
    return { all: count('all'), graded: count('graded'), raw: count('raw'), sealed: count('sealed') }
  })

  const summary = computed(() => {
    const totalValue = entries.value.reduce((sum, entry) => sum + entry.currentValue, 0)
    const totalCost = entries.value.reduce((sum, { item }) => sum + item.purchasePrice, 0)
    const valueMonthAgo = entries.value.reduce(
      (sum, entry) => sum + entry.currentValue / (1 + entry.monthlyChange / 100),
      0,
    )
    const sealedSets = [...new Set(entries.value.filter((entry) => entry.isSealed).map((entry) => entry.set))]
    return {
      totalValue,
      gain: totalValue - totalCost,
      roi: percentChange(totalCost, totalValue),
      monthGain: totalValue - valueMonthAgo,
      monthChange: percentChange(valueMonthAgo, totalValue),
      sealedSets,
    }
  })

  function addItem(draft: CollectionItemDraft): void {
    addItems([draft])
  }

  function addItems(drafts: CollectionItemDraft[]): void {
    items.value.push(...drafts.map((draft) => ({ id: crypto.randomUUID(), ...draft })))
  }

  function updateItem(id: string, draft: CollectionItemDraft): void {
    items.value = items.value.map((item) => (item.id === id ? { id, ...draft } : item))
  }

  /** Aplica cambios parciales por ítem (edición masiva o reparto de un lote). */
  function patchItems(changes: Record<string, Partial<CollectionItemDraft>>): void {
    items.value = items.value.map((item) => (changes[item.id] ? { ...item, ...changes[item.id] } : item))
  }

  function removeItem(id: string): void {
    removeItems([id])
  }

  function removeItems(ids: string[]): void {
    const doomed = new Set(ids)
    items.value = items.value.filter((item) => !doomed.has(item.id))
  }

  return {
    items: skipHydrate(items),
    tab: skipHydrate(tab),
    entries,
    visibleEntries,
    tabCounts,
    summary,
    addItem,
    addItems,
    updateItem,
    patchItems,
    removeItem,
    removeItems,
  }
})
