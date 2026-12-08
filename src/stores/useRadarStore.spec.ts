import { describe, expect, it } from 'vitest'
import { cards } from '@/data/cards'
import { useRadarStore } from '@/stores/useRadarStore'

const card = cards[0]!

describe('useRadarStore', () => {
  it('una alerta por carta: guardar dos veces actualiza el precio objetivo', () => {
    localStorage.setItem('cvc-radar-alerts', '[]')
    const radar = useRadarStore()
    radar.saveAlert(card.id, 1000)
    radar.saveAlert(card.id, 1500)
    expect(radar.alerts).toHaveLength(1)
    expect(radar.alerts[0]?.targetPrice).toBe(1500)
  })

  it('marca la alerta como activada cuando la última venta baja al target', () => {
    localStorage.setItem('cvc-radar-alerts', '[]')
    const radar = useRadarStore()
    radar.saveAlert(card.id, card.lastSold)
    expect(radar.entries[0]?.isTriggered).toBe(true)
    radar.saveAlert(card.id, card.lastSold - 1)
    expect(radar.entries[0]?.isTriggered).toBe(false)
  })

  it('elimina alertas e ignora cartas que ya no existen', () => {
    localStorage.setItem('cvc-radar-alerts', JSON.stringify([{ id: 'x', cardId: 'no-existe', targetPrice: 10 }]))
    const radar = useRadarStore()
    expect(radar.alerts).toHaveLength(1)
    expect(radar.entries).toHaveLength(0)
    radar.removeAlert('x')
    expect(radar.alerts).toHaveLength(0)
  })
})
