import { defineStore, skipHydrate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '@/composables/useClientStorage'
import type { DashboardWidget, MessageKey } from '@/types'

// Widgets del Dashboard (Radar): el usuario agrega o quita del catálogo y el orden se guarda en localStorage.
const WIDGETS_STORAGE_KEY = 'cvc-dashboard-widgets'
export const DASHBOARD_WIDGETS: readonly DashboardWidget[] = ['alerts', 'auctions', 'watchlist', 'collection']
export const WIDGET_META: Record<DashboardWidget, { titleKey: MessageKey; descKey: MessageKey }> = {
  alerts: { titleKey: 'radar.alertsTitle', descKey: 'radar.alertsDesc' },
  auctions: { titleKey: 'radar.auctionsTitle', descKey: 'radar.auctionsDesc' },
  watchlist: { titleKey: 'radar.watchlistTitle', descKey: 'radar.watchlistDesc' },
  collection: { titleKey: 'radar.collectionTitle', descKey: 'radar.collectionDesc' },
}
const DEFAULT_WIDGETS: DashboardWidget[] = ['alerts', 'auctions', 'watchlist']

function isWidget(value: unknown): value is DashboardWidget {
  return DASHBOARD_WIDGETS.some((widget) => widget === value)
}

function readWidgets(): DashboardWidget[] {
  const stored = readStorage(WIDGETS_STORAGE_KEY)
  if (stored === null) return [...DEFAULT_WIDGETS]
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? [...new Set(parsed.filter(isWidget))] : [...DEFAULT_WIDGETS]
  } catch {
    return [...DEFAULT_WIDGETS]
  }
}

export const useDashboardStore = defineStore('dashboard', () => {
  const widgets = ref<DashboardWidget[]>(readWidgets())

  watch(widgets, (value) => writeStorage(WIDGETS_STORAGE_KEY, JSON.stringify(value)), {
    deep: true,
    flush: 'sync',
  })

  const available = computed(() => DASHBOARD_WIDGETS.filter((widget) => !widgets.value.includes(widget)))

  function addWidget(widget: DashboardWidget): void {
    if (!widgets.value.includes(widget)) widgets.value = [...widgets.value, widget]
  }

  function removeWidget(widget: DashboardWidget): void {
    widgets.value = widgets.value.filter((current) => current !== widget)
  }

  return { widgets: skipHydrate(widgets), available, addWidget, removeWidget }
})
