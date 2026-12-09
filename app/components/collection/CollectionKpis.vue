<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { formatChange } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { useCollectionStore } from '@/stores/useCollectionStore'

const { t } = useI18n()
const { formatMoney } = useMoney()
const { summary, tabCounts } = storeToRefs(useCollectionStore())

function signedAmount(value: number): string {
  return formatMoney(value, { signed: true })
}

function toneFor(value: number): string {
  return value >= 0 ? 'text-positive' : 'text-negative'
}

const kpis = computed(() => {
  const { totalValue, gain, monthGain, monthChange, sealedSets } = summary.value
  const { graded, raw, sealed } = tabCounts.value
  const cardCount = graded + raw
  return [
    {
      label: t('collection.totalValue'),
      value: `${formatMoney(totalValue)}`,
      valueTone: 'text-ink-heading',
      detail: `${signedAmount(gain)} ${t('collection.vsCost')}`,
      detailTone: toneFor(gain),
    },
    {
      label: t('collection.performance30d'),
      value: formatChange(monthChange, 1),
      valueTone: toneFor(monthChange),
      detail: `${signedAmount(monthGain)} ${t('collection.thisMonth')}`,
      detailTone: 'text-ink-muted',
    },
    {
      label: t('collection.cardsInCollection'),
      value: `${cardCount} ${cardCount === 1 ? t('collection.cardOne') : t('collection.cardMany')}`,
      valueTone: 'text-ink-heading',
      detail: `${graded} ${t('collection.graded')} · ${raw} ${t('collection.raw')}`,
      detailTone: 'text-ink-muted',
    },
    {
      label: t('collection.sealedProduct'),
      value: `${sealed} ${sealed === 1 ? t('collection.boxOne') : t('collection.boxMany')}`,
      valueTone: 'text-ink-heading',
      detail: sealedSets.length > 0 ? sealedSets.join(' & ') : t('collection.noSealed'),
      detailTone: 'text-ink-muted',
    },
  ]
})
</script>

<template>
  <section :aria-label="t('collection.summary')">
    <dl class="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-4">
      <div
        v-for="kpi in kpis"
        :key="kpi.label"
        class="flex min-w-0 flex-col gap-0.5 border-line px-3 py-2 [&:nth-child(-n+2)]:border-b [&:nth-child(odd)]:border-r lg:[&:nth-child(-n+2)]:border-b-0 lg:[&:not(:last-child)]:border-r"
      >
        <dt class="truncate text-[11px] text-ink-muted">{{ kpi.label }}</dt>
        <dd class="text-base font-bold leading-tight tabular-nums" :class="kpi.valueTone">{{ kpi.value }}</dd>
        <dd class="truncate text-[11px] font-semibold tabular-nums" :class="kpi.detailTone">{{ kpi.detail }}</dd>
      </div>
    </dl>
  </section>
</template>
