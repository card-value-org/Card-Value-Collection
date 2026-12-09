<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { storeToRefs } from 'pinia'
import { Plus, Search } from 'lucide-vue-next'
import CompareCardColumn from '@/components/compare/CompareCardColumn.vue'
import { useCardSearch } from '@/composables/useCardSearch'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { cards } from '@/data/cards'
import { useCollectionStore } from '@/stores/useCollectionStore'
import type { MessageKey } from '@/types'

// Panel izquierdo del Comparador: filtro por origen, buscador para sumar cartas y los 3 lugares lado a lado.
type SourceFilter = 'all' | 'collection' | 'market'

const props = defineProps<{ slotIds: string[] }>()
const emit = defineEmits<{ change: [slot: number, id: string] }>()
const { t } = useI18n()
const { formatMoney } = useMoney()
const { entries } = storeToRefs(useCollectionStore())

const MAX_RESULTS = 6
const filters: { value: SourceFilter; labelKey: MessageKey }[] = [
  { value: 'all', labelKey: 'compare.filterAll' },
  { value: 'collection', labelKey: 'compare.filterCollection' },
  { value: 'market', labelKey: 'compare.filterMarket' },
]

const filter = ref<SourceFilter>('all')
const searchFocused = ref(false)
const inputId = useId()
const input = ref<HTMLInputElement | null>(null)

const ownedIds = computed(() => new Set(entries.value.flatMap((entry) => (entry.cardId ? [entry.cardId] : []))))

// "Guía de Mercado" = cartas del catálogo que todavía no están en Mi Colección.
const source = computed(() =>
  cards.filter((card) => {
    if (props.slotIds.includes(card.id)) return false
    if (filter.value === 'collection') return ownedIds.value.has(card.id)
    if (filter.value === 'market') return !ownedIds.value.has(card.id)
    return true
  }),
)
const { query, results } = useCardSearch(source)

const slotCards = computed(() => props.slotIds.map((id) => cards.find((card) => card.id === id) ?? null))
const freeSlot = computed(() => props.slotIds.findIndex((id) => id === ''))
const isFull = computed(() => freeSlot.value === -1)
const showResults = computed(() => searchFocused.value && !isFull.value)
const visibleResults = computed(() => results.value.slice(0, MAX_RESULTS))

function add(cardId: string): void {
  if (isFull.value) return
  emit('change', freeSlot.value, cardId)
  query.value = ''
}

function cardLabel(card: (typeof cards)[number]): string {
  return card.isSealed ? `${card.name} · ${card.set}` : `${card.name} #${card.number} · ${formatGrade(card.grade)}`
}

function onBlur(event: FocusEvent): void {
  const next = event.relatedTarget as Node | null
  if (!next || !(event.currentTarget as HTMLElement).contains(next)) searchFocused.value = false
}
</script>

<template>
  <section aria-labelledby="compare-picker-title" class="flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-4 md:p-5">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h2 id="compare-picker-title" class="font-display text-lg font-bold text-ink-heading">{{ t('compare.piecesTitle') }}</h2>
      <div role="group" :aria-label="t('compare.piecesTitle')" class="flex flex-wrap gap-1.5">
        <button
          v-for="option in filters"
          :key="option.value"
          type="button"
          :aria-pressed="filter === option.value"
          class="rounded-full border px-3 py-1 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="filter === option.value ? 'border-brand bg-brand text-canvas' : 'border-line text-ink-heading hover:bg-subtle'"
          @click="filter = option.value"
        >
          {{ t(option.labelKey) }}
        </button>
      </div>
    </header>

    <div class="relative" @focusin="searchFocused = true" @focusout="onBlur">
      <label :for="inputId" class="sr-only">{{ t('compare.searchPlaceholder') }}</label>
      <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      <input
        :id="inputId"
        ref="input"
        v-model="query"
        type="search"
        autocomplete="off"
        :disabled="isFull"
        :placeholder="isFull ? t('compare.full') : t('compare.searchPlaceholder')"
        class="w-full rounded-lg border border-line bg-canvas py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:border-brand focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70"
        @keydown.esc="input?.blur()"
      />
      <ul
        v-if="showResults"
        class="absolute inset-x-0 z-40 mt-1 max-h-72 overflow-y-auto rounded-xl border border-line bg-canvas p-1 shadow-xl"
      >
        <li v-for="card in visibleResults" :key="card.id">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none"
            @click="add(card.id)"
          >
            <img :src="card.image" alt="" class="h-10 w-8 shrink-0 rounded object-cover" loading="lazy" />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-ink-heading">{{ cardLabel(card) }}</span>
              <span class="block truncate text-xs text-ink-muted">{{ card.set }}</span>
            </span>
            <span class="shrink-0 text-xs font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</span>
          </button>
        </li>
        <li v-if="visibleResults.length === 0" class="px-3 py-2 text-sm text-ink-muted">{{ t('compare.noResults') }}</li>
      </ul>
    </div>

    <ul :aria-label="t('compare.pickCards')" class="grid grid-cols-3 gap-2 md:gap-3">
      <li v-for="(card, slot) in slotCards" :key="slot" class="min-w-0">
        <CompareCardColumn v-if="card" :card="card" :slot="slot" :owned="ownedIds.has(card.id)" @remove="emit('change', $event, '')" />
        <button
          v-else
          type="button"
          class="flex h-full min-h-48 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line p-2 text-center text-[11px] text-ink-muted transition-colors hover:border-brand hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="input?.focus()"
        >
          <Plus class="h-5 w-5" aria-hidden="true" />
          {{ t('compare.emptySlot') }}
        </button>
      </li>
    </ul>
  </section>
</template>
