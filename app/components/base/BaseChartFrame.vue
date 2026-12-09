<script setup lang="ts">
import type { ChartTick } from '@/types'

// Marco común de los gráficos: eje Y (izquierda) con grilla sutil, área de dibujo (slot) y eje X (abajo).
// `yTicks.percent` se mide desde arriba; `xTicks.percent` desde la izquierda.
defineProps<{ yTicks: ChartTick[]; xTicks: ChartTick[] }>()

function xLabelStyle(percent: number): Record<string, string> {
  const shift = percent <= 2 ? '0%' : percent >= 98 ? '-100%' : '-50%'
  return { left: `${percent}%`, transform: `translateX(${shift})` }
}
</script>

<template>
  <div class="grid grid-cols-[3.5rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] text-[10px] tabular-nums text-ink-muted md:text-xs">
    <div class="relative" aria-hidden="true">
      <span
        v-for="tick in yTicks"
        :key="`y-${tick.label}-${tick.percent}`"
        class="absolute right-2 -translate-y-1/2 whitespace-nowrap"
        :style="{ top: `${tick.percent}%` }"
      >
        {{ tick.label }}
      </span>
    </div>

    <div class="relative border-b border-l border-line">
      <span
        v-for="tick in yTicks"
        :key="`grid-${tick.label}-${tick.percent}`"
        class="pointer-events-none absolute inset-x-0 border-t border-dashed border-line/70"
        :style="{ top: `${tick.percent}%` }"
        aria-hidden="true"
      />
      <slot />
    </div>

    <span aria-hidden="true" />
    <div class="relative h-6" aria-hidden="true">
      <span
        v-for="tick in xTicks"
        :key="`x-${tick.label}-${tick.percent}`"
        class="absolute top-1.5 whitespace-nowrap"
        :style="xLabelStyle(tick.percent)"
      >
        {{ tick.label }}
      </span>
    </div>
  </div>
</template>
