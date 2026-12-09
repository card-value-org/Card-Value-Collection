<script setup lang="ts">
import FeaturedCardShowcase from '@/components/home/FeaturedCardShowcase.vue'
import HomeHero from '@/components/home/HomeHero.vue'
import RecentSalesList from '@/components/home/RecentSalesList.vue'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useWebsiteJsonLd } from '@/composables/useWebsiteJsonLd'
import { cards } from '@/data/cards'
import { featuredCardId, recentSaleCardIds } from '@/data/home'
import type { TradingCard } from '@/types'

definePageMeta({ name: 'home' })

const { t } = useI18n()
usePageSeo({ description: () => t('seo.homeDescription') })
useWebsiteJsonLd(() => t('seo.homeDescription'))

function findCard(id: string): TradingCard {
  const card = cards.find((item) => item.id === id)
  if (!card) throw new Error(`Mock card not found: ${id}`)
  return card
}

const featuredCard = findCard(featuredCardId)
const recentSales = recentSaleCardIds.map(findCard)
</script>

<template>
  <!-- Móvil: Hero → Vitrina → Ventas. Tablet: Hero y Vitrina lado a lado, Ventas abajo.
       Desktop: ocupa al menos el alto de la pantalla (viewport − navbar − Pulso 24h ≈ 8.25rem) y, si el contenido
       no entra (pantalla baja o zoom), crece en vez de comprimirse: así nada se pisa ni se corta. -->
  <main
    class="grid grid-cols-1 gap-8 px-4 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:px-8 lg:min-h-[calc(100dvh-8.25rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:grid-rows-[1fr_auto] lg:gap-x-12 lg:gap-y-6 lg:p-0 lg:pl-14 short:gap-y-3"
  >
    <HomeHero class="self-center lg:py-6 short:py-3" />
    <FeaturedCardShowcase
      :card="featuredCard"
      class="rounded-2xl md:row-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-none"
    />
    <RecentSalesList :cards="recentSales" class="md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2 lg:pb-8 short:pb-4" />
  </main>
</template>
