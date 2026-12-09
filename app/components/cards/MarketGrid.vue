<script setup lang="ts">
import CardGridTile from '@/components/cards/CardGridTile.vue'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

defineProps<{ cards: TradingCard[] }>()
const { t } = useI18n()
</script>

<template>
  <section :aria-label="t('market.results')">
    <ul class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-3 lg:grid-cols-5 xl:grid-cols-6">
      <li v-for="card in cards" :key="card.id">
        <CardGridTile :card="card" />
      </li>
    </ul>
  </section>
</template>
