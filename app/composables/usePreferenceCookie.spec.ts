import { describe, expect, it } from 'vitest'
import { usePreferenceCookie } from '@/composables/usePreferenceCookie'

describe('usePreferenceCookie', () => {
  it('sin cookie usa el valor por defecto', () => {
    expect(usePreferenceCookie('cvc-test', ['a', 'b'], 'a').value).toBe('a')
  })

  it('lee un valor válido de la cookie', () => {
    document.cookie = 'cvc-test=b; path=/'
    expect(usePreferenceCookie('cvc-test', ['a', 'b'], 'a').value).toBe('b')
  })

  it('descarta un valor que ya no es válido', () => {
    document.cookie = 'cvc-test=z; path=/'
    expect(usePreferenceCookie('cvc-test', ['a', 'b'], 'a').value).toBe('a')
  })

  it('al cambiar el valor actualiza la cookie al instante', () => {
    const value = usePreferenceCookie('cvc-test', ['a', 'b'], 'a')
    value.value = 'b'
    expect(document.cookie).toContain('cvc-test=b')
  })
})
