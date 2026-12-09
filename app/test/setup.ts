import { beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { testHydration, testLocale, testSeoMeta } from '@/test/nuxtApp'

// Cada test arranca con Pinia, localStorage y cookies limpios, así ningún estado se filtra entre pruebas.
beforeEach(() => {
  testLocale.value = 'es'
  testHydration.isHydrating = false
  testHydration.pending.length = 0
  testSeoMeta.last = null
  localStorage.clear()
  for (const entry of document.cookie.split('; ').filter(Boolean)) {
    document.cookie = `${entry.split('=')[0]}=; max-age=0; path=/`
  }
  setActivePinia(createPinia())
})

// jsdom no implementa matchMedia ni el modo modal de <dialog>: se simulan lo justo para montar componentes.
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => undefined
}

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}
