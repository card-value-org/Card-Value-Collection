import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { onClientHydrated, readStorage, writeStorage } from '@/composables/useClientStorage'
import { usePreferenceCookie } from '@/composables/usePreferenceCookie'
import { cards as marketCards } from '@/data/cards'
import { checklistSets, demoOwnedCardIds } from '@/data/checklists'
import type { ChecklistCard, ChecklistFilter, ChecklistSet } from '@/types'

const OWNED_STORAGE_KEY = 'cvc-checklist-owned'
const SET_COOKIE = 'cvc-checklist-set'
const FILTER_COOKIE = 'cvc-checklist-filter'
const FILTERS: readonly ChecklistFilter[] = ['all', 'owned', 'missing', 'special']

// Sin datos guardados se cargan las marcas demo; si lo guardado está dañado, se descarta.
function readOwned(): string[] {
  const stored = readStorage(OWNED_STORAGE_KEY)
  if (stored === null) return [...demoOwnedCardIds]
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function defaultSet(): ChecklistSet {
  const set = checklistSets[0]
  if (!set) throw new Error('Mock checklist sets are empty')
  return set
}

export const useChecklistStore = defineStore('checklist', () => {
  // Las marcas "La tengo" pueden ser muchas y siguen en localStorage: el servidor y el primer pintado usan las demo
  // y las guardadas se aplican al terminar la hidratación. Set y filtro van en cookies para que el servidor ya los pinte.
  const ownedIds = ref<string[]>([...demoOwnedCardIds])
  onClientHydrated(() => (ownedIds.value = readOwned()))
  const selectedSetId = usePreferenceCookie<string>(
    SET_COOKIE,
    checklistSets.map((set) => set.id),
    defaultSet().id,
  )
  const filter = usePreferenceCookie<ChecklistFilter>(FILTER_COOKIE, FILTERS, 'all')

  watch(ownedIds, (value) => writeStorage(OWNED_STORAGE_KEY, JSON.stringify(value)), {
    deep: true,
    flush: 'sync',
  })

  const ownedSet = computed(() => new Set(ownedIds.value))

  const selectedSet = computed<ChecklistSet>(
    () => checklistSets.find((set) => set.id === selectedSetId.value) ?? defaultSet(),
  )

  function isOwned(cardId: string): boolean {
    return ownedSet.value.has(cardId)
  }

  function matchesFilter(card: ChecklistCard, key: ChecklistFilter): boolean {
    if (key === 'owned') return isOwned(card.id)
    if (key === 'missing') return !isOwned(card.id)
    if (key === 'special') return card.rarity !== 'base'
    return true
  }

  const visibleCards = computed(() => selectedSet.value.cards.filter((card) => matchesFilter(card, filter.value)))

  const filterCounts = computed<Record<ChecklistFilter, number>>(() => {
    const count = (key: ChecklistFilter) => selectedSet.value.cards.filter((card) => matchesFilter(card, key)).length
    return { all: count('all'), owned: count('owned'), missing: count('missing'), special: count('special') }
  })

  function progressFor(set: ChecklistSet): { owned: number; total: number; percent: number } {
    const total = set.cards.length
    const owned = set.cards.filter((card) => isOwned(card.id)).length
    return { owned, total, percent: total === 0 ? 0 : (owned / total) * 100 }
  }

  const progress = computed(() => progressFor(selectedSet.value))

  // Ficha de Mercado del cromo (mismo set, número y jugador); undefined si todavía no está en el catálogo.
  function marketCardId(card: ChecklistCard): string | undefined {
    const marketSet = selectedSet.value.marketSet
    if (!marketSet) return undefined
    return marketCards.find((item) => item.set === marketSet && item.number === card.number && item.name === card.player)?.id
  }

  function toggleOwned(cardId: string): void {
    ownedIds.value = isOwned(cardId)
      ? ownedIds.value.filter((id) => id !== cardId)
      : [...ownedIds.value, cardId]
  }

  return {
    selectedSetId,
    filter,
    selectedSet,
    visibleCards,
    filterCounts,
    progress,
    progressFor,
    isOwned,
    toggleOwned,
    marketCardId,
  }
})
