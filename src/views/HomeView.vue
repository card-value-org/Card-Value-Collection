<script setup lang="ts">
import FeaturedCardShowcase from '@/components/home/FeaturedCardShowcase.vue'
import HomeHero from '@/components/home/HomeHero.vue'
import RecentSalesList from '@/components/home/RecentSalesList.vue'
import { cards } from '@/data/cards'
import { featuredCardId, recentSaleCardIds } from '@/data/home'
import type { TradingCard } from '@/types'

function findCard(id: string): TradingCard {
  const card = cards.find((item) => item.id === id)
  if (!card) throw new Error(`Mock card not found: ${id}`)
  return card
}

const featuredCard = findCard(featuredCardId)
const recentSales = recentSaleCardIds.map(findCard)
</script>

<template>
  <!-- Mobile: Hero → Vitrina → Ventas. Desktop: Hero y Ventas a la izquierda, Vitrina a la derecha. -->
  <main class="grid grid-cols-1 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:grid-rows-[auto_1fr]">
    <HomeHero class="px-4 pb-10 pt-10 md:px-14 lg:pt-14" />
    <FeaturedCardShowcase :card="featuredCard" class="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
    <RecentSalesList
      :cards="recentSales"
      class="px-4 pb-12 pt-10 md:px-14 lg:col-start-1 lg:row-start-2 lg:self-end lg:pb-11"
    />
  </main>
</template>
