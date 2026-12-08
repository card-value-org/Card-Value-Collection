<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseSparkline from '@/components/base/BaseSparkline.vue'
import { cardTitle, formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { BadgeTone, Grader, TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }
const trend = computed(() => (props.card.monthlyChange >= 0 ? 'up' : 'down'))
</script>

<template>
  <article
    class="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-lg border-2 border-line bg-surface transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand hover:border-brand"
  >
    <div class="flex aspect-[3/4] items-center justify-center bg-subtle p-6">
      <img
        :src="card.image"
        :alt="`${cardTitle(card)}, ${card.set}`"
        class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      />
    </div>

    <div class="flex flex-1 flex-col gap-3 p-4">
      <div class="flex flex-col gap-1">
        <p class="truncate text-xs text-ink-muted">{{ [card.set, card.variant].filter(Boolean).join(' · ') }}</p>
        <h2 class="truncate font-display text-lg font-bold leading-tight text-ink-heading">
          <!-- El enlace cubre toda la tarjeta (::after) para que sea clickeable completa. -->
          <RouterLink
            :to="{ name: 'card-detail', params: { id: card.id } }"
            class="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {{ card.name }} <span v-if="card.number" class="font-normal text-ink-muted">#{{ card.number }}</span>
          </RouterLink>
        </h2>
        <p class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <BaseBadge :tone="gradeTones[card.grade.grader]">{{ formatGrade(card.grade) }}</BaseBadge>
          {{ card.source }}
        </p>
      </div>

      <div class="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
        <p class="flex flex-col">
          <span class="text-xs text-ink-muted">{{ t('market.lastSold') }}</span>
          <span class="text-xl font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</span>
        </p>
        <p class="flex flex-col items-end gap-1">
          <span class="sr-only">{{ t('market.trend') }}</span>
          <BaseSparkline :values="card.sparkline" :trend="trend" />
          <span class="text-sm font-bold tabular-nums" :class="trend === 'up' ? 'text-positive' : 'text-negative'">
            {{ formatChange(card.monthlyChange, 1) }}
          </span>
        </p>
      </div>
    </div>
  </article>
</template>
