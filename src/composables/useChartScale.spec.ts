import { describe, expect, it } from 'vitest'
import { niceScale, spreadIndexes, toTicks, valueToTop } from '@/composables/useChartScale'

describe('useChartScale', () => {
  it('niceScale redondea el dominio a valores "lindos" que contienen el rango', () => {
    const scale = niceScale(8120, 9430)
    expect(scale.min).toBeLessThanOrEqual(8120)
    expect(scale.max).toBeGreaterThanOrEqual(9430)
    expect(scale.ticks).toEqual([8000, 8500, 9000, 9500])
  })

  it('niceScale no se rompe si min y max son iguales', () => {
    const scale = niceScale(5, 5)
    expect(scale.max).toBeGreaterThan(scale.min)
  })

  it('valueToTop mide desde arriba: el máximo es 0% y el mínimo 100%', () => {
    const domain = { min: 0, max: 200 }
    expect(valueToTop(200, domain)).toBe(0)
    expect(valueToTop(0, domain)).toBe(100)
    expect(valueToTop(50, domain)).toBe(75)
  })

  it('spreadIndexes incluye el primero y el último', () => {
    expect(spreadIndexes(30, 5)).toEqual([0, 7, 15, 22, 29])
    expect(spreadIndexes(3, 5)).toEqual([0, 1, 2])
    expect(spreadIndexes(0)).toEqual([])
  })

  it('toTicks une etiquetas y posiciones', () => {
    expect(toTicks([1, 2], [100, 0], (value) => `v${value}`)).toEqual([
      { label: 'v1', percent: 100 },
      { label: 'v2', percent: 0 },
    ])
  })
})
