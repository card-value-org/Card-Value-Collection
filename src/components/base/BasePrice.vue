<script setup lang="ts">
import { useMoney } from '@/composables/useMoney'
import type { PriceSize } from '@/types'

// Precio con formato "$ 4,850 USD" en la moneda elegida; recibe USD y hereda el color del contenedor.
withDefaults(defineProps<{ value: number; size?: PriceSize }>(), { size: 'md' })
const { currency, shortSymbol, formatAmountIn } = useMoney()
</script>

<template>
  <span class="inline-flex items-baseline gap-1 tabular-nums">
    <span :class="size === 'lg' ? 'text-lg' : 'text-xs'">{{ shortSymbol }}</span>
    <span class="font-bold" :class="size === 'lg' ? 'text-2xl' : 'text-base'">{{ formatAmountIn(value) }}</span>
    <span class="opacity-70" :class="size === 'lg' ? 'text-sm' : 'text-[10px]'">{{ currency }}</span>
  </span>
</template>
