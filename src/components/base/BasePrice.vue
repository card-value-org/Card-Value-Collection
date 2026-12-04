<script setup lang="ts">
import { formatAmount } from '@/composables/useFormatters'
import type { PriceSize } from '@/types'

// Precio en USD con formato "$ 4,850 USD"; hereda el color del contenedor.
withDefaults(defineProps<{ value: number; size?: PriceSize }>(), { size: 'md' })
</script>

<template>
  <span class="inline-flex items-baseline gap-1 tabular-nums">
    <span :class="size === 'lg' ? 'text-lg' : 'text-xs'">$</span>
    <span class="font-bold" :class="size === 'lg' ? 'text-2xl' : 'text-base'">{{ formatAmount(value) }}</span>
    <span class="opacity-70" :class="size === 'lg' ? 'text-sm' : 'text-[10px]'">USD</span>
  </span>
</template>
