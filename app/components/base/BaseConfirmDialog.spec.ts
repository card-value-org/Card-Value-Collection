import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseConfirmDialog from '@/components/base/BaseConfirmDialog.vue'

function mountDialog() {
  return mount(BaseConfirmDialog, {
    props: { title: 'Eliminar', confirmLabel: 'Sí, eliminar', danger: true },
    slots: { default: '<p>¿Seguro?</p>' },
  })
}

describe('BaseConfirmDialog', () => {
  it('se abre con open() y muestra título y mensaje', () => {
    const wrapper = mountDialog()
    const dialog = wrapper.get('dialog').element as HTMLDialogElement
    expect(dialog.open).toBe(false)
    ;(wrapper.vm as unknown as { open: () => void }).open()
    expect(dialog.open).toBe(true)
    expect(wrapper.text()).toContain('Eliminar')
    expect(wrapper.text()).toContain('¿Seguro?')
  })

  it('confirmar cierra y emite confirm; cancelar solo cierra', async () => {
    const wrapper = mountDialog()
    const dialog = wrapper.get('dialog').element as HTMLDialogElement
    const vm = wrapper.vm as unknown as { open: () => void }

    vm.open()
    await wrapper.findAll('button').find((button) => button.text() === 'Cancelar')?.trigger('click')
    expect(dialog.open).toBe(false)
    expect(wrapper.emitted('confirm')).toBeUndefined()

    vm.open()
    await wrapper.findAll('button').find((button) => button.text() === 'Sí, eliminar')?.trigger('click')
    expect(dialog.open).toBe(false)
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })
})
