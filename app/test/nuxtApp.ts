import { ref, watch, type Ref } from 'vue'

// Reemplazo de `#app` para Vitest (los unit tests corren sin Nuxt): solo lo que usa la app.

function readCookie(name: string): string | null {
  const match = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

export function useCookie<T extends string | null>(name: string, options: { default?: () => T } = {}): Ref<T> {
  const cookie = ref((readCookie(name) ?? options.default?.() ?? null) as T) as Ref<T>
  watch(
    cookie,
    (value) => {
      document.cookie =
        value === null ? `${name}=; max-age=0; path=/` : `${name}=${encodeURIComponent(value)}; path=/`
    },
    { flush: 'sync' },
  )
  return cookie
}

export function useHead(): void {}
