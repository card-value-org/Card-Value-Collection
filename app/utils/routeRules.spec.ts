import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/i18n/locales'
import { PRIVATE_PATHS, localizedPaths, privateRouteRules } from '@/utils/routeRules'

const pageFiles = Object.keys(import.meta.glob('/app/pages/**/*.vue'))

describe('routeRules', () => {
  it('el idioma por defecto va sin prefijo y el resto con prefijo', () => {
    expect(localizedPaths(['/mercado'], ['es', 'en', 'ja'], 'es')).toEqual(['/mercado', '/en/mercado', '/ja/mercado'])
  })

  it('cada ruta privada queda en modo SPA y con noindex en los 6 idiomas', () => {
    const rules = privateRouteRules(LOCALES, 'es')
    expect(Object.keys(rules)).toHaveLength(PRIVATE_PATHS.length * LOCALES.length)
    for (const path of ['/coleccion', '/radar', '/comparar', '/en/coleccion', '/fr/radar', '/zh/comparar']) {
      expect(rules[path]).toEqual({ ssr: false, robots: false })
    }
  })

  it('las páginas públicas no tienen reglas de modo SPA', () => {
    const rules = privateRouteRules(LOCALES, 'es')
    for (const path of ['/', '/mercado', '/checklists', '/en/mercado', '/cards/messi-2014-prizm-world-cup-12']) {
      expect(rules[path]).toBeUndefined()
    }
  })

  it('cada ruta privada corresponde a una página que existe', () => {
    for (const path of PRIVATE_PATHS) {
      expect(pageFiles).toContain(`/app/pages${path}.vue`)
    }
  })
})
