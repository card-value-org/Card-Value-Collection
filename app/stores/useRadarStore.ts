import { defineStore, skipHydrate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '@/composables/useClientStorage'
import { cards } from '@/data/cards'
import { demoAlerts } from '@/data/radar'
import type { PriceAlert, PriceAlertEntry } from '@/types'

const ALERTS_STORAGE_KEY = 'cvc-radar-alerts'

function isPriceAlert(value: unknown): value is PriceAlert {
  if (typeof value !== 'object' || value === null) return false
  const alert = value as Record<string, unknown>
  return typeof alert.id === 'string' && typeof alert.cardId === 'string' && typeof alert.targetPrice === 'number'
}

// Sin datos guardados se cargan las alertas demo; si lo guardado está dañado, se descarta.
function readAlerts(): PriceAlert[] {
  const stored = readStorage(ALERTS_STORAGE_KEY)
  if (stored === null) return demoAlerts.map((alert) => ({ ...alert }))
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter(isPriceAlert) : []
  } catch {
    return []
  }
}

export const useRadarStore = defineStore('radar', () => {
  const alerts = ref<PriceAlert[]>(readAlerts())

  watch(alerts, (value) => writeStorage(ALERTS_STORAGE_KEY, JSON.stringify(value)), {
    deep: true,
    flush: 'sync',
  })

  // Alertas cuya carta ya no existe en el catálogo se ignoran.
  const entries = computed<PriceAlertEntry[]>(() =>
    alerts.value.flatMap((alert) => {
      const card = cards.find((candidate) => candidate.id === alert.cardId)
      return card ? [{ alert, card, isTriggered: card.lastSold <= alert.targetPrice }] : []
    }),
  )

  /** Una alerta por carta: si ya existe, se actualiza su precio objetivo. */
  function saveAlert(cardId: string, targetPrice: number): void {
    const existing = alerts.value.find((alert) => alert.cardId === cardId)
    if (existing) {
      existing.targetPrice = targetPrice
      return
    }
    alerts.value.push({ id: crypto.randomUUID(), cardId, targetPrice })
  }

  function removeAlert(id: string): void {
    alerts.value = alerts.value.filter((alert) => alert.id !== id)
  }

  return { alerts: skipHydrate(alerts), entries, saveAlert, removeAlert }
})
