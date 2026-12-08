<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import ChecklistFilters from '@/components/checklists/ChecklistFilters.vue'
import ChecklistProgress from '@/components/checklists/ChecklistProgress.vue'
import ChecklistRow from '@/components/checklists/ChecklistRow.vue'
import { useI18n } from '@/composables/useI18n'
import { checklistSets } from '@/data/checklists'
import { useChecklistStore } from '@/stores/useChecklistStore'
import type { SelectOption } from '@/types'

const { t } = useI18n()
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

const setOptions = computed<SelectOption<string>[]>(() =>
  checklistSets.map((set) => ({ value: set.id, label: `${set.brand} · ${set.name}` })),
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
        <BaseDropdown v-model="selectedSetId" align-end :label="t('checklists.set')" :options="setOptions" class="md:max-w-md" />
      </header>

      <ChecklistProgress />
      <ChecklistFilters />

      <section aria-labelledby="checklist-cards-title">
        <h2 id="checklist-cards-title" class="sr-only">{{ t('checklists.cards') }}</h2>
        <ul v-if="visibleCards.length > 0" class="rounded-lg border border-line bg-surface">
          <li v-for="card in visibleCards" :key="card.id" class="border-b border-line last:border-b-0">
            <ChecklistRow :card="card" :owned="checklist.isOwned(card.id)" @toggle="checklist.toggleOwned" />
          </li>
        </ul>
        <p v-else class="rounded-lg border border-line bg-surface p-6 text-center text-sm text-ink-muted">
          {{ t('checklists.emptyFilter') }}
        </p>
      </section>
    </div>
  </main>
</template>
