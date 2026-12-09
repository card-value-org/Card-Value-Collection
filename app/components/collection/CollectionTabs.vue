<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useI18n } from '@/composables/useI18n'
import { useCollectionStore } from '@/stores/useCollectionStore'
import type { CollectionTab, MessageKey } from '@/types'

const { t } = useI18n()
const { tab, tabCounts } = storeToRefs(useCollectionStore())

const tabs: { value: CollectionTab; labelKey: MessageKey }[] = [
  { value: 'all', labelKey: 'collection.all' },
  { value: 'graded', labelKey: 'collection.graded' },
  { value: 'raw', labelKey: 'collection.raw' },
  { value: 'sealed', labelKey: 'collection.sealed' },
]
</script>

<template>
  <div role="group" :aria-label="t('collection.filter')" class="flex flex-wrap gap-2">
    <button
      v-for="option in tabs"
      :key="option.value"
      type="button"
      :aria-pressed="tab === option.value"
      class="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      :class="tab === option.value ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle'"
      @click="tab = option.value"
    >
      {{ t(option.labelKey) }}
      <span class="tabular-nums opacity-70">{{ tabCounts[option.value] }}</span>
    </button>
  </div>
</template>
