import { defineStore } from 'pinia'
import { ref } from 'vue'

// Estado del Buscador Universal: lo abren el header, la barra de Inicio y el atajo Ctrl/⌘+K.
export const useSearchStore = defineStore('search', () => {
  const isOpen = ref(false)

  const open = () => (isOpen.value = true)
  const close = () => (isOpen.value = false)

  return { isOpen, open, close }
})
