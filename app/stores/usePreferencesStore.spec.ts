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

  it('guarda cada preferencia en localStorage y la recupera al recargar', () => {
    const preferences = usePreferencesStore()
    preferences.theme = 'dark'
    preferences.currency = 'ARS'
    preferences.locale = 'ja'
    preferences.marketLayout = 'list'

    setActivePinia(createPinia())
    const reloaded = usePreferencesStore()
    expect(reloaded.theme).toBe('dark')
    expect(reloaded.currency).toBe('ARS')
    expect(reloaded.locale).toBe('ja')
    expect(reloaded.marketLayout).toBe('list')
  })

  it('ignora valores guardados inválidos', () => {
    localStorage.setItem('cvc-currency', 'BTC')
    localStorage.setItem('cvc-locale', 'xx')
    const preferences = usePreferencesStore()
    expect(preferences.currency).toBe('USD')
    expect(preferences.locale).toBe('es')
  })
})
