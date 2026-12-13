import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BasePanelCarousel from '@/components/base/BasePanelCarousel.vue'

const panels = [
  { id: 'chart', title: 'Gráfico' },
  { id: 'sales', title: 'Ventas' },
  { id: 'pop', title: 'Pop' },
]

function mountCarousel(pinnable = true) {
  return mount(BasePanelCarousel, {
    props: { panels, label: 'Paneles', pinnable },
    slots: { chart: '<p>panel-chart</p>', sales: '<p>panel-sales</p>', pop: '<p>panel-pop</p>' },
  })
}

describe('BasePanelCarousel', () => {
  it('muestra un panel por vez y las flechas recorren en círculo', async () => {
    const wrapper = mountCarousel()
    expect(wrapper.text()).toContain('panel-chart')
    expect(wrapper.text()).not.toContain('panel-sales')

    await wrapper.get('[aria-label="Siguiente"]').trigger('click')
    expect(wrapper.text()).toContain('panel-sales')

    await wrapper.get('[aria-label="Anterior"]').trigger('click')
    await wrapper.get('[aria-label="Anterior"]').trigger('click')
    expect(wrapper.text()).toContain('panel-pop')
  })

  it('los puntos llevan directo a un panel', async () => {
    const wrapper = mountCarousel()
    await wrapper.get('[aria-label="Pop"]').trigger('click')
    expect(wrapper.get('[aria-roledescription="slide"]').attributes('aria-label')).toBe('Pop')
  })

  it('"+" fija el panel debajo y "×" lo devuelve al carrusel', async () => {
    const wrapper = mountCarousel()
    await wrapper.get('[aria-label="Fijar abajo: Gráfico"]').trigger('click')
    expect(wrapper.get('[aria-roledescription="slide"]').attributes('aria-label')).toBe('Ventas')
    expect(wrapper.text()).toContain('panel-chart')

    await wrapper.get('[aria-label="Quitar fijado: Gráfico"]').trigger('click')
    expect(wrapper.find('[aria-label="Quitar fijado: Gráfico"]').exists()).toBe(false)
  })

  it('con pinnable=false no muestra el botón "+"', () => {
    const wrapper = mountCarousel(false)
    expect(wrapper.find('[aria-label^="Fijar abajo"]').exists()).toBe(false)
  })
})
