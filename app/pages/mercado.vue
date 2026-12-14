<script setup lang="ts">
import { storeToRefs } from 'pinia'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import MarketFilterBar from '@/components/cards/MarketFilterBar.vue'
import MarketGrid from '@/components/cards/MarketGrid.vue'
import MarketLayoutToggle from '@/components/cards/MarketLayoutToggle.vue'
import MarketTable from '@/components/cards/MarketTable.vue'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useMarketStore } from '@/stores/useMarketStore'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

definePageMeta({ name: 'market', titleKey: 'nav.market' })

const market = useMarketStore()
const { results } = storeToRefs(market)
const { marketLayout } = storeToRefs(usePreferencesStore())
const { t } = useI18n()
usePageSeo({ title: () => t('nav.market'), description: () => t('seo.marketDescription') })
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">
            {{ t('market.overline') }}
          </p>
          <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('market.title') }}</h1>
        </div>
        <MarketLayoutToggle v-model="marketLayout" />
      </header>

      <MarketFilterBar />

      <template v-if="results.length > 0">
        <MarketTable v-if="marketLayout === 'list'" :cards="results" />
        <MarketGrid v-else :cards="results" />
      </template>
      <BaseEmptyState v-else :message="t('market.noResults')">
        <template #cta>
          <BaseButton variant="outline" size="sm" @click="market.resetFilters()">
            {{ t('market.clearFilters') }}
          </BaseButton>
        </template>
      </BaseEmptyState>
    </div>
  </main>
</template>
