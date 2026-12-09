<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseSparkline from '@/components/base/BaseSparkline.vue'
import { cardTitle, formatChange, formatGrade, formatPopulation } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { BadgeTone, Grader, LiquidityLevel, MessageKey, TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }
const liquidityKeys: Record<LiquidityLevel, MessageKey> = {
  high: 'market.high',
  medium: 'market.medium',
  low: 'market.low',
}

const trend = computed(() => (props.card.monthlyChange >= 0 ? 'up' : 'down'))
</script>

<template>
  <!-- Las etiquetas de cada dato se ven en móvil; en desktop las da el encabezado y quedan solo para lectores de pantalla.
       El enlace "Ver carta" se estira (::after) sobre toda la fila para que sea clickeable completa. -->
  <article
    class="group relative grid cursor-pointer grid-cols-2 gap-x-4 gap-y-3 px-4 py-5 hover:bg-subtle md:grid-cols-[minmax(0,1fr)_4rem_7rem_9rem_7rem] md:items-center md:gap-6"
  >
    <div class="col-span-2 flex items-center gap-4 md:col-span-1">
      <img
        :src="card.image"
        :alt="`${cardTitle(card)}, ${card.set}`"
        class="h-16 w-12 shrink-0 rounded-lg object-cover"
        loading="lazy"
        width="48"
        height="64"
      />
      <div class="flex min-w-0 flex-col gap-1">
        <p class="truncate text-xs text-ink-muted">{{ [card.set, card.variant].filter(Boolean).join(' · ') }}</p>
        <h2 class="truncate font-display text-lg font-bold leading-tight text-ink-heading">
          {{ card.name }} <span v-if="card.number" class="font-normal text-ink-muted">#{{ card.number }}</span>
        </h2>
        <p class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <BaseBadge :tone="gradeTones[card.grade.grader]">{{ formatGrade(card.grade) }}</BaseBadge>
          {{ card.source }}
        </p>
      </div>
    </div>

    <p class="flex flex-col text-sm md:items-end">
      <span class="text-xs text-ink-muted md:sr-only">{{ t('market.pop') }}</span>
      <span class="font-semibold tabular-nums text-ink-heading">{{ formatPopulation(card.population) }}</span>
    </p>

    <p class="flex flex-col text-sm md:items-end">
      <span class="text-xs text-ink-muted md:sr-only">{{ t('market.liquidity') }}</span>
      <span class="tabular-nums text-ink-muted">
        {{ t(liquidityKeys[card.liquidity.level]) }} · {{ card.liquidity.salesPerMonth }}{{ t('market.perMonth') }}
      </span>
    </p>

    <p class="flex flex-col text-sm md:items-end">
      <span class="text-xs text-ink-muted md:sr-only">{{ t('market.trend') }}</span>
      <span class="inline-flex items-center gap-3">
        <BaseSparkline :values="card.sparkline" :trend="trend" />
        <span class="font-bold tabular-nums" :class="trend === 'up' ? 'text-positive' : 'text-negative'">
          {{ formatChange(card.monthlyChange, 1) }}
        </span>
      </span>
    </p>

    <div class="flex flex-col gap-1 md:items-end">
      <p class="flex flex-col text-sm md:items-end">
        <span class="text-xs text-ink-muted md:sr-only">{{ t('market.lastSold') }}</span>
        <span class="text-lg font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</span>
      </p>
      <NuxtLinkLocale
        :to="{ name: 'card-detail', params: { id: card.id } }"
        class="inline-flex items-center gap-1 py-2 text-xs after:absolute after:inset-0 font-bold uppercase tracking-wider text-brand-crimson-text transition-opacity md:py-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100"
      >
        {{ t('market.viewCard') }}
        <span class="sr-only">: {{ cardTitle(card) }}</span>
        <ArrowRight class="h-3 w-3" aria-hidden="true" />
      </NuxtLinkLocale>
    </div>
  </article>
</template>
