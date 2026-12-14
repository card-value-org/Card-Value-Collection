// Migración a Nuxt (CVC-73): sin errores de consola ni de hidratación, rutas por idioma en los 6 idiomas,
// privadas en modo SPA, sin scroll horizontal e Inicio sin scrollbar vertical en 1440×760.
import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const LOCALES = [
  { prefix: '', lang: 'es-ES', market: 'Índice de precios & ventas reales' },
  { prefix: '/en', lang: 'en-US', market: 'Price index & real sales' },
  { prefix: '/fr', lang: 'fr-FR' },
  { prefix: '/pt', lang: 'pt-BR' },
  { prefix: '/ja', lang: 'ja-JP', market: '価格指数と実際の販売' },
  { prefix: '/zh', lang: 'zh-CN' },
]
const PUBLIC_PATHS = ['/', '/mercado', '/checklists', '/cards/messi-2014-prizm-world-cup-12']
const PRIVATE_PATHS = ['/coleccion', '/radar', '/comparar']

function localized(prefix: string, path: string): string {
  return path === '/' ? prefix || '/' : `${prefix}${path}`
}

/** Junta los errores de consola y de la página (incluido "Hydration completed but contains mismatches"). */
function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' || /hydrat/i.test(message.text())) errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

test.describe('6 idiomas', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Recorre los 6 idiomas una sola vez.')
  })

  for (const { prefix, lang } of LOCALES) {
    test(`${prefix || '/ (es)'}: páginas públicas sin errores de consola ni de hidratación`, async ({ page }) => {
      const errors = collectErrors(page)
      for (const path of PUBLIC_PATHS) {
        await page.goto(localized(prefix, path))
        await expect(page.locator('h1').first()).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
      }
      expect(errors).toEqual([])
    })

    test(`${prefix || '/ (es)'}: las privadas funcionan como SPA, con noindex y sin errores`, async ({ page, request }) => {
      const errors = collectErrors(page)
      for (const path of PRIVATE_PATHS) {
        const url = localized(prefix, path)
        const response = await request.get(url, { headers: { Accept: 'text/html' } })
        expect(await response.text()).toContain('data-ssr="false"')
        expect(response.headers()['x-robots-tag']).toContain('noindex')

        await page.goto(url)
        await expect(page.locator('h1').first()).toBeVisible()
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
      }
      expect(errors).toEqual([])
    })
  }

  for (const prefix of ['', '/en']) {
    test(`${prefix || '/ (es)'}: con sesión, marcas y preferencias guardadas tampoco hay errores de hidratación`, async ({ page, baseURL }) => {
      await page.context().addCookies(
        [
          ['cvc-theme', 'dark'],
          ['cvc-currency', 'EUR'],
          ['cvc-checklist-set', 'topps-chrome-ucc-2324'],
          ['cvc-checklist-filter', 'missing'],
        ].map(([name, value]) => ({ name: name!, value: value!, url: baseURL! })),
      )
      await page.addInitScript(() => {
        localStorage.setItem('cvc-auth-user', JSON.stringify({ name: 'Ana Test', email: 'ana@kingscardsapp.test', provider: 'email' }))
        localStorage.setItem('cvc-checklist-owned', '[]')
        localStorage.setItem('cvc-collection', '[]')
      })
      const errors = collectErrors(page)
      for (const path of PUBLIC_PATHS) {
        await page.goto(localized(prefix, path))
        await expect(page.locator('h1').first()).toBeVisible()
      }
      await expect(page.getByRole('button', { name: /Ana Test/ })).toBeVisible()
      expect(errors).toEqual([])
    })
  }

  for (const { prefix, market } of LOCALES.filter((locale) => locale.market)) {
    test(`${prefix || '/ (es)'}: el Mercado sale traducido desde el servidor y sus links mantienen el idioma`, async ({ request, page }) => {
      const body = await (await request.get(`${prefix}/mercado`, { headers: { Accept: 'text/html' } })).text()
      expect(body).toContain(market!.replaceAll('&', '&amp;'))

      await page.goto(`${prefix}/mercado`)
      const cardLink = page.locator(`a[href^="${prefix}/cards/"]`).first()
      await expect(cardLink).toBeAttached()
    })
  }
})

test.describe('sin scroll horizontal', () => {
  for (const { prefix } of LOCALES) {
    test(`${prefix || '/ (es)'}: ninguna página se sale del ancho`, async ({ page }) => {
      for (const path of [...PUBLIC_PATHS, ...PRIVATE_PATHS]) {
        await page.goto(localized(prefix, path))
        await expect(page.locator('h1').first()).toBeVisible()
        expect(await horizontalOverflow(page), `${localized(prefix, path)}`).toBeLessThanOrEqual(0)
      }
    })
  }
})

test.describe('Inicio en 1440×760', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Regla de escritorio (Design-First Gate #5).')
  })

  for (const theme of ['light', 'dark']) {
    test(`entra sin scrollbar vertical en ${theme === 'dark' ? 'Dark Gold' : 'Light'}`, async ({ page, baseURL }) => {
      await page.context().addCookies([{ name: 'cvc-theme', value: theme, url: baseURL! }])
      await page.setViewportSize({ width: 1440, height: 760 })
      await page.goto('/')
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark).*$/)
      await expect(page.locator('h1')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})
