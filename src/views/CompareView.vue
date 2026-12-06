<script setup lang="ts">
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import CompareCardColumn from '@/components/compare/CompareCardColumn.vue'
import CompareHistoryChart from '@/components/compare/CompareHistoryChart.vue'
import CompareSelectors from '@/components/compare/CompareSelectors.vue'
import { useCompareSelection } from '@/composables/useCompareSelection'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
const { slotIds, selected, setSlot } = useCompareSelection()
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('compare.overline') }}</p>
        <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('compare.title') }}</h1>
      </header>

      <CompareSelectors :slot-ids="slotIds" @change="setSlot" />

      <template v-if="selected.length >= 2">
        <section :aria-label="t('compare.metrics')" class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CompareCardColumn v-for="item in selected" :key="item.card.id" :card="item.card" :slot="item.slot" />
        </section>
        <CompareHistoryChart :items="selected" />
      </template>

      <BaseEmptyState v-else :message="t('compare.needTwo')" />
    </div>
  </main>
</template>
