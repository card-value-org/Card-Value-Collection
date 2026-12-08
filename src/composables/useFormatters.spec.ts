import { describe, expect, it } from 'vitest'
import { cardTitle, formatChange } from '@/composables/useFormatters'

describe('smoke', () => {
  it('formats a change with sign', () => {
    expect(formatChange(3.14159, 1)).toMatch(/\+3\.1%/)
    expect(cardTitle({ name: 'Lionel Messi', number: '12' })).toBe('Lionel Messi #12')
  })
})
