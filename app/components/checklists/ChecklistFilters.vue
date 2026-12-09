<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useI18n } from '@/composables/useI18n'
import { useChecklistStore } from '@/stores/useChecklistStore'
import type { ChecklistFilter, MessageKey } from '@/types'

const { t } = useI18n()
const { filter, filterCounts } = storeToRefs(useChecklistStore())

const filters: { value: ChecklistFilter; labelKey: MessageKey }[] = [
  { value: 'all', labelKey: 'checklists.all' },
  { value: 'owned', labelKey: 'checklists.owned' },
  { value: 'missing', labelKey: 'checklists.missing' },
  { value: 'special', labelKey: 'checklists.special' },
]
</script>

<template>
  <div role="group" :aria-label="t('checklists.filter')" class="flex flex-wrap gap-2">
    <button
      v-for="option in filters"
      :key="option.value"
      type="button"
      :aria-pressed="filter === option.value"
      class="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      :class="filter === option.value ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle'"
      @click="filter = option.value"
    >
      {{ t(option.labelKey) }}
      <span class="tabular-nums opacity-70">{{ filterCounts[option.value] }}</span>
    </button>
  </div>
</template>
