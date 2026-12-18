import { useRuntimeConfig, useSeoMeta } from '#app'
import { toValue, type MaybeRefOrGetter } from 'vue'

export const BRAND_NAME = 'KINGS CARDSAPP'
const SHARE_IMAGE = '/og-image.jpg'

interface PageSeoOptions {
  /** Título propio de la página; sin título queda solo la marca (Inicio). */
  title?: MaybeRefOrGetter<string | null | undefined>
  description: MaybeRefOrGetter<string>
  /** Páginas privadas o inexistentes: que los buscadores no las indexen. */
  noindex?: boolean
}

// Título, descripción y Open Graph de cada página en el idioma activo (CVC-72).
// canonical, og:url, og:locale y hreflang los agrega i18n en el layout (useLocaleHead).
export function usePageSeo({ title, description, noindex = false }: PageSeoOptions): void {
  const fullTitle = (): string => {
    const page = toValue(title)
    return page ? `${page} · ${BRAND_NAME}` : BRAND_NAME
  }
  const text = (): string => toValue(description)
  // WhatsApp y las redes piden la URL completa de la imagen, no una ruta relativa.
  const shareImage = new URL(SHARE_IMAGE, useRuntimeConfig().public.i18n.baseUrl).href

  useSeoMeta({
    title: fullTitle,
    ogTitle: fullTitle,
    twitterTitle: fullTitle,
    description: text,
    ogDescription: text,
    twitterDescription: text,
    ogType: 'website',
    ogSiteName: BRAND_NAME,
    ogImage: shareImage,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: BRAND_NAME,
    twitterCard: 'summary_large_image',
    twitterImage: shareImage,
    twitterImageAlt: BRAND_NAME,
    ...(noindex ? { robots: 'noindex, nofollow' } : {}),
  })
}
