import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseChartFrame from '@/components/base/BaseChartFrame.vue'

describe('BaseChartFrame', () => {
  it('dibuja las marcas de los ejes en su posición y el contenido del gráfico', () => {
    const wrapper = mount(BaseChartFrame, {
      props: {
        yTicks: [
          { label: '$9K', percent: 0 },
          { label: '$8K', percent: 100 },
        ],
        xTicks: [
          { label: '1 nov', percent: 0 },
          { label: '30 nov', percent: 100 },
        ],
      },
      slots: { default: '<svg data-test="plot" />' },
    })

    expect(wrapper.text()).toContain('$9K')
    expect(wrapper.text()).toContain('30 nov')
    expect(wrapper.find('[data-test="plot"]').exists()).toBe(true)

    const yLabel = wrapper.findAll('span').find((span) => span.text() === '$8K')
    expect(yLabel?.attributes('style')).toContain('top: 100%')
    // Las fechas de los extremos se alinean hacia adentro para no salirse del gráfico.
    const lastX = wrapper.findAll('span').find((span) => span.text() === '30 nov')
    expect(lastX?.attributes('style')).toContain('translateX(-100%)')
  })
})
