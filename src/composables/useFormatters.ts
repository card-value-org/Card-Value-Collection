import type { CardGrade } from '@/types'

const numberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPrice(value: number): string {
  if (value >= 1000) return `$${numberFormatter.format(value / 1000)}k`
  return `$${numberFormatter.format(value)}`
}

/** Monto sin símbolo ni decimales, ej. 4850 → '4,850'. */
export function formatAmount(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

export function formatChange(value: number, fractionDigits = 2): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  const amount = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
  return `${sign}${amount}%`
}

export function formatPopulation(value: number | null): string {
  return value === null ? 'N/A' : value.toLocaleString('en-US')
}

/** 'Messi #12'; las cajas selladas no tienen número, así que no se muestra '#'. */
export function cardTitle(card: { name: string; number: string }): string {
  return card.number ? `${card.name} #${card.number}` : card.name
}

/** 'PSA 10', 'BGS 9.5' o 'Raw' (sin nota). */
export function formatGrade(grade: CardGrade): string {
  return grade.value === undefined ? grade.grader : `${grade.grader} ${grade.value}`
}
