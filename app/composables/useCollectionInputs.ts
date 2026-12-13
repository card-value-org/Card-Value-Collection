import { formatGrade } from '@/composables/useFormatters'
import type { TradingCard } from '@/types'

// Helpers compartidos por los formularios de Mi Colección (agregar, editar, masivo y lotes).

/** Fecha local `AAAA-MM-DD` (no UTC): de noche en Argentina, toISOString() ya daría el día siguiente. */
export function localToday(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** v-model en `type="number"` entrega número, o '' si el campo está vacío. */
export function isBlank(value: string | number): boolean {
  return String(value).trim() === ''
}

export function parseAmount(value: string | number): number | null {
  if (isBlank(value)) return null
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : null
}

export function isValidPastDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value)) && value <= localToday()
}

export function catalogCardLabel(card: TradingCard): string {
  return card.isSealed
    ? `${card.name} · ${card.set}`
    : `${card.name} #${card.number} · ${card.set} (${formatGrade(card.grade)})`
}

/**
 * Reparte el precio total de un lote en proporción al valor actual de cada carta.
 * Trabaja en centavos para que la suma de las partes sea exactamente el total.
 */
export function splitLot(totalUsd: number, weights: number[]): number[] {
  if (weights.length === 0) return []
  const safe = weights.map((weight) => (Number.isFinite(weight) && weight > 0 ? weight : 0))
  const sum = safe.reduce((acc, weight) => acc + weight, 0)
  const ratios = sum > 0 ? safe.map((weight) => weight / sum) : safe.map(() => 1 / safe.length)
  const totalCents = Math.round(totalUsd * 100)
  const cents = ratios.map((ratio) => Math.floor(totalCents * ratio))
  let remainder = totalCents - cents.reduce((acc, value) => acc + value, 0)
  for (let index = 0; remainder > 0; index = (index + 1) % cents.length) {
    cents[index] = (cents[index] ?? 0) + 1
    remainder -= 1
  }
  return cents.map((value) => value / 100)
}
