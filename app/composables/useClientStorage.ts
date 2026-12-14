import { useNuxtApp } from '#app'

// localStorage solo existe en el navegador: en el servidor (SSR) se lee vacío y no se escribe nada.
// Los stores que lo usan marcan su estado con `skipHydrate` para que el cliente no lo pise con el del servidor.
// Si ese estado se ve en una página con SSR, se lee recién con `onClientHydrated` (si no, el HTML no coincide).

export function readStorage(key: string): string | null {
  return import.meta.client ? localStorage.getItem(key) : null
}

export function writeStorage(key: string, value: string): void {
  if (import.meta.client) localStorage.setItem(key, value)
}

export function removeStorage(key: string): void {
  if (import.meta.client) localStorage.removeItem(key)
}

/**
 * Corre `callback` en el navegador cuando la página ya terminó de hidratarse (o enseguida si ya lo estaba).
 * Sirve para aplicar datos de localStorage en páginas con SSR sin que el HTML del servidor y el del cliente difieran.
 */
export function onClientHydrated(callback: () => void): void {
  if (!import.meta.client) return
  const nuxtApp = useNuxtApp()
  if (nuxtApp.isHydrating) nuxtApp.hooks.hookOnce('app:suspense:resolve', callback)
  else callback()
}
