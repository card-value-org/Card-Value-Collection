<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { TrendingDown, TrendingUp, Activity } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { cardTitle, formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { BadgeTone, Grader, TradingCard } from '@/types'

// Tarjeta compacta estilo marketplace: preview recortado de la foto (~70% central), título en 2 líneas, precio y 2 datos clave.
// La foto completa y ampliada se ve en la ficha.
// Toda la tarjeta es clickeable (el link se estira con ::after) y lleva a la ficha.
const props = defineProps<{ card: TradingCard }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }
const isUp = computed(() => props.card.monthlyChange >= 0)
const title = computed(() => [props.card.set, cardTitle(props.card), props.card.variant].filter(Boolean).join(' · '))
</script>

<template>
  <article
    class="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,box-shadow] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand hover:border-brand hover:shadow-lg"
  >
    <div class="relative aspect-[15/14] overflow-hidden bg-subtle">
      <img
        :src="card.image"
        :alt="`${cardTitle(card)}, ${card.set}`"
        class="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        loading="lazy"
      />
      <BaseBadge :tone="card.isSealed ? 'neutral' : gradeTones[card.grade.grader]" class="absolute left-1.5 top-1.5 px-2 py-1 text-[10px] shadow-sm">
        {{ card.isSealed ? t('market.sealed') : formatGrade(card.grade) }}
      </BaseBadge>
    </div>

    <div class="flex flex-1 flex-col gap-1 p-2.5">
      <h2 class="line-clamp-2 min-h-[2rem] text-xs leading-4 text-ink-heading">
        <NuxtLinkLocale
          :to="{ name: 'card-detail', params: { id: card.id } }"
          class="after:absolute after:inset-0 focus-visible:outline-none"
          :title="title"
        >
          {{ title }}
        </NuxtLinkLocale>
      </h2>
      <p class="text-base font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</p>
      <p class="mt-auto flex items-center justify-between gap-2 text-[11px] text-ink-muted">
        <span class="inline-flex items-center gap-1 font-semibold tabular-nums" :class="isUp ? 'text-positive' : 'text-negative'">
          <TrendingUp v-if="isUp" class="h-3 w-3" aria-hidden="true" />
          <TrendingDown v-else class="h-3 w-3" aria-hidden="true" />
          <span class="sr-only">{{ t('market.trend') }}:</span>
          {{ formatChange(card.monthlyChange, 1) }}
        </span>
        <span class="inline-flex items-center gap-1 tabular-nums">
          <Activity class="h-3 w-3" aria-hidden="true" />
          <span class="sr-only">{{ t('market.liquidity') }}:</span>
          {{ card.liquidity.salesPerMonth }}{{ t('market.perMonth') }}
        </span>
      </p>
    </div>
  </article>
</template>
