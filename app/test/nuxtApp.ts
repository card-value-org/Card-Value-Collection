import { ref, watch, type Ref } from 'vue'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { fr } from '@/i18n/fr'
import { ja } from '@/i18n/ja'
import { pt } from '@/i18n/pt'
import { zh } from '@/i18n/zh'
import type { Locale } from '@/types'

// Reemplazo de `#app` para Vitest (los unit tests corren sin Nuxt): solo lo que usa la app.

const dictionaries: Record<Locale, object> = { es, en, fr, pt, ja, zh }

/** Idioma activo de los tests; en la app lo define la URL. `setup.ts` lo vuelve a 'es' antes de cada test. */
export const testLocale = ref<Locale>('es')

function lookup(dictionary: object, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dictionary)
  return typeof value === 'string' ? value : undefined
}

const i18n = {
  locale: testLocale,
  t: (key: string): string => lookup(dictionaries[testLocale.value], key) ?? lookup(es, key) ?? key,
}

/** Simula una página que todavía se está hidratando; `finishTestHydration` dispara 'app:suspense:resolve'. */
export const testHydration = { isHydrating: false, pending: [] as Array<() => void> }

export function finishTestHydration(): void {
  testHydration.isHydrating = false
  for (const callback of testHydration.pending.splice(0)) callback()
}

export function useNuxtApp() {
  return {
    $i18n: i18n,
    isHydrating: testHydration.isHydrating,
    hooks: { hookOnce: (_name: 'app:suspense:resolve', callback: () => void) => testHydration.pending.push(callback) },
  }
}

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

export function useRuntimeConfig() {
  return { public: { i18n: { baseUrl: 'https://kings.test' } } }
}

/** Último objeto pasado a useSeoMeta, para revisar título, descripción y robots en los tests. */
export const testSeoMeta: { last: Record<string, unknown> | null } = { last: null }

export function useSeoMeta(input: Record<string, unknown>): void {
  testSeoMeta.last = input
}
