import { describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

describe('usePreferencesStore', () => {
  it('arranca con los valores por defecto', () => {
    const preferences = usePreferencesStore()
    expect(preferences.theme).toBe('light')
    expect(preferences.currency).toBe('USD')
    expect(preferences.locale).toBe('es')
    expect(preferences.marketLayout).toBe('grid')
    expect(preferences.collectionLayout).toBe('grid')
  })

  it('guarda cada preferencia en una cookie y la recupera al recargar', () => {
    const preferences = usePreferencesStore()
    preferences.theme = 'dark'
    preferences.currency = 'EUR'
    preferences.locale = 'ja'
    preferences.marketLayout = 'list'

    expect(document.cookie).toContain('cvc-theme=dark')
    expect(document.cookie).toContain('cvc-currency=EUR')

    setActivePinia(createPinia())
    const reloaded = usePreferencesStore()
    expect(reloaded.theme).toBe('dark')
    expect(reloaded.currency).toBe('EUR')
    expect(reloaded.locale).toBe('ja')
    expect(reloaded.marketLayout).toBe('list')
  })

  it('no usa localStorage para las preferencias', () => {
    const preferences = usePreferencesStore()
    preferences.theme = 'dark'
    expect(localStorage.getItem('cvc-theme')).toBeNull()
  })

  it('ignora cookies con valores inválidos', () => {
    document.cookie = 'cvc-currency=BTC; path=/'
    document.cookie = 'cvc-locale=xx; path=/'
    const preferences = usePreferencesStore()
    expect(preferences.currency).toBe('USD')
    expect(preferences.locale).toBe('es')
  })
})
