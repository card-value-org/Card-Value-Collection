import type { ChartTick } from '@/types'

// Escalas de los gráficos estilo bursátil: valores "redondos" en el eje Y y fechas repartidas en el eje X.

function niceStep(rawStep: number): number {
  const exponent = 10 ** Math.floor(Math.log10(rawStep))
  const fraction = rawStep / exponent
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * exponent
}

/** Dominio redondeado que contiene [min, max] y sus marcas, ej. 8,120–9,430 → 8,000 · 8,500 · 9,000 · 9,500. */
export function niceScale(min: number, max: number, targetTicks = 4): { min: number; max: number; ticks: number[] } {
  const low = min === max ? min - 1 : min
  const high = min === max ? max + 1 : max
  const step = niceStep((high - low) / targetTicks)
  const start = Math.floor(low / step) * step
  const end = Math.ceil(high / step) * step
  const ticks: number[] = []
  for (let value = start; value <= end + step / 2; value += step) ticks.push(Number(value.toFixed(10)))
  return { min: start, max: end, ticks }
}

/** % desde arriba de un valor dentro del dominio (0% = máximo, 100% = mínimo). */
export function valueToTop(value: number, domain: { min: number; max: number }): number {
  const span = domain.max - domain.min || 1
  return 100 - ((value - domain.min) / span) * 100
}

/** Índices repartidos de forma pareja (incluye el primero y el último) para las etiquetas del eje X. */
export function spreadIndexes(count: number, maxLabels = 5): number[] {
  if (count <= 0) return []
  if (count <= maxLabels) return Array.from({ length: count }, (_, index) => index)
  const step = (count - 1) / (maxLabels - 1)
  return Array.from({ length: maxLabels }, (_, index) => Math.round(index * step))
}

export function toTicks(values: number[], positions: number[], format: (value: number) => string): ChartTick[] {
  return values.map((value, index) => ({ label: format(value), percent: positions[index] ?? 0 }))
}
