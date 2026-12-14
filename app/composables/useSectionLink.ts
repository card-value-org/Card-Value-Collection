import { useLocalePath } from '#i18n'
import { useRoute } from 'vue-router'

/**
 * Links de navegación entre secciones, con el prefijo del idioma activo (/mercado → /en/mercado).
 * Si se toca la sección en la que ya se está, sube al inicio; se apunta a la URL actual completa para no
 * perder la query (ej. cartas elegidas en el Comparador).
 */
export function useSectionLink() {
  const route = useRoute()
  const localePath = useLocalePath()

  const isCurrent = (to: string) => route.path === localePath(to)
  const isActive = (to: string) => {
    const path = localePath(to)
    return to === '/' ? route.path === path : route.path.startsWith(path)
  }
  const linkTo = (to: string) => (isCurrent(to) ? route.fullPath : localePath(to))

  function onSectionClick(to: string): void {
    if (!isCurrent(to)) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return { isActive, linkTo, onSectionClick }
}
