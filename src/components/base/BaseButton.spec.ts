import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseButton from '@/components/base/BaseButton.vue'

describe('BaseButton', () => {
  it('renderiza el contenido y es type="button" por defecto', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Guardar' } })
    expect(wrapper.text()).toBe('Guardar')
    expect(wrapper.attributes('type')).toBe('button')
  })

  it('permite type="submit" para usarlo dentro de formularios', () => {
    const wrapper = mount(BaseButton, { attrs: { type: 'submit' } })
    expect(wrapper.attributes('type')).toBe('submit')
  })

  it('aplica variante y ancho completo', () => {
    const wrapper = mount(BaseButton, { props: { variant: 'crimson', block: true } })
    expect(wrapper.classes()).toContain('bg-brand-crimson')
    expect(wrapper.classes()).toContain('w-full')
  })

  it('con href se convierte en link', () => {
    const wrapper = mount(BaseButton, { props: { href: '/mercado' }, slots: { default: 'Ir' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/mercado')
  })
})
