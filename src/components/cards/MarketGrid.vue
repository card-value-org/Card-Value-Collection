<script setup lang="ts">
import CardGridTile from '@/components/cards/CardGridTile.vue'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

defineProps<{ cards: TradingCard[] }>()
const { t } = useI18n()
</script>

<template>
  <section :aria-label="t('market.results')">
    <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <li v-for="card in cards" :key="card.id">
        <CardGridTile :card="card" />
      </li>
    </ul>
  </section>
</template>
