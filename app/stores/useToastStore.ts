import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Toast, ToastType } from '@/types'

/** El ticket pide como máximo 3 segundos por aviso. */
const MAX_DURATION_MS = 3000

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])
  let nextId = 1

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function show(type: ToastType, message: string, durationMs = MAX_DURATION_MS): void {
    const id = nextId++
    toasts.value.push({ id, type, message })
    setTimeout(() => dismiss(id), Math.min(durationMs, MAX_DURATION_MS))
  }

  return {
    toasts,
    dismiss,
    success: (message: string) => show('success', message),
    info: (message: string) => show('info', message),
    warning: (message: string) => show('warning', message),
    error: (message: string) => show('error', message),
  }
})
