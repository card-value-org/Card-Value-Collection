<script setup lang="ts">
import { computed } from 'vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import BasePanelCarousel from '@/components/base/BasePanelCarousel.vue'
import CompareHistoryChart from '@/components/compare/CompareHistoryChart.vue'
import CompareMetricBars from '@/components/compare/CompareMetricBars.vue'
import ComparePicker from '@/components/compare/ComparePicker.vue'
import { useCompareSelection } from '@/composables/useCompareSelection'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useMoney } from '@/composables/useMoney'
import type { CarouselPanel } from '@/types'

definePageMeta({ name: 'compare', titleKey: 'nav.compare' })

// Figma · Comparador: piezas a la izquierda y gráficos en carrusel a la derecha (50/50 desde lg).
const { t } = useI18n()
usePageSeo({ title: () => t('nav.compare'), description: () => t('seo.privateDescription'), noindex: true })
const { formatMoney } = useMoney()
const { slotIds, selected, setSlot } = useCompareSelection()

const panels = computed<CarouselPanel[]>(() => [
  { id: 'history', title: t('compare.chartTitle') },
  { id: 'price', title: t('compare.priceTitle') },
  { id: 'liquidity', title: t('compare.liquidityTitle') },
])
</script>

<template>
  <main class="flex justify-center overflow-x-hidden px-4 pb-16 pt-6 md:px-8 lg:pt-8">
    <div class="flex w-full min-w-0 max-w-6xl flex-col gap-5">
      <header>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('compare.overline') }}</p>
        <h1 class="mt-1 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('compare.title') }}</h1>
      </header>

      <div class="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <ComparePicker :slot-ids="slotIds" @change="setSlot" />

        <BasePanelCarousel v-if="selected.length >= 2" :panels="panels" :label="t('compare.charts')" :pinnable="false" class="min-w-0">
          <template #history><CompareHistoryChart :items="selected" /></template>
          <template #price>
            <CompareMetricBars :items="selected" :title="t('compare.priceTitle')" :value="(item) => item.card.lastSold" :format="formatMoney" />
          </template>
          <template #liquidity>
            <CompareMetricBars
              :items="selected"
              :title="t('compare.liquidityTitle')"
              :value="(item) => item.card.liquidity.salesPerMonth"
              :format="(value) => `${value} ${t('compare.salesPerMonth')}`"
            />
          </template>
        </BasePanelCarousel>
        <BaseEmptyState v-else :message="t('compare.needTwo')" />
      </div>
    </div>
  </main>
</template>
