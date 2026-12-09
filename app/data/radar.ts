// Radar mock (CVC-36): alertas demo y subastas activas; se reemplazarán por la API en la fase Backend.
import type { PriceAlert, RadarAuction } from '@/types'

const MINUTE = 60_000

/** Se cargan solo si no hay alertas guardadas (Figma 3:7). */
export const demoAlerts: PriceAlert[] = [
  { id: 'demo-alert-messi', cardId: 'messi-2014-prizm-world-cup-12', targetPrice: 4900 },
  { id: 'demo-alert-maradona', cardId: 'maradona-1986-panini-foot-191', targetPrice: 6000 },
]

// El cierre se calcula desde que carga la app, así la cuenta regresiva siempre arranca con tiempo restante.
const loadedAt = Date.now()

export const activeAuctions: RadarAuction[] = [
  {
    id: 'goldin-yamal-104',
    cardId: 'yamal-2023-topps-chrome-uefa-104',
    house: 'Goldin',
    currentBid: 3150,
    bids: 22,
    endsAt: loadedAt + (4 * 60 + 12) * MINUTE,
  },
  {
    id: 'ebay-bellingham-50',
    cardId: 'bellingham-2023-topps-chrome-uefa-50',
    house: 'eBay',
    currentBid: 640,
    bids: 15,
    endsAt: loadedAt + (26 * 60) * MINUTE,
  },
  {
    id: 'cardhobby-lautaro-77',
    cardId: 'lautaro-2022-obsidian-77',
    house: 'CardHobby',
    currentBid: 1120,
    bids: 9,
    endsAt: loadedAt + (2 * 24 * 60 + 5 * 60) * MINUTE,
  },
]
