<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { Lock, Mail, X } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCrownIcon from '@/components/base/BaseCrownIcon.vue'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/useAuthStore'
import { useToastStore } from '@/stores/useToastStore'
import type { AuthTab, MessageKey } from '@/types'

// Login / Registro (CVC-43) en <dialog> nativo, montado una vez en App.vue y abierto desde useAuthStore.
// El acceso es simulado: no se guarda la contraseña, solo nombre, email y proveedor.
const MIN_PASSWORD = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const auth = useAuthStore()
const { isModalOpen, modalTab, isPrompt, user } = storeToRefs(auth)
const toast = useToastStore()
const { t } = useI18n()

const dialog = ref<HTMLDialogElement | null>(null)
const name = ref('')
const email = ref('')
const password = ref('')
const submitted = ref(false)

const tabs: { id: AuthTab; labelKey: MessageKey }[] = [
  { id: 'login', labelKey: 'auth.loginTab' },
  { id: 'signup', labelKey: 'auth.signupTab' },
]

const isSignup = computed(() => modalTab.value === 'signup')
const nameError = computed(() => (isSignup.value && name.value.trim() === '' ? t('auth.invalidName') : ''))
const emailError = computed(() => (EMAIL_PATTERN.test(email.value.trim()) ? '' : t('auth.invalidEmail')))
const passwordError = computed(() => (password.value.length >= MIN_PASSWORD ? '' : t('auth.invalidPassword')))

function resetForm(): void {
  name.value = ''
  email.value = ''
  password.value = ''
  submitted.value = false
}

watch(isModalOpen, (open) => {
  if (open) {
    resetForm()
    dialog.value?.showModal()
  } else if (dialog.value?.open) dialog.value.close()
})

watch(modalTab, () => (submitted.value = false))

function welcome(): void {
  if (user.value) toast.success(`${t('auth.signedIn')}: ${user.value.name}`)
}

function signInWith(provider: 'google' | 'microsoft'): void {
  auth.signInWithProvider(provider)
  welcome()
}

function submit(): void {
  submitted.value = true
  if (nameError.value || emailError.value || passwordError.value) return
  auth.signInWithEmail(email.value, isSignup.value ? name.value : '')
  welcome()
}

// Esc o click en el fondo cierran como Invitado (el <dialog> dispara `close`).
let pressedOnBackdrop = false
function onMousedown(event: MouseEvent): void {
  pressedOnBackdrop = event.target === dialog.value
}
function onClick(event: MouseEvent): void {
  if (pressedOnBackdrop && event.target === dialog.value) auth.closeModal()
}

const fieldClass =
  'w-full rounded-lg border bg-canvas py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
const socialClass =
  'flex w-full items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="t('auth.dialogLabel')"
    class="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-line bg-canvas p-0 text-ink shadow-2xl backdrop:bg-overlay/70"
    @close="auth.closeModal()"
    @mousedown="onMousedown"
    @click="onClick"
  >
    <div class="relative flex max-h-[90dvh] flex-col gap-5 overflow-y-auto p-6">
      <button
        type="button"
        class="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-subtle hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        :aria-label="t('auth.close')"
        @click="auth.closeModal()"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>

      <header class="flex flex-col items-center gap-2 text-center">
        <span class="h-10 w-10 text-brand-crimson dark:text-gold"><BaseCrownIcon /></span>
        <p class="font-display text-2xl font-bold text-ink-heading">Card Value Collection</p>
        <h2 class="text-sm text-ink-muted">
          {{ isPrompt ? t('auth.promptTitle') : isSignup ? t('auth.signupTitle') : t('auth.loginTitle') }}
        </h2>
      </header>

      <p v-if="isPrompt" class="rounded-lg border border-brand/40 bg-subtle px-3 py-2 text-xs text-ink" role="status">
        {{ t('auth.promptText') }}
      </p>

      <div role="tablist" :aria-label="t('auth.dialogLabel')" class="grid grid-cols-2 gap-1 rounded-full bg-subtle p-1">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="modalTab === tab.id"
          class="rounded-full px-3 py-1.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :class="modalTab === tab.id ? 'bg-canvas text-ink-heading shadow-sm' : 'text-ink-muted hover:text-ink-heading'"
          @click="modalTab = tab.id"
        >
          {{ t(tab.labelKey) }}
        </button>
      </div>

      <div class="flex flex-col gap-2">
        <button type="button" :class="socialClass" @click="signInWith('google')">
          <span class="grid h-5 w-5 place-items-center rounded-full border border-line text-[11px] font-bold" aria-hidden="true">G</span>
          {{ t('auth.google') }}
        </button>
        <button type="button" :class="socialClass" @click="signInWith('microsoft')">
          <span class="grid h-5 w-5 place-items-center rounded border border-line text-[11px] font-bold" aria-hidden="true">O</span>
          {{ t('auth.microsoft') }}
        </button>
      </div>

      <p class="flex items-center gap-3 text-xs text-ink-muted">
        <span class="h-px flex-1 bg-line" aria-hidden="true" />
        {{ t('auth.orEmail') }}
        <span class="h-px flex-1 bg-line" aria-hidden="true" />
      </p>

      <form class="flex flex-col gap-3" novalidate @submit.prevent="submit">
        <label v-if="isSignup" class="flex flex-col gap-1">
          <span class="text-xs font-semibold text-ink-heading">{{ t('auth.name') }}</span>
          <input
            v-model="name"
            type="text"
            autocomplete="name"
            class="w-full rounded-lg border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
            :class="submitted && nameError ? 'border-negative' : 'border-line'"
            :aria-invalid="submitted && !!nameError"
          />
          <span v-if="submitted && nameError" class="text-xs text-negative">{{ nameError }}</span>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-xs font-semibold text-ink-heading">{{ t('auth.email') }}</span>
          <span class="relative">
            <Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              v-model="email"
              type="email"
              autocomplete="email"
              :class="[fieldClass, submitted && emailError ? 'border-negative' : 'border-line']"
              :aria-invalid="submitted && !!emailError"
            />
          </span>
          <span v-if="submitted && emailError" class="text-xs text-negative">{{ emailError }}</span>
        </label>

        <label class="flex flex-col gap-1">
          <span class="text-xs font-semibold text-ink-heading">{{ t('auth.password') }}</span>
          <span class="relative">
            <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              v-model="password"
              type="password"
              :autocomplete="isSignup ? 'new-password' : 'current-password'"
              :placeholder="t('auth.passwordHint')"
              :class="[fieldClass, submitted && passwordError ? 'border-negative' : 'border-line']"
              :aria-invalid="submitted && !!passwordError"
            />
          </span>
          <span v-if="submitted && passwordError" class="text-xs text-negative">{{ passwordError }}</span>
        </label>

        <BaseButton type="submit" variant="primary" size="md" block class="mt-1">
          {{ isSignup ? t('auth.submitSignup') : t('auth.submitLogin') }}
        </BaseButton>
      </form>

      <button
        type="button"
        class="mx-auto text-sm font-semibold text-ink-muted underline-offset-4 hover:text-ink-heading hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        @click="auth.closeModal()"
      >
        {{ t('auth.guest') }}
      </button>

      <p class="text-center text-[11px] text-ink-muted">{{ t('auth.mockNote') }}</p>
    </div>
  </dialog>
</template>
