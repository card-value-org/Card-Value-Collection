<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { LogIn, LogOut } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/useAuthStore'
import { useToastStore } from '@/stores/useToastStore'

// Invitado: botón "Ingresar" (Figma) que abre el modal; en móvil queda solo el ícono.
// Con sesión: avatar con iniciales y menú con nombre, email y "Cerrar sesión".
const auth = useAuthStore()
const { user: storedUser } = storeToRefs(auth)
// La sesión vive en localStorage y el servidor no la conoce: hasta montar se muestra "Ingresar" en los dos lados
// para que el HTML del servidor y el del navegador coincidan (hidratación); después aparece el avatar.
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const user = computed(() => (mounted.value ? storedUser.value : null))
const toast = useToastStore()
const { t } = useI18n()

const id = useId()
const root = ref<HTMLElement | null>(null)
const open = ref(false)

const initials = computed(() =>
  (user.value?.name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join(''),
)

function onOutside(event: PointerEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') open.value = false
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('keydown', onEscape)
  } else {
    document.removeEventListener('pointerdown', onOutside)
    document.removeEventListener('keydown', onEscape)
  }
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('keydown', onEscape)
})

function signOut(): void {
  open.value = false
  auth.signOut()
  toast.info(t('auth.signedOut'))
}
</script>

<template>
  <button
    v-if="!user"
    type="button"
    class="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-brand text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto md:px-3.5"
    aria-haspopup="dialog"
    :aria-label="t('auth.login')"
    @click="auth.openModal()"
  >
    <LogIn class="h-4 w-4 md:hidden" aria-hidden="true" />
    <span class="hidden md:inline">{{ t('auth.login') }}</span>
  </button>

  <div v-else ref="root" class="relative">
    <button
      type="button"
      class="grid h-9 w-9 place-items-center rounded-full bg-brand text-xs font-bold text-canvas transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      :aria-label="`${t('auth.account')}: ${user.name}`"
      aria-haspopup="true"
      :aria-expanded="open"
      :aria-controls="id"
      @click="open = !open"
    >
      {{ initials }}
    </button>

    <div
      v-show="open"
      :id="id"
      class="absolute right-0 z-50 mt-2 flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-xl border border-line bg-canvas p-4 shadow-xl"
    >
      <div class="min-w-0">
        <p class="text-[11px] font-bold uppercase tracking-wider text-ink-muted">{{ t('auth.account') }}</p>
        <p class="mt-1 truncate text-sm font-bold text-ink-heading">{{ user.name }}</p>
        <p class="truncate text-xs text-ink-muted">{{ user.email }}</p>
      </div>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink-heading transition-colors hover:border-negative hover:text-negative focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        @click="signOut"
      >
        <LogOut class="h-4 w-4" aria-hidden="true" />
        {{ t('auth.signOut') }}
      </button>
    </div>
  </div>
</template>
