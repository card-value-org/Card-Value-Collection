<script setup lang="ts">
import { computed } from 'vue'
import { formatChange, formatGrade, formatPopulation } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard; slot: number }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const BORDERS = ['border-t-series-1', 'border-t-series-2', 'border-t-series-3']

const title = computed(() => (props.card.number ? `${props.card.name} #${props.card.number}` : props.card.name))
const subtitle = computed(() =>
  props.card.isSealed ? props.card.set : `${props.card.set} · ${formatGrade(props.card.grade)}`,
)
</script>

<template>
  <article class="flex flex-col gap-4 rounded-lg border border-t-4 border-line bg-surface p-5" :class="BORDERS[slot]">
    <img
      :src="card.image"
      :alt="`${title}, ${subtitle}`"
      class="h-28 w-20 rounded-lg object-cover"
      loading="lazy"
      width="80"
      height="112"
    />
    <div>
      <h2 class="text-lg font-bold leading-tight text-ink-heading">
        <RouterLink
          :to="{ name: 'card-detail', params: { id: card.id } }"
          class="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        >
          {{ title }}
        </RouterLink>
      </h2>
      <p class="mt-1 text-xs text-ink-muted">{{ subtitle }}</p>
    </div>
    <p class="font-display text-3xl font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</p>
    <dl class="flex flex-col gap-2 text-sm">
      <div class="flex justify-between gap-4">
        <dt class="text-ink-muted">{{ t('compare.trend') }}</dt>
        <dd class="font-bold tabular-nums" :class="card.monthlyChange >= 0 ? 'text-positive' : 'text-negative'">
          {{ formatChange(card.monthlyChange, 1) }}
        </dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-ink-muted">{{ t('compare.population') }}</dt>
        <dd class="tabular-nums text-ink">{{ formatPopulation(card.population) }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-ink-muted">{{ t('compare.liquidity') }}</dt>
        <dd class="tabular-nums text-ink">{{ card.liquidity.salesPerMonth }} {{ t('compare.salesPerMonth') }}</dd>
      </div>
    </dl>
  </article>
</template>
