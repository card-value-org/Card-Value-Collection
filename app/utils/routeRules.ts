// Renderizado por ruta (CVC-72): las privadas, con datos del usuario, funcionan como SPA y no se indexan.
// Lo importa nuxt.config.ts, que no resuelve el alias @/: este archivo no importa nada de la app.

export const PRIVATE_PATHS = ['/coleccion', '/radar', '/comparar'] as const

export interface PrivateRouteRule {
  ssr: false
  robots: false
}

/** Cada ruta en cada idioma: el idioma por defecto va sin prefijo (/mercado) y el resto con prefijo (/en/mercado). */
export function localizedPaths(paths: readonly string[], localeCodes: readonly string[], defaultLocale: string): string[] {
  return localeCodes.flatMap((code) => paths.map((path) => (code === defaultLocale ? path : `/${code}${path}`)))
}

export function privateRouteRules(localeCodes: readonly string[], defaultLocale: string): Record<string, PrivateRouteRule> {
  return Object.fromEntries(
    localizedPaths(PRIVATE_PATHS, localeCodes, defaultLocale).map((path) => [path, { ssr: false, robots: false }]),
  )
}
