<script setup lang="ts">
import { storeToRefs } from 'pinia'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import MarketFilterBar from '@/components/cards/MarketFilterBar.vue'
import MarketTable from '@/components/cards/MarketTable.vue'
import { useI18n } from '@/composables/useI18n'
import { useMarketStore } from '@/stores/useMarketStore'

const market = useMarketStore()
const { results } = storeToRefs(market)
const { t } = useI18n()
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">
          {{ t('market.overline') }}
        </p>
        <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('market.title') }}</h1>
      </header>

      <MarketFilterBar />

      <MarketTable v-if="results.length > 0" :cards="results" />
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
