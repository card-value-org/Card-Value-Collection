import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { BRAND_NAME, usePageSeo } from '@/composables/usePageSeo'
import { testSeoMeta } from '@/test/nuxtApp'

function read(key: string): unknown {
  const value = testSeoMeta.last?.[key]
  return typeof value === 'function' ? (value as () => unknown)() : value
}

describe('usePageSeo', () => {
  it('Inicio sin título propio usa solo la marca', () => {
    usePageSeo({ description: 'Guía de precios' })
    expect(read('title')).toBe(BRAND_NAME)
    expect(read('description')).toBe('Guía de precios')
    expect(read('robots')).toBeUndefined()
  })

  it('las páginas suman su título antes de la marca y lo repiten en Open Graph, siguiendo los cambios', () => {
    const title = ref('Mercado')
    usePageSeo({ title, description: () => 'Índice de precios' })
    expect(read('title')).toBe('Mercado · KINGS CARDSAPP')
    expect(read('ogTitle')).toBe('Mercado · KINGS CARDSAPP')
    expect(read('ogDescription')).toBe('Índice de precios')
    title.value = 'Market'
    expect(read('title')).toBe('Market · KINGS CARDSAPP')
  })

  it('agrega la imagen para compartir con la URL completa', () => {
    usePageSeo({ description: 'Guía de precios' })
    expect(read('ogImage')).toBe('https://kings.test/og-image.jpg')
    expect(read('twitterImage')).toBe('https://kings.test/og-image.jpg')
  })

  it('las privadas piden noindex', () => {
    usePageSeo({ title: 'Mi colección', description: 'Privado', noindex: true })
    expect(read('robots')).toBe('noindex, nofollow')
  })
})
