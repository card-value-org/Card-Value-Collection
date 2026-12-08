<script setup lang="ts">
import type { Component } from 'vue'
import { storeToRefs } from 'pinia'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useToastStore } from '@/stores/useToastStore'
import type { ToastType } from '@/types'

// Avisos globales arriba a la derecha (abajo del header en móvil); se montan una sola vez en App.vue.
const { t } = useI18n()
const toastStore = useToastStore()
const { toasts } = storeToRefs(toastStore)

const STYLES: Record<ToastType, { icon: Component; accent: string }> = {
  success: { icon: CircleCheck, accent: 'border-l-success text-success' },
  info: { icon: Info, accent: 'border-l-info text-info' },
  warning: { icon: TriangleAlert, accent: 'border-l-warning text-warning' },
  error: { icon: CircleAlert, accent: 'border-l-error text-error' },
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-stretch gap-2 md:inset-x-auto md:right-6 md:top-6 md:w-96"
    aria-live="polite"
    role="status"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
      enter-from-class="translate-x-4 opacity-0"
      leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 rounded-sm border border-l-4 border-line bg-canvas px-4 py-3 shadow-lg"
        :class="STYLES[toast.type].accent"
      >
        <component :is="STYLES[toast.type].icon" class="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p class="min-w-0 flex-1 text-sm font-semibold text-ink-heading">{{ toast.message }}</p>
        <button
          type="button"
          class="-m-1 rounded-sm p-1 text-ink-muted transition-colors hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :aria-label="t('toast.close')"
          @click="toastStore.dismiss(toast.id)"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
