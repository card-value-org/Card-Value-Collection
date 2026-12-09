import { useHead, useNuxtApp, useRuntimeConfig } from '#app'
import { useLocalePath } from '#i18n'
import { toValue, type MaybeRefOrGetter } from 'vue'
import { BRAND_NAME } from '@/composables/usePageSeo'

// Datos estructurados WebSite (JSON-LD) para la portada: nombre, URL e idioma del sitio para los buscadores.
export function useWebsiteJsonLd(description: MaybeRefOrGetter<string>): void {
  const baseUrl = useRuntimeConfig().public.i18n.baseUrl
  const i18n = useNuxtApp().$i18n
  const localePath = useLocalePath()

  useHead({
    script: [
      {
        key: 'website-jsonld',
        type: 'application/ld+json',
        // Se escapa "<" para que ningún texto pueda cerrar la etiqueta <script>.
        innerHTML: () =>
          JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: BRAND_NAME,
            alternateName: 'Kings CardsApp',
            url: new URL(localePath('/'), baseUrl).href,
            inLanguage: i18n.localeProperties.value.language,
            description: toValue(description),
          }).replace(/</g, '\\u003c'),
      },
    ],
  })
}
