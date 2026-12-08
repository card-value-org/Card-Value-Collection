<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import RadarAlertForm from '@/components/radar/RadarAlertForm.vue'
import RadarAlertRow from '@/components/radar/RadarAlertRow.vue'
import RadarAuctionRow from '@/components/radar/RadarAuctionRow.vue'
import { useNow } from '@/composables/useCountdown'
import { useI18n } from '@/composables/useI18n'
import { cards } from '@/data/cards'
import { activeAuctions } from '@/data/radar'
import { useRadarStore } from '@/stores/useRadarStore'

const { t } = useI18n()
const radar = useRadarStore()
const { entries } = storeToRefs(radar)
const now = useNow()

const auctions = computed(() =>
  activeAuctions.flatMap((auction) => {
    const card = cards.find((candidate) => candidate.id === auction.cardId)
    return card ? [{ auction, card }] : []
  }),
)
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('radar.overline') }}</p>
        <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('radar.title') }}</h1>
      </header>

      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="radar-alerts-title" class="flex flex-col gap-3 rounded-lg bg-surface p-4 md:p-5">
          <h2 id="radar-alerts-title" class="text-lg font-bold text-ink-heading">{{ t('radar.alertsTitle') }}</h2>
          <RadarAlertForm />
          <ul v-if="entries.length > 0" class="flex flex-col gap-2">
            <li v-for="entry in entries" :key="entry.alert.id">
              <RadarAlertRow :entry="entry" @remove="radar.removeAlert" />
            </li>
          </ul>
          <BaseEmptyState v-else :message="t('radar.noAlerts')" />
        </section>

        <section
          aria-labelledby="radar-auctions-title"
          class="flex flex-col gap-3 rounded-lg border border-line bg-canvas p-4 md:p-5"
        >
          <h2 id="radar-auctions-title" class="text-lg font-bold text-ink-heading">{{ t('radar.auctionsTitle') }}</h2>
          <ul class="flex flex-col gap-2">
            <li v-for="{ auction, card } in auctions" :key="auction.id">
              <RadarAuctionRow :auction="auction" :card="card" :now="now" />
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
