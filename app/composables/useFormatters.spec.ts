import { describe, expect, it } from 'vitest'
import { cardTitle, formatAmount, formatChange, formatGrade, formatPopulation, formatPrice } from '@/composables/useFormatters'

describe('useFormatters', () => {
  it('formatChange agrega signo y respeta los decimales', () => {
    expect(formatChange(3.14159, 1)).toBe('+3.1%')
    expect(formatChange(-2.4, 1)).toBe('-2.4%')
    expect(formatChange(0)).toBe('0.00%')
  })

  it('formatAmount y formatPrice usan separador de miles', () => {
    expect(formatAmount(4850.6)).toBe('4,851')
    expect(formatPrice(950)).toBe('$950.00')
    expect(formatPrice(4850)).toBe('$4.85k')
  })

  it('formatPopulation muestra N/A en cartas Raw (null)', () => {
    expect(formatPopulation(null)).toBe('N/A')
    expect(formatPopulation(1420)).toBe('1,420')
  })

  it('cardTitle no muestra "#" cuando no hay número (cajas selladas)', () => {
    expect(cardTitle({ name: 'Lionel Messi', number: '12' })).toBe('Lionel Messi #12')
    expect(cardTitle({ name: 'Hobby Box', number: '' })).toBe('Hobby Box')
  })

  it('formatGrade muestra la nota solo si existe', () => {
    expect(formatGrade({ grader: 'PSA', value: 10 })).toBe('PSA 10')
    expect(formatGrade({ grader: 'BGS', value: 9.5 })).toBe('BGS 9.5')
    expect(formatGrade({ grader: 'Raw' })).toBe('Raw')
  })
})
