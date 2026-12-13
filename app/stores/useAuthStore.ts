import { defineStore, skipHydrate } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readStorage, removeStorage, writeStorage } from '@/composables/useClientStorage'
import type { AuthProvider, AuthTab, AuthUser } from '@/types'

// Sesión simulada en FE (CVC-43): sin usuario se navega como Invitado; las acciones que guardan datos
// pasan por `requireAuth`, que abre el modal de ingreso y retoma la acción al iniciar sesión.
// Se reemplaza por OAuth / JWT reales en F2.B1.
const USER_STORAGE_KEY = 'cvc-auth-user'
const PROVIDERS: readonly AuthProvider[] = ['google', 'microsoft', 'email']

/** Cuentas demo de los botones sociales hasta tener OAuth. */
const MOCK_SOCIAL_USERS: Record<Exclude<AuthProvider, 'email'>, Omit<AuthUser, 'provider'>> = {
  google: { name: 'Coleccionista Google', email: 'coleccionista@gmail.com' },
  microsoft: { name: 'Coleccionista Outlook', email: 'coleccionista@outlook.com' },
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false
  const user = value as Record<string, unknown>
  return (
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    PROVIDERS.some((provider) => provider === user.provider)
  )
}

function readUser(): AuthUser | null {
  const stored = readStorage(USER_STORAGE_KEY)
  if (stored === null) return null
  try {
    const parsed: unknown = JSON.parse(stored)
    return isAuthUser(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** "juan.perez@mail.com" → "Juan Perez" cuando el registro no trae nombre. */
function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? email
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(readUser())
  const isModalOpen = ref(false)
  const modalTab = ref<AuthTab>('login')
  /** El modal se abrió al intentar guardar como Invitado: muestra el aviso arriba. */
  const isPrompt = ref(false)
  let pendingAction: (() => void) | null = null

  watch(
    user,
    (value) => {
      if (value) writeStorage(USER_STORAGE_KEY, JSON.stringify(value))
      else removeStorage(USER_STORAGE_KEY)
    },
    { deep: true, flush: 'sync' },
  )

  const isGuest = computed(() => user.value === null)

  function openModal(tab: AuthTab = 'login'): void {
    modalTab.value = tab
    isPrompt.value = false
    pendingAction = null
    isModalOpen.value = true
  }

  /** Corre la acción si hay sesión; si es Invitado, pide ingresar y la ejecuta después del login. */
  function requireAuth(action: () => void): void {
    if (user.value) {
      action()
      return
    }
    modalTab.value = 'login'
    isPrompt.value = true
    pendingAction = action
    isModalOpen.value = true
  }

  function finishSignIn(next: AuthUser): void {
    user.value = next
    isModalOpen.value = false
    const action = pendingAction
    pendingAction = null
    action?.()
  }

  function signInWithProvider(provider: Exclude<AuthProvider, 'email'>): void {
    finishSignIn({ ...MOCK_SOCIAL_USERS[provider], provider })
  }

  function signInWithEmail(email: string, name = ''): void {
    const cleanEmail = email.trim().toLowerCase()
    finishSignIn({ name: name.trim() || nameFromEmail(cleanEmail), email: cleanEmail, provider: 'email' })
  }

  /** "Continuar como Invitado" o cerrar el modal: la acción pendiente se descarta. */
  function closeModal(): void {
    isModalOpen.value = false
    pendingAction = null
  }

  function signOut(): void {
    user.value = null
  }

  return {
    user: skipHydrate(user),
    isGuest,
    isModalOpen,
    modalTab,
    isPrompt,
    openModal,
    closeModal,
    requireAuth,
    signInWithProvider,
    signInWithEmail,
    signOut,
  }
})
