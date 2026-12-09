<script setup lang="ts">
import { computed } from 'vue'

// Mini gráfico de barras; decorativo (aria-hidden): el % de variación al lado transmite el dato.
const props = defineProps<{ values: number[]; trend: 'up' | 'down' }>()

const BAR_WIDTH = 4
const GAP = 3
const HEIGHT = 26
const MIN_BAR = 6

const width = computed(() => props.values.length * (BAR_WIDTH + GAP) - GAP)

const bars = computed(() => {
  const min = Math.min(...props.values)
  const span = Math.max(...props.values) - min || 1
  return props.values.map((value, index) => {
    const height = MIN_BAR + ((value - min) / span) * (HEIGHT - MIN_BAR)
    return { x: index * (BAR_WIDTH + GAP), y: HEIGHT - height, height }
  })
})
</script>

<template>
  <svg
    :viewBox="`0 0 ${width} ${HEIGHT}`"
    :width="width"
    :height="HEIGHT"
    class="shrink-0"
    :class="trend === 'up' ? 'text-positive' : 'text-negative'"
    aria-hidden="true"
  >
    <rect
      v-for="(bar, index) in bars"
      :key="index"
      :x="bar.x"
      :y="bar.y"
      :width="BAR_WIDTH"
      :height="bar.height"
      fill="currentColor"
    />
  </svg>
</template>
