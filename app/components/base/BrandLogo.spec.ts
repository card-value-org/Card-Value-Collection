import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BrandLogo from '@/components/base/BrandLogo.vue'

describe('BrandLogo', () => {
  it('en tono auto carga la versión Light y la Dark, una visible por tema', () => {
    const wrapper = mount(BrandLogo, { props: { variant: 'isologo' } })
    const [light, dark] = wrapper.findAll('img')
    expect(light!.attributes('src')).toBe('/brand/isologo-light.svg')
    expect(light!.classes()).toContain('dark:hidden')
    expect(dark!.attributes('src')).toBe('/brand/isologo-dark.svg')
    expect(dark!.classes()).toContain('dark:block')
  })

  it('en tono dark usa siempre la versión para fondo oscuro', () => {
    const wrapper = mount(BrandLogo, { props: { variant: 'isotipo', tone: 'dark' } })
    const images = wrapper.findAll('img')
    expect(images).toHaveLength(1)
    expect(images[0]!.attributes('src')).toBe('/brand/isotipo-dark.svg')
  })

  it('lleva alt con la marca, o vacío si es decorativo', () => {
    expect(mount(BrandLogo, { props: { variant: 'logotipo', tone: 'dark' } }).find('img').attributes('alt')).toBe('KINGS CARDSAPP')
    expect(mount(BrandLogo, { props: { variant: 'logotipo', tone: 'dark', decorative: true } }).find('img').attributes('alt')).toBe('')
  })
})
