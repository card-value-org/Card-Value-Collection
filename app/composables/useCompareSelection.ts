import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { cards } from '@/data/cards'
import type { TradingCard } from '@/types'

export const COMPARE_SLOTS = 3
/** Selección inicial (Figma 3:8) cuando la URL no trae `ids`. */
const DEFAULT_IDS = ['messi-2014-prizm-world-cup-12', 'yamal-2023-topps-chrome-uefa-104', 'maradona-1986-panini-foot-191']

export interface CompareSlot {
  /** Posición fija 0–2: define el color de la carta en el gráfico. */
  slot: number
  card: TradingCard
}

// La selección vive en la URL (`/comparar?ids=a,b,c`): sobrevive al recargar y se puede compartir.
// Un hueco vacío (`a,,c`) conserva la posición, así cada carta mantiene su color.
export function useCompareSelection() {
  const route = useRoute()
  const router = useRouter()

  const slotIds = computed<string[]>(() => {
    const raw = route.query.ids
    const ids = typeof raw === 'string' ? raw.split(',') : DEFAULT_IDS
    const seen = new Set<string>()
    return Array.from({ length: COMPARE_SLOTS }, (_, index) => {
      const id = ids[index] ?? ''
      const isValid = cards.some((card) => card.id === id) && !seen.has(id)
      if (isValid) seen.add(id)
      return isValid ? id : ''
    })
  })

  const selected = computed<CompareSlot[]>(() =>
    slotIds.value.flatMap((id, slot) => {
      const card = cards.find((candidate) => candidate.id === id)
      return card ? [{ slot, card }] : []
    }),
  )

  function setSlot(slot: number, id: string): void {
    const ids = slotIds.value.map((current, index) => (index === slot ? id : current))
    void router.replace({ query: { ...route.query, ids: ids.join(',') } })
  }

  return { slotIds, selected, setSlot }
}
