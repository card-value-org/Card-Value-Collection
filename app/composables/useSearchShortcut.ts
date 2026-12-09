import { onMounted, onUnmounted } from 'vue'
import { useSearchStore } from '@/stores/useSearchStore'

/** Abre el Buscador Universal con Ctrl+K (Windows/Linux) o ⌘K (Mac). */
export function useSearchShortcut() {
  const search = useSearchStore()

  function onKeydown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      search.open()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))
}
