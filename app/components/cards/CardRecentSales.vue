<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatGrade } from '@/composables/useFormatters'
import { GRADE_TONES } from '@/composables/useGrades'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { formatDate } from '@/composables/usePriceHistory'
import type { TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t, locale } = useI18n()
const { formatMoney } = useMoney()

const sales = computed(() =>
  [...props.card.recentSales]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((sale) => ({ ...sale, grade: sale.grade ?? props.card.grade })),
)
</script>

<template>
  <section class="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
    <h2 class="font-display text-lg font-bold text-ink-heading">{{ t('cardDetail.recentSales') }}</h2>
    <template v-if="sales.length > 0">
      <ul class="flex flex-col md:hidden">
        <li
          v-for="sale in sales"
          :key="`${sale.date}-${sale.source}-${sale.price}`"
          class="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm last:border-b-0"
        >
          <span class="min-w-0">
            <span class="block truncate text-ink">{{ sale.source }}</span>
            <time :datetime="sale.date" class="block text-xs tabular-nums text-ink-muted">{{ formatDate(sale.date, locale) }}</time>
          </span>
          <span class="flex shrink-0 items-center gap-2">
            <BaseBadge :tone="GRADE_TONES[sale.grade.grader]">{{ formatGrade(sale.grade) }}</BaseBadge>
            <span class="font-bold tabular-nums text-ink-heading">{{ formatMoney(sale.price) }}</span>
          </span>
        </li>
      </ul>
      <div class="hidden md:block">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b-2 border-brand text-left text-xs font-bold uppercase tracking-wider text-ink-heading">
              <th scope="col" class="py-2 pr-4">{{ t('cardDetail.source') }}</th>
              <th scope="col" class="py-2 pr-4">{{ t('cardDetail.date') }}</th>
              <th scope="col" class="py-2 pr-4">{{ t('cardDetail.grade') }}</th>
              <th scope="col" class="py-2 text-right">{{ t('cardDetail.price') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sale in sales" :key="`${sale.date}-${sale.source}-${sale.price}`" class="border-b border-line last:border-b-0">
              <td class="py-2.5 pr-4 text-ink">{{ sale.source }}</td>
              <td class="py-2.5 pr-4 tabular-nums text-ink-muted">
                <time :datetime="sale.date">{{ formatDate(sale.date, locale) }}</time>
              </td>
              <td class="py-2.5 pr-4">
                <BaseBadge :tone="GRADE_TONES[sale.grade.grader]">{{ formatGrade(sale.grade) }}</BaseBadge>
              </td>
              <td class="py-2.5 text-right font-bold tabular-nums text-ink-heading">{{ formatMoney(sale.price) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <p v-else class="text-sm text-ink-muted">{{ t('cardDetail.noSales') }}</p>
  </section>
</template>
