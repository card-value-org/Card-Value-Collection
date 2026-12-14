import { describe, expect, it } from 'vitest'
import { useI18n } from '@/composables/useI18n'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { fr } from '@/i18n/fr'
import { ja } from '@/i18n/ja'
import { pt } from '@/i18n/pt'
import { zh } from '@/i18n/zh'
import { testLocale } from '@/test/nuxtApp'

/** Lista plana de claves, ej. 'nav.market', para comparar diccionarios. */
function keys(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : keys(value as object, `${prefix}${key}.`),
  )
}

function values(node: object): string[] {
  return Object.values(node).flatMap((value) => (typeof value === 'string' ? [value] : values(value as object)))
}

describe('useI18n', () => {
  it('traduce según el idioma activo (en la app, el de la URL)', () => {
    const { t, locale } = useI18n()
    expect(t('nav.market')).toBe(es.nav.market)
    testLocale.value = 'en'
    expect(locale.value).toBe('en')
    expect(t('nav.market')).toBe(en.nav.market)
  })

  it.each([
    ['es', es],
    ['en', en],
    ['fr', fr],
    ['pt', pt],
    ['ja', ja],
    ['zh', zh],
  ])('el diccionario %s se exporta por defecto para la carga diferida de @nuxtjs/i18n', async (locale, dictionary) => {
    const module: { default: unknown } = await import(`@/i18n/${locale}.ts`)
    expect(module.default).toBe(dictionary)
  })

  it.each([
    ['en', en],
    ['fr', fr],
    ['pt', pt],
    ['ja', ja],
    ['zh', zh],
  ])('el diccionario %s tiene las mismas claves que es y ningún texto vacío', (_locale, dictionary) => {
    expect(keys(dictionary).sort()).toEqual(keys(es).sort())
    expect(values(dictionary).every((text) => text.trim().length > 0)).toBe(true)
  })

  it.each([
    ['es', es],
    ['en', en],
    ['fr', fr],
    ['pt', pt],
    ['ja', ja],
    ['zh', zh],
  ])('el diccionario %s usa la marca KINGS CARDSAPP y no el nombre anterior', (_locale, dictionary) => {
    const texts = values(dictionary)
    expect(texts.some((text) => /cards?value/i.test(text))).toBe(false)
    expect(texts.some((text) => /Kings Cards App|KingsCardsApp/i.test(text))).toBe(false)
    expect(dictionary.search.title).toContain('KINGS CARDSAPP')
  })
})
