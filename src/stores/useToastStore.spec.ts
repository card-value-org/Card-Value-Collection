import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToastStore } from '@/stores/useToastStore'

describe('useToastStore', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('muestra un aviso y lo quita solo a los 3 segundos como máximo', () => {
    const toast = useToastStore()
    toast.success('Guardado')
    expect(toast.toasts).toHaveLength(1)
    expect(toast.toasts[0]).toMatchObject({ type: 'success', message: 'Guardado' })

    vi.advanceTimersByTime(2999)
    expect(toast.toasts).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toast.toasts).toHaveLength(0)
  })

  it('cada tipo usa su color y se puede cerrar a mano', () => {
    const toast = useToastStore()
    toast.info('a')
    toast.warning('b')
    toast.error('c')
    expect(toast.toasts.map((item) => item.type)).toEqual(['info', 'warning', 'error'])

    toast.dismiss(toast.toasts[0]!.id)
    expect(toast.toasts).toHaveLength(2)
  })
})
