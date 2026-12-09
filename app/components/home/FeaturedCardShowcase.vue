<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { ArrowRight } from 'lucide-vue-next'
import BasePrice from '@/components/base/BasePrice.vue'
import FeaturedCardSlab from '@/components/home/FeaturedCardSlab.vue'
import { formatChange, formatPopulation } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

defineProps<{ card: TradingCard }>()

const { t } = useI18n()
</script>

<template>
  <section
    aria-labelledby="featured-title"
    class="flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-showcase-from to-showcase-to px-4 py-10 md:px-5 lg:px-10 lg:py-6 short:py-4"
  >
    <h2 id="featured-title" class="text-xs font-bold uppercase tracking-[0.2em] text-showcase-gold">
      {{ t('home.featured') }}
    </h2>

    <NuxtLinkLocale
      :to="{ name: 'card-detail', params: { id: card.id } }"
      :aria-label="`${t('home.viewCard')}: ${card.name}`"
      class="group mt-5 block w-full max-w-[300px] hover:no-underline short:mt-3 lg:max-w-[min(340px,32dvh)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-showcase-gold"
    >
      <FeaturedCardSlab :card="card" />

      <div class="mt-5 flex items-start justify-between gap-4 px-1 text-showcase-ink short:mt-3">
        <div>
          <BasePrice :value="card.lastSold" size="lg" />
          <p
            class="mt-1 text-xs tabular-nums"
            :class="card.monthlyChange >= 0 ? 'text-showcase-up' : 'text-showcase-down'"
          >
            {{ formatChange(card.monthlyChange, 1) }} ({{ t('home.days30') }})
            <template v-if="card.population !== null"> · {{ t('home.pop') }} {{ formatPopulation(card.population) }}</template>
          </p>
        </div>

        <span
          class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-showcase-gold px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-showcase-gold transition-colors group-hover:bg-showcase-gold group-hover:text-showcase-plate"
        >
          {{ t('home.viewCard') }}
          <ArrowRight class="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
    </NuxtLinkLocale>
  </section>
</template>
