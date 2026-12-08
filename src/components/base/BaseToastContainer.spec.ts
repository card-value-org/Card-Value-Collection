import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import BaseToastContainer from '@/components/base/BaseToastContainer.vue'
import { useToastStore } from '@/stores/useToastStore'

describe('BaseToastContainer', () => {
  it('muestra los avisos del store y se cierran con la ×', async () => {
    const wrapper = mount(BaseToastContainer)
    const toast = useToastStore()
    toast.success('Agregado a Mi Colección')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Agregado a Mi Colección')

    await wrapper.get('[aria-label="Cerrar aviso"]').trigger('click')
    expect(toast.toasts).toHaveLength(0)
  })
})

describe('BaseEmptyState', () => {
  it('muestra el mensaje y el botón de acción opcional', () => {
    const wrapper = mount(BaseEmptyState, {
      props: { message: 'Todavía no hay cartas.' },
      slots: { cta: '<button>Agregar</button>' },
    })
    expect(wrapper.get('[role="status"]').text()).toContain('Todavía no hay cartas.')
    expect(wrapper.get('button').text()).toBe('Agregar')
  })
})
