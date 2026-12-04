<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { X } from 'lucide-vue-next'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import SearchResultItem from '@/components/search/SearchResultItem.vue'
import { useCardSearch } from '@/composables/useCardSearch'
import { useI18n } from '@/composables/useI18n'
import { cards } from '@/data/cards'
import { useSearchStore } from '@/stores/useSearchStore'
import type { CardSearchMode, MessageKey } from '@/types'

// <dialog> nativo: atrapa el foco, cierra con Esc y devuelve el foco al elemento que lo abrió.
const search = useSearchStore()
const { isOpen, initialQuery } = storeToRefs(search)
const { t } = useI18n()

const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const mode = ref<CardSearchMode>('text')
const { query, results } = useCardSearch(cards, mode)

const modes: { id: CardSearchMode; labelKey: MessageKey }[] = [
  { id: 'text', labelKey: 'search.text' },
  { id: 'cert', labelKey: 'search.cert' },
]

const hasQuery = computed(() => query.value.trim() !== '')

watch(isOpen, (open) => {
  if (open) {
    mode.value = 'text'
    query.value = initialQuery.value
    dialog.value?.showModal()
  } else if (dialog.value?.open) dialog.value.close()
})

function onClose() {
  search.close()
  query.value = ''
}

function selectMode(id: CardSearchMode) {
  mode.value = id
  input.value?.focus()
}

// Cierra solo si el click empieza y termina en el fondo (evita cerrar al arrastrar una selección de texto).
let pressedOnBackdrop = false

function onDialogMousedown(event: MouseEvent) {
  pressedOnBackdrop = event.target === dialog.value
}

function onDialogClick(event: MouseEvent) {
  if (pressedOnBackdrop && event.target === dialog.value) search.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="search-title"
    class="m-auto w-[calc(100%-2rem)] max-w-3xl rounded-sm border border-brand bg-canvas p-0 text-ink backdrop:bg-overlay/60"
    @close="onClose"
    @mousedown="onDialogMousedown"
    @click="onDialogClick"
  >
    <div class="flex max-h-[85vh] flex-col gap-5 p-5 md:p-7">
      <header class="flex items-start justify-between gap-4">
        <h2
          id="search-title"
          class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text dark:text-brand"
        >
          {{ t('search.title') }}
        </h2>
        <button
          type="button"
          class="text-ink-muted transition-colors hover:text-ink-heading"
          :aria-label="t('search.close')"
          @click="search.close()"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div role="group" :aria-label="t('search.modes')" class="flex flex-wrap gap-2">
        <button
          type="button"
          disabled
          class="cursor-not-allowed rounded-sm border border-line bg-surface px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          {{ t('search.photo') }}
          <span class="normal-case tracking-normal">· {{ t('search.comingSoon') }}</span>
        </button>
        <button
          v-for="item in modes"
          :key="item.id"
          type="button"
          :aria-pressed="mode === item.id"
          class="rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
          :class="
            mode === item.id
              ? 'border-brand bg-brand text-canvas'
              : 'border-line bg-surface text-ink-heading hover:bg-subtle'
          "
          @click="selectMode(item.id)"
        >
          {{ t(item.labelKey) }}
        </button>
      </div>

      <label class="block">
        <span class="sr-only">{{ mode === 'cert' ? t('search.certLabel') : t('search.textLabel') }}</span>
        <input
          ref="input"
          v-model="query"
          type="text"
          enterkeyhint="search"
          autocomplete="off"
          autofocus
          :placeholder="mode === 'cert' ? t('search.certPlaceholder') : t('search.textPlaceholder')"
          class="w-full rounded-sm border-2 border-brand bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/30"
        />
      </label>

      <div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        <p v-if="!hasQuery" class="py-6 text-center text-sm text-ink-muted">{{ t('search.hint') }}</p>
        <BaseEmptyState v-else-if="results.length === 0" :message="t('empty.noResults')" />
        <section v-else aria-labelledby="search-results-title">
          <h3 id="search-results-title" class="text-xs font-bold uppercase tracking-[0.2em] text-positive">
            {{ t('search.results') }} ({{ results.length }})
          </h3>
          <ul class="mt-3 flex flex-col gap-2">
            <li v-for="card in results" :key="card.id">
              <SearchResultItem :card="card" @select="search.close()" />
            </li>
          </ul>
        </section>
      </div>
    </div>
  </dialog>
</template>
