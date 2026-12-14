<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { formatChange } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { changeOverDays } from '@/composables/usePriceHistory'
import { useRadarStore } from '@/stores/useRadarStore'

// Watchlist = cartas con alerta de precio; muestra cuánto se movió cada una en los últimos 7 días.
const WEEK_DAYS = 7
const { t } = useI18n()
const { entries } = storeToRefs(useRadarStore())

const items = computed(() =>
  entries.value.map(({ card }) => ({
    id: card.id,
    label: card.number ? `${card.name.split(' ').slice(-1)[0]} #${card.number}` : card.name,
    fullName: card.isSealed ? `${card.name} · ${card.set}` : `${card.name} #${card.number}`,
    change: changeOverDays(card, WEEK_DAYS),
  })),
)
</script>

<template>
  <ul v-if="items.length > 0" class="flex flex-wrap gap-2">
    <li v-for="item in items" :key="item.id">
      <NuxtLinkLocale
        :to="{ name: 'card-detail', params: { id: item.id } }"
        class="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 text-sm transition-colors hover:border-brand hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :title="item.fullName"
      >
        <span class="text-ink-heading">{{ item.label }}</span>
        <span class="font-bold tabular-nums" :class="item.change >= 0 ? 'text-positive' : 'text-negative'">
          {{ formatChange(item.change, 1) }}
        </span>
      </NuxtLinkLocale>
    </li>
  </ul>
  <p v-else class="text-sm text-ink-muted">{{ t('radar.watchlistEmpty') }}</p>
</template>
