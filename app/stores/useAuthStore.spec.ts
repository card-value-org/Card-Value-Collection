import { describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '@/stores/useAuthStore'

describe('useAuthStore', () => {
  it('sin sesión guardada se arranca como Invitado', () => {
    const auth = useAuthStore()
    expect(auth.isGuest).toBe(true)
    expect(auth.user).toBeNull()
  })

  it('Given Invitado, When intenta guardar, Then abre el login y la acción espera', () => {
    const auth = useAuthStore()
    const save = vi.fn()
    auth.requireAuth(save)
    expect(save).not.toHaveBeenCalled()
    expect(auth.isModalOpen).toBe(true)
    expect(auth.isPrompt).toBe(true)
  })

  it('When inicia sesión, Then la acción pendiente se ejecuta y el modal se cierra', () => {
    const auth = useAuthStore()
    const save = vi.fn()
    auth.requireAuth(save)
    auth.signInWithProvider('google')
    expect(save).toHaveBeenCalledOnce()
    expect(auth.isModalOpen).toBe(false)
    expect(auth.user?.provider).toBe('google')
  })

  it('"Continuar como Invitado" descarta la acción pendiente', () => {
    const auth = useAuthStore()
    const save = vi.fn()
    auth.requireAuth(save)
    auth.closeModal()
    auth.signInWithProvider('microsoft')
    expect(save).not.toHaveBeenCalled()
  })

  it('con sesión, requireAuth ejecuta la acción directo', () => {
    const auth = useAuthStore()
    auth.signInWithEmail('ana@mail.com', 'Ana')
    const save = vi.fn()
    auth.requireAuth(save)
    expect(save).toHaveBeenCalledOnce()
    expect(auth.isModalOpen).toBe(false)
  })

  it('con email sin nombre arma el nombre desde el email y persiste la sesión', () => {
    const auth = useAuthStore()
    auth.signInWithEmail('  Juan.Perez@Mail.com ')
    expect(auth.user).toEqual({ name: 'Juan Perez', email: 'juan.perez@mail.com', provider: 'email' })

    setActivePinia(createPinia())
    expect(useAuthStore().user?.email).toBe('juan.perez@mail.com')
  })

  it('cerrar sesión vuelve a Invitado y borra lo guardado', () => {
    const auth = useAuthStore()
    auth.signInWithProvider('google')
    auth.signOut()
    expect(auth.isGuest).toBe(true)
    expect(localStorage.getItem('cvc-auth-user')).toBeNull()
  })
})
