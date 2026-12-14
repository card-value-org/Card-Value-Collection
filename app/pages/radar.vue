<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import DashboardAddMenu from '@/components/radar/DashboardAddMenu.vue'
import DashboardWidgetFrame from '@/components/radar/DashboardWidgetFrame.vue'
import RadarAlertForm from '@/components/radar/RadarAlertForm.vue'
import RadarAlertRow from '@/components/radar/RadarAlertRow.vue'
import RadarAuctionRow from '@/components/radar/RadarAuctionRow.vue'
import RadarCollectionWidget from '@/components/radar/RadarCollectionWidget.vue'
import RadarWatchlistWidget from '@/components/radar/RadarWatchlistWidget.vue'
import { useNow } from '@/composables/useCountdown'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { cards } from '@/data/cards'
import { activeAuctions } from '@/data/radar'
import { useAuthStore } from '@/stores/useAuthStore'
import { WIDGET_META, useDashboardStore } from '@/stores/useDashboardStore'
import { useRadarStore } from '@/stores/useRadarStore'
import type { DashboardWidget } from '@/types'

definePageMeta({ name: 'radar', titleKey: 'nav.radar' })

const { t } = useI18n()
usePageSeo({ title: () => t('nav.radar'), description: () => t('seo.privateDescription'), noindex: true })
const radar = useRadarStore()
const { entries } = storeToRefs(radar)
const dashboard = useDashboardStore()
const { widgets, available } = storeToRefs(dashboard)
const now = useNow()
// Invitado ve el dashboard demo; quitar widgets o alertas pide iniciar sesión.
const auth = useAuthStore()

function removeWidget(widget: DashboardWidget): void {
  auth.requireAuth(() => dashboard.removeWidget(widget))
}

function removeAlert(id: string): void {
  auth.requireAuth(() => radar.removeAlert(id))
}

const auctions = computed(() =>
  activeAuctions.flatMap((auction) => {
    const card = cards.find((candidate) => candidate.id === auction.cardId)
    return card ? [{ auction, card }] : []
  }),
)
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-6 md:px-8 lg:pt-8">
    <div class="flex w-full max-w-6xl flex-col gap-5">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('radar.overline') }}</p>
          <h1 class="mt-1 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('radar.title') }}</h1>
        </div>
        <DashboardAddMenu />
      </header>

      <div v-if="widgets.length > 0" class="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <template v-for="widget in widgets" :key="widget">
          <DashboardWidgetFrame
            v-if="widget === 'alerts'"
            :title="t(WIDGET_META.alerts.titleKey)"
            @remove="removeWidget('alerts')"
          >
            <RadarAlertForm />
            <ul v-if="entries.length > 0" class="flex flex-col gap-2">
              <li v-for="entry in entries" :key="entry.alert.id">
                <RadarAlertRow :entry="entry" @remove="removeAlert" />
              </li>
            </ul>
            <BaseEmptyState v-else :message="t('radar.noAlerts')" />
          </DashboardWidgetFrame>

          <DashboardWidgetFrame
            v-else-if="widget === 'auctions'"
            :title="t(WIDGET_META.auctions.titleKey)"
            @remove="removeWidget('auctions')"
          >
            <ul class="flex flex-col gap-2">
              <li v-for="{ auction, card } in auctions" :key="auction.id">
                <RadarAuctionRow :auction="auction" :card="card" :now="now" />
              </li>
            </ul>
          </DashboardWidgetFrame>

          <DashboardWidgetFrame
            v-else-if="widget === 'watchlist'"
            accent
            :title="t(WIDGET_META.watchlist.titleKey)"
            @remove="removeWidget('watchlist')"
          >
            <RadarWatchlistWidget />
          </DashboardWidgetFrame>

          <DashboardWidgetFrame
            v-else
            :title="t(WIDGET_META.collection.titleKey)"
            @remove="removeWidget('collection')"
          >
            <RadarCollectionWidget />
          </DashboardWidgetFrame>
        </template>

        <DashboardAddMenu v-if="available.length > 0" variant="tile" />
      </div>

      <BaseEmptyState v-else :message="t('radar.dashboardEmpty')" />
    </div>
  </main>
</template>
