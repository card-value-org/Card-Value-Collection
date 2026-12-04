import { defineStore } from 'pinia'
import { ref } from 'vue'

// Estado del Buscador Universal: lo abren el header, la barra de Inicio y el atajo Ctrl/⌘+K.
export const useSearchStore = defineStore('search', () => {
  const isOpen = ref(false)
  /** Texto con el que arranca el modal (ej. lo escrito en la barra de Inicio). */
  const initialQuery = ref('')

  function open(query = '') {
    initialQuery.value = query
    isOpen.value = true
  }

  const close = () => (isOpen.value = false)

  return { isOpen, initialQuery, open, close }
})
