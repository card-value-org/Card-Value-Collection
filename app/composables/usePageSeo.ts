import { useSeoMeta } from '#app'
import { toValue, type MaybeRefOrGetter } from 'vue'

export const BRAND_NAME = 'KINGS CARDSAPP'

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

  useSeoMeta({
    title: fullTitle,
    ogTitle: fullTitle,
    twitterTitle: fullTitle,
    description: text,
    ogDescription: text,
    twitterDescription: text,
    ogType: 'website',
    ogSiteName: BRAND_NAME,
    twitterCard: 'summary_large_image',
    ...(noindex ? { robots: 'noindex, nofollow' } : {}),
  })
}
