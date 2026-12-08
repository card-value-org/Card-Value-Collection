<script setup lang="ts">
import { computed, useId } from 'vue'
import type { CompareSlot } from '@/composables/useCompareSelection'

// Barras horizontales de una métrica (ej. último precio): la más alta ocupa todo el ancho y el resto en proporción.
const props = defineProps<{
  items: CompareSlot[]
  title: string
  value: (item: CompareSlot) => number
  format: (value: number) => string
}>()

const FILLS = ['bg-series-1', 'bg-series-2', 'bg-series-3']
const titleId = useId()

const rows = computed(() => {
  const values = props.items.map((item) => props.value(item))
  const max = Math.max(...values, 0) || 1
  return props.items.map((item, index) => ({
    slot: item.slot,
    name: item.card.number ? `${item.card.name} #${item.card.number}` : item.card.name,
    label: props.format(values[index] ?? 0),
    width: ((values[index] ?? 0) / max) * 100,
  }))
})
</script>

<template>
  <section :aria-labelledby="titleId" class="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
    <h2 :id="titleId" class="font-display text-lg font-bold text-ink-heading">{{ title }}</h2>
    <dl class="flex flex-col gap-4">
      <div v-for="row in rows" :key="row.slot" class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-3 text-sm">
          <dt class="min-w-0 truncate text-ink">{{ row.name }}</dt>
          <dd class="shrink-0 font-bold tabular-nums text-ink-heading">{{ row.label }}</dd>
        </div>
        <div class="h-3 w-full overflow-hidden rounded-full bg-subtle" aria-hidden="true">
          <div class="h-full rounded-full transition-[width] duration-300" :class="FILLS[row.slot]" :style="{ width: `${row.width}%` }" />
        </div>
      </div>
    </dl>
  </section>
</template>
