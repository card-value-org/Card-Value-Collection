<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { categories } from '@/data/categories'
import { useMarketStore } from '@/stores/useMarketStore'
import type { MarketFilters, MarketSort, SelectOption } from '@/types'

const { t } = useI18n()
const { formatMoney } = useMoney()
const { filters, sort, results } = storeToRefs(useMarketStore())

// computed: las etiquetas se recalculan al cambiar de idioma.
const competitionOptions = computed<SelectOption<MarketFilters['competition']>[]>(() => [
  { value: 'all', label: t('market.allCompetitions') },
  ...categories.map((category) => ({ value: category.id, label: category.label })),
])

const graderOptions = computed<SelectOption<MarketFilters['grader']>[]>(() => [
  { value: 'all', label: t('market.allGraders') },
  { value: 'PSA', label: 'PSA' },
  { value: 'BGS', label: 'BGS' },
  { value: 'Raw', label: 'Raw' },
])

const formatOptions = computed<SelectOption<MarketFilters['format']>[]>(() => [
  { value: 'all', label: t('market.allFormats') },
  { value: 'card', label: t('market.cards') },
  { value: 'sealed', label: t('market.sealed') },
])

const rangeOptions = computed<SelectOption<MarketFilters['range']>[]>(() => [
  { value: 'all', label: t('market.allRanges') },
  { value: 'under-500', label: `${t('market.under')} ${formatMoney(500)}` },
  { value: '500-2000', label: `${formatMoney(500)} – ${formatMoney(2000)}` },
  { value: '2000-5000', label: `${formatMoney(2000)} – ${formatMoney(5000)}` },
  { value: 'over-5000', label: `${formatMoney(5000)} ${t('market.orMore')}` },
])

const sortOptions = computed<SelectOption<MarketSort>[]>(() => [
  { value: 'price-desc', label: t('market.sortPriceDesc') },
  { value: 'price-asc', label: t('market.sortPriceAsc') },
  { value: 'change-desc', label: t('market.sortChangeDesc') },
  { value: 'liquidity-desc', label: t('market.sortLiquidityDesc') },
])

const resultLabel = computed(() =>
  results.value.length === 1 ? t('market.resultOne') : t('market.resultMany'),
)
</script>

<template>
  <section
    :aria-label="t('market.filters')"
    class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 lg:flex-row lg:items-center lg:justify-between"
  >
    <div class="flex flex-wrap gap-2">
      <BaseDropdown
        v-model="filters.competition"
        :label="t('market.competition')"
        :options="competitionOptions"
        :active="filters.competition !== 'all'"
      />
      <BaseDropdown
        v-model="filters.grader"
        :label="t('market.grader')"
        :options="graderOptions"
        :active="filters.grader !== 'all'"
      />
      <BaseDropdown
        v-model="filters.format"
        :label="t('market.format')"
        :options="formatOptions"
        :active="filters.format !== 'all'"
      />
      <BaseDropdown
        v-model="filters.range"
        :label="t('market.range')"
        :options="rangeOptions"
        :active="filters.range !== 'all'"
      />
    </div>

    <div class="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
      <p aria-live="polite" class="tabular-nums">{{ results.length }} {{ resultLabel }}</p>
      <BaseDropdown v-model="sort" :label="t('market.sort')" :options="sortOptions" align-end />
    </div>
  </section>
</template>
