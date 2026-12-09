import type { RouterConfig } from 'nuxt/schema'

export default {
  // Al cambiar de sección se arranca arriba de todo; "Atrás"/"Adelante" recupera la posición guardada
  // y si solo cambia la query (ej. cartas del Comparador) no se mueve el scroll.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path === from.path) return false
    return { top: 0 }
  },
} satisfies RouterConfig
