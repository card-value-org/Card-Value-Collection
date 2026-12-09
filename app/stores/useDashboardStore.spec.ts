import { describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useDashboardStore } from '@/stores/useDashboardStore'

describe('useDashboardStore', () => {
  it('arranca con Alertas, Subastas y Watchlist', () => {
    const dashboard = useDashboardStore()
    expect(dashboard.widgets).toEqual(['alerts', 'auctions', 'watchlist'])
    expect(dashboard.available).toEqual(['collection'])
  })

  it('agrega sin duplicar, quita y recuerda el orden', () => {
    const dashboard = useDashboardStore()
    dashboard.addWidget('collection')
    dashboard.addWidget('collection')
    dashboard.removeWidget('alerts')
    expect(dashboard.widgets).toEqual(['auctions', 'watchlist', 'collection'])

    setActivePinia(createPinia())
    expect(useDashboardStore().widgets).toEqual(['auctions', 'watchlist', 'collection'])
  })

  it('ignora widgets desconocidos guardados', () => {
    localStorage.setItem('cvc-dashboard-widgets', JSON.stringify(['alerts', 'otro', 'alerts']))
    expect(useDashboardStore().widgets).toEqual(['alerts'])
  })
})
