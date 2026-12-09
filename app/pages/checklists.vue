<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import ChecklistFilters from '@/components/checklists/ChecklistFilters.vue'
import ChecklistProgress from '@/components/checklists/ChecklistProgress.vue'
import ChecklistRow from '@/components/checklists/ChecklistRow.vue'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { checklistSets } from '@/data/checklists'
import { useChecklistStore } from '@/stores/useChecklistStore'
import type { SelectOption } from '@/types'

definePageMeta({ name: 'checklists', titleKey: 'nav.checklists' })

const { t } = useI18n()
usePageSeo({ title: () => t('nav.checklists'), description: () => t('seo.checklistsDescription') })
const checklist = useChecklistStore()
const { selectedSetId, visibleCards } = storeToRefs(checklist)
const route = useRoute()
const router = useRouter()

// `?set=<id>` (ej. desde la ficha de una caja sellada) abre ese set; al cambiar el selector, la URL lo acompaña.
watch(
  () => route.query.set,
  (setId) => {
    if (typeof setId === 'string' && checklistSets.some((set) => set.id === setId)) selectedSetId.value = setId
  },
  { immediate: true },
)
watch(selectedSetId, (setId) => {
  if (route.query.set !== undefined && route.query.set !== setId) router.replace({ query: { ...route.query, set: setId } })
})

// Cada opción muestra el tamaño del set y cuánto llevás completado, para elegir sin tener que abrirlo.
const setOptions = computed<SelectOption<string>[]>(() =>
  checklistSets.map((set) => {
    const { total, percent } = checklist.progressFor(set)
    return {
      value: set.id,
      label: `${set.brand} · ${set.name}`,
      hint: `${total} ${t('checklists.stickers')} · ${percent.toFixed(0)}% ${t('checklists.completed')}`,
    }
  }),
)
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('checklists.overline') }}</p>
          <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('checklists.title') }}</h1>
        </div>
        <div class="flex w-full flex-col gap-1.5 md:w-80">
          <span class="text-xs font-bold uppercase tracking-wider text-ink-muted" aria-hidden="true">{{ t('checklists.set') }}</span>
          <BaseDropdown v-model="selectedSetId" variant="field" align-end :label="t('checklists.set')" :options="setOptions" />
        </div>
      </header>

      <ChecklistProgress />
      <ChecklistFilters />

      <section aria-labelledby="checklist-cards-title">
        <h2 id="checklist-cards-title" class="sr-only">{{ t('checklists.cards') }}</h2>
        <ul v-if="visibleCards.length > 0" class="rounded-2xl border border-line bg-surface">
          <li v-for="card in visibleCards" :key="card.id" class="border-b border-line last:border-b-0">
            <ChecklistRow
              :card="card"
              :owned="checklist.isOwned(card.id)"
              :market-card-id="checklist.marketCardId(card)"
              @toggle="checklist.toggleOwned"
            />
          </li>
        </ul>
        <p v-else class="rounded-lg border border-line bg-surface p-6 text-center text-sm text-ink-muted">
          {{ t('checklists.emptyFilter') }}
        </p>
      </section>
    </div>
  </main>
</template>
