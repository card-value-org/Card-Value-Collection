<script setup lang="ts">
import { computed } from 'vue'
import BrandLogo from '@/components/base/BrandLogo.vue'
import { formatGrade } from '@/composables/useFormatters'
import { categories } from '@/data/categories'
import type { TradingCard } from '@/types'

// Slab ilustrado de la carta destacada. Se inclina y brilla al hacer hover sobre el link padre (.group).
const props = defineProps<{ card: TradingCard }>()

const competitionLabel = computed(
  () => categories.find((category) => category.id === props.card.competition)?.label ?? '',
)
</script>

<template>
  <div
    class="border border-showcase-gold bg-showcase-slab p-4 shadow-2xl [transform:perspective(1200px)_rotateY(-6deg)_rotateX(2deg)] group-hover:[transform:perspective(1200px)_rotateY(0deg)_rotateX(0deg)] group-focus-visible:[transform:perspective(1200px)_rotateY(0deg)_rotateX(0deg)] motion-safe:transition-transform motion-safe:duration-500"
  >
    <div class="flex items-center justify-between gap-3 border border-showcase-to bg-showcase-plate px-4 py-2 text-showcase-ink">
      <div class="min-w-0">
        <p class="truncate text-[9px] uppercase tracking-wider opacity-80">{{ card.set }}</p>
        <p class="truncate text-sm font-semibold">{{ card.name }}</p>
      </div>
      <p class="shrink-0 font-bold tracking-wider text-showcase-gold">{{ formatGrade(card.grade) }}</p>
    </div>

    <div
      class="relative mt-3 flex aspect-[3/4] flex-col overflow-hidden border-2 border-showcase-gold bg-gradient-to-br from-showcase-from to-showcase-to p-4 text-showcase-ink"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-br from-transparent via-showcase-slab/15 to-transparent opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity motion-safe:duration-500"
        aria-hidden="true"
      />

      <div class="relative flex items-start justify-between gap-2">
        <span class="block h-4 w-5"><BrandLogo variant="isotipo" tone="dark" decorative /></span>
        <span class="text-[10px] font-semibold uppercase tracking-wider text-showcase-gold">
          {{ card.variant }}<template v-if="card.number"> · #{{ card.number }}</template>
        </span>
      </div>

      <div class="relative flex flex-1 flex-col items-center justify-center text-center">
        <p v-if="card.grade.value !== undefined" class="font-display text-7xl font-bold leading-none">
          {{ card.grade.value }}
        </p>
        <p class="mt-3 text-[10px] uppercase tracking-[0.2em]">{{ competitionLabel }}</p>
      </div>

      <p
        class="relative mx-auto border border-showcase-gold bg-showcase-plate px-4 py-1.5 text-sm font-bold uppercase tracking-[0.15em]"
      >
        {{ card.name }}
      </p>
    </div>
  </div>
</template>
