import { useRoute } from 'vue-router'

/**
 * Links de navegación entre secciones: si se toca la sección en la que ya se está, sube al inicio.
 * Se apunta a la URL actual completa para no perder la query (ej. cartas elegidas en el Comparador).
 */
export function useSectionLink() {
  const route = useRoute()

  const isCurrent = (to: string) => route.path === to
  const linkTo = (to: string) => (isCurrent(to) ? route.fullPath : to)

  function onSectionClick(to: string): void {
    if (!isCurrent(to)) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return { linkTo, onSectionClick }
}
