import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseMoneyInput from '@/components/base/BaseMoneyInput.vue'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

describe('BaseMoneyInput', () => {
  it('muestra el código de la moneda elegida dentro del campo', async () => {
    const wrapper = mount(BaseMoneyInput, { props: { modelValue: '' } })
    expect(wrapper.text()).toBe('USD')
    usePreferencesStore().currency = 'JPY'
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('JPY')
    expect(wrapper.get('input').attributes('step')).toBe('1')
  })

  it('pasa los atributos al input y emite lo escrito', async () => {
    const wrapper = mount(BaseMoneyInput, { props: { modelValue: '' }, attrs: { id: 'cost', 'aria-invalid': 'true' } })
    const input = wrapper.get('input')
    expect(input.attributes('id')).toBe('cost')
    expect(input.attributes('aria-invalid')).toBe('true')
    await input.setValue('250')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([250])
  })
})
