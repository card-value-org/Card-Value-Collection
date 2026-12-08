<script setup lang="ts">
import BasePrice from '@/components/base/BasePrice.vue'
import { formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

defineProps<{ cards: TradingCard[] }>()

const { t } = useI18n()
</script>

<template>
  <section aria-labelledby="recent-sales-title">
    <header class="flex items-end justify-between gap-4">
      <h2
        id="recent-sales-title"
        class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text dark:text-brand"
      >
        {{ t('home.recentSales') }}
      </h2>
      <p class="hidden text-[11px] uppercase tracking-widest text-ink-muted md:block" aria-hidden="true">
        {{ t('home.recentSalesColumns') }}
      </p>
    </header>

    <ul class="mt-3 border-x border-t border-line">
      <li v-for="card in cards" :key="card.id" class="border-b border-line">
        <RouterLink
          :to="{ name: 'card-detail', params: { id: card.id } }"
          class="flex items-center gap-3 px-2 py-3 transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        >
          <span class="min-w-0 flex-1 truncate text-sm text-ink-heading">
            {{ card.name }} #{{ card.number }} · {{ card.set }} {{ formatGrade(card.grade) }}
          </span>
          <span class="hidden shrink-0 text-xs text-ink-muted md:inline">{{ card.source }}</span>
          <span
            class="w-14 shrink-0 text-right text-sm tabular-nums"
            :class="card.monthlyChange >= 0 ? 'text-positive' : 'text-negative'"
          >
            {{ formatChange(card.monthlyChange, 1) }}
          </span>
          <BasePrice :value="card.lastSold" class="min-w-[6rem] shrink-0 justify-end text-ink-heading" />
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
