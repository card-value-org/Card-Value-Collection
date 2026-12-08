import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseDropdown from '@/components/base/BaseDropdown.vue'

const options = [
  { value: 'usd', label: 'USD' },
  { value: 'eur', label: 'EUR', hint: 'Euro' },
  { value: 'ars', label: 'ARS' },
]

function mountDropdown(modelValue = 'usd') {
  return mount(BaseDropdown, {
    props: { label: 'Moneda', options, modelValue },
    attachTo: document.body,
  })
}

describe('BaseDropdown', () => {
  it('muestra la opción elegida y empieza cerrado', () => {
    const wrapper = mountDropdown()
    expect(wrapper.get('button').text()).toContain('USD')
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('[role="listbox"]').isVisible()).toBe(false)
    wrapper.unmount()
  })

  it('al hacer click abre la lista con ✓ en la opción activa y el texto secundario', async () => {
    const wrapper = mountDropdown()
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    const items = wrapper.findAll('[role="option"]')
    expect(items).toHaveLength(3)
    expect(items[0]?.attributes('aria-selected')).toBe('true')
    expect(items[1]?.text()).toContain('Euro')
    wrapper.unmount()
  })

  it('elegir una opción actualiza el v-model y cierra', async () => {
    const wrapper = mountDropdown()
    await wrapper.get('button').trigger('click')
    await wrapper.findAll('[role="option"]')[2]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['ars'])
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('se maneja con teclado: flecha abajo + Enter elige la siguiente', async () => {
    const wrapper = mountDropdown()
    await wrapper.get('button').trigger('keydown', { key: 'ArrowDown' })
    const list = wrapper.get('[role="listbox"]')
    await list.trigger('keydown', { key: 'ArrowDown' })
    await list.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['eur'])
    wrapper.unmount()
  })
})
