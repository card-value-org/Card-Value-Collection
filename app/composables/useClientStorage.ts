// localStorage solo existe en el navegador: en el servidor (SSR) se lee vacío y no se escribe nada.
// Los stores que lo usan marcan su estado con `skipHydrate` para que el cliente no lo pise con el del servidor.

export function readStorage(key: string): string | null {
  return import.meta.client ? localStorage.getItem(key) : null
}

export function writeStorage(key: string, value: string): void {
  if (import.meta.client) localStorage.setItem(key, value)
}

export function removeStorage(key: string): void {
  if (import.meta.client) localStorage.removeItem(key)
}
