<script setup lang="ts">
import { computed } from 'vue'
import { List, LayoutGrid } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import type { MarketLayout } from '@/types'

const model = defineModel<MarketLayout>({ required: true })
const { t } = useI18n()

const options = computed(() => [
  { value: 'list' as const, label: t('market.layoutList'), icon: List },
  { value: 'grid' as const, label: t('market.layoutGrid'), icon: LayoutGrid },
])
</script>

<template>
  <div role="group" :aria-label="t('market.layout')" class="flex gap-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="model === option.value"
      class="inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      :class="
        model === option.value
          ? 'border-brand bg-brand text-canvas'
          : 'border-line bg-canvas text-ink-heading hover:bg-subtle'
      "
      @click="model = option.value"
    >
      <component :is="option.icon" class="h-3.5 w-3.5" aria-hidden="true" />
      {{ option.label }}
    </button>
  </div>
</template>
