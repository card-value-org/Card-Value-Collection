import { describe, expect, it } from 'vitest'
import { tooltipAnchor } from '@/composables/useTooltipAnchor'

describe('tooltipAnchor', () => {
  it('se alinea al borde cerca de los extremos para no salirse de la pantalla', () => {
    expect(tooltipAnchor(10).transform).toBe('translateX(0%)')
    expect(tooltipAnchor(50).transform).toBe('translateX(-50%)')
    expect(tooltipAnchor(90).transform).toBe('translateX(-100%)')
  })
})
