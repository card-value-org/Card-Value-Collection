<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { formatGrade } from '@/composables/useFormatters'
import { formatRemaining } from '@/composables/useCountdown'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { RadarAuction, TradingCard } from '@/types'

const props = defineProps<{ auction: RadarAuction; card: TradingCard; now: number }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const title = computed(() => `${props.card.name} ${props.card.variant} ${formatGrade(props.card.grade)}`)
const remaining = computed(() => formatRemaining(props.auction.endsAt - props.now))
</script>

<template>
  <NuxtLinkLocale
    :to="{ name: 'card-detail', params: { id: card.id } }"
    class="flex flex-col gap-1 rounded-lg bg-surface px-4 py-3 text-sm transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand md:flex-row md:items-center md:justify-between md:gap-4"
  >
    <span class="min-w-0 font-semibold text-ink-heading">{{ title }} · {{ auction.house }}</span>
    <span class="shrink-0 font-bold tabular-nums text-brand-crimson-text">
      {{ formatMoney(auction.currentBid) }}
      ({{ auction.bids }} {{ auction.bids === 1 ? t('radar.bidOne') : t('radar.bidMany') }}) ·
      <template v-if="remaining">{{ t('radar.endsIn') }} {{ remaining }}</template>
      <template v-else>{{ t('radar.ended') }}</template>
    </span>
  </NuxtLinkLocale>
</template>
