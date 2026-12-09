<script setup lang="ts">
import MarketRow from '@/components/cards/MarketRow.vue'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

defineProps<{ cards: TradingCard[] }>()
const { t } = useI18n()
</script>

<template>
  <section :aria-label="t('market.results')">
    <div
      class="hidden border-2 border-brand px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] text-ink-heading md:grid md:grid-cols-[minmax(0,1fr)_4rem_7rem_9rem_7rem] md:gap-6"
      aria-hidden="true"
    >
      <span>{{ t('market.piece') }}</span>
      <span class="text-right">{{ t('market.pop') }}</span>
      <span class="text-right">{{ t('market.liquidity') }}</span>
      <span class="text-right">{{ t('market.trend') }}</span>
      <span class="text-right">{{ t('market.lastSold') }}</span>
    </div>
    <ul class="rounded-lg border border-line md:rounded-t-none md:border-t-0">
      <li v-for="card in cards" :key="card.id" class="border-b border-line last:border-b-0">
        <MarketRow :card="card" />
      </li>
    </ul>
  </section>
</template>
