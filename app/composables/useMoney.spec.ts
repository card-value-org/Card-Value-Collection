import { describe, expect, it } from 'vitest'
import { useMoney } from '@/composables/useMoney'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

describe('useMoney', () => {
  it('en USD muestra el monto redondeado con símbolo', () => {
    const { formatMoney } = useMoney()
    expect(formatMoney(4850)).toBe('$4,850')
    expect(formatMoney(-120, { signed: true })).toBe('-$120')
    expect(formatMoney(120, { signed: true })).toBe('+$120')
  })

  it('convierte desde USD a la moneda elegida y vuelve', () => {
    const preferences = usePreferencesStore()
    const { formatMoney, fromUsd, toUsd } = useMoney()
    preferences.currency = 'EUR'
    expect(fromUsd(100)).toBeCloseTo(92)
    expect(toUsd(92)).toBeCloseTo(100)
    expect(formatMoney(4850)).toBe('€4,462')
  })

  it('JPY no usa decimales en los inputs', () => {
    const preferences = usePreferencesStore()
    const { inputStep, toInputValue } = useMoney()
    preferences.currency = 'JPY'
    expect(inputStep.value).toBe('1')
    expect(toInputValue(10.5)).toBe(1596)
  })

  it('formatCompactAmount abrevia montos para los ejes', () => {
    const { formatCompactAmount } = useMoney()
    expect(formatCompactAmount(9500)).toBe('$9.5K')
  })
})
