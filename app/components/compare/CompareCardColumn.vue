<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import { formatChange, formatGrade, formatPopulation } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { TradingCard } from '@/types'

// Columna compacta: pensada para que entren 3 lado a lado incluso a 390px (≈105px cada una).
const props = defineProps<{ card: TradingCard; slot: number; owned: boolean }>()
defineEmits<{ remove: [slot: number] }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const BORDERS = ['border-t-series-1', 'border-t-series-2', 'border-t-series-3']

const title = computed(() => (props.card.number ? `${props.card.name} #${props.card.number}` : props.card.name))
const subtitle = computed(() =>
  props.card.isSealed ? props.card.set : `${formatGrade(props.card.grade)} · ${props.card.set}`,
)
</script>

<template>
  <article class="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-t-4 border-line bg-canvas" :class="BORDERS[slot]">
    <div class="relative aspect-[15/14] overflow-hidden bg-subtle">
      <img :src="card.image" :alt="`${title}, ${subtitle}`" class="h-full w-full object-cover object-center" loading="lazy" />
      <span
        class="absolute bottom-1 left-1 max-w-[calc(100%-0.5rem)] truncate rounded-full px-1.5 py-0.5 text-[9px] font-bold md:text-[10px]"
        :class="owned ? 'bg-brand text-canvas' : 'bg-canvas/90 text-ink-heading'"
      >
        {{ owned ? t('compare.inCollection') : t('compare.market') }}
      </span>
      <button
        type="button"
        class="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-canvas/90 text-ink-muted shadow-sm transition-colors hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        :aria-label="`${t('compare.remove')}: ${title}`"
        :title="t('compare.remove')"
        @click="$emit('remove', slot)"
      >
        <X class="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>

    <div class="flex flex-1 flex-col gap-1 p-2">
      <h3 class="line-clamp-2 min-h-[2rem] text-xs font-semibold leading-4 text-ink-heading" :title="`${title} · ${subtitle}`">
        <NuxtLinkLocale :to="{ name: 'card-detail', params: { id: card.id } }" class="focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          {{ title }}
        </NuxtLinkLocale>
      </h3>
      <p class="truncate text-[10px] text-ink-muted md:text-[11px]">{{ subtitle }}</p>
      <p class="text-sm font-bold tabular-nums text-ink-heading md:text-base">{{ formatMoney(card.lastSold) }}</p>
      <dl class="mt-auto flex flex-col gap-0.5 text-[10px] md:text-[11px]">
        <div class="flex justify-between gap-1">
          <dt class="truncate text-ink-muted">{{ t('compare.trend') }}</dt>
          <dd class="font-bold tabular-nums" :class="card.monthlyChange >= 0 ? 'text-positive' : 'text-negative'">
            {{ formatChange(card.monthlyChange, 1) }}
          </dd>
        </div>
        <div class="flex justify-between gap-1">
          <dt class="truncate text-ink-muted">{{ t('compare.population') }}</dt>
          <dd class="tabular-nums text-ink">{{ formatPopulation(card.population) }}</dd>
        </div>
        <div class="flex justify-between gap-1">
          <dt class="truncate text-ink-muted">{{ t('compare.liquidity') }}</dt>
          <dd class="tabular-nums text-ink">{{ card.liquidity.salesPerMonth }}{{ t('market.perMonth') }}</dd>
        </div>
      </dl>
    </div>
  </article>
</template>
