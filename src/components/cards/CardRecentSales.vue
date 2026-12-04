<script setup lang="ts">
import { computed } from 'vue'
import { formatAmount, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { formatDate } from '@/composables/usePriceHistory'
import type { TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t, locale } = useI18n()

const sales = computed(() => [...props.card.recentSales].sort((a, b) => b.date.localeCompare(a.date)))
</script>

<template>
  <section class="flex flex-col gap-3 rounded-sm border border-line bg-surface p-5">
    <h2 class="font-display text-lg font-bold text-ink-heading">{{ t('cardDetail.recentSales') }}</h2>
    <ul v-if="sales.length > 0" class="flex flex-col">
      <li
        v-for="sale in sales"
        :key="`${sale.date}-${sale.source}`"
        class="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 text-sm last:border-b-0"
      >
        <span class="text-ink">
          {{ sale.source }} · <time :datetime="sale.date" class="text-ink-muted">{{ formatDate(sale.date, locale) }}</time>
        </span>
        <span class="font-bold tabular-nums text-ink-heading">
          {{ formatGrade(card.grade) }} · ${{ formatAmount(sale.price) }}
        </span>
      </li>
    </ul>
    <p v-else class="text-sm text-ink-muted">{{ t('cardDetail.noSales') }}</p>
  </section>
</template>
