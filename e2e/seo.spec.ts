// SSR por ruta y SEO base (CVC-72): HTML con contenido sin JavaScript, privadas en modo SPA con noindex,
// sitemap, robots.txt, página 404 con i18n y datos estructurados.
import { expect, test } from './fixtures'

const html = { Accept: 'text/html' }

test.describe('HTML del servidor (sin JavaScript)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Pedidos HTTP: alcanza con un proyecto.')
  })

  for (const { path, heading } of [
    { path: '/', heading: 'El valor real de cada carta en tu colección.' },
    { path: '/en', heading: 'The real value of every card in your collection.' },
    { path: '/mercado', heading: 'Índice de precios &amp; ventas reales' },
    { path: '/checklists', heading: 'Sets &amp; Checklists Oficiales' },
    { path: '/cards/messi-2014-prizm-world-cup-12', heading: 'Lionel Messi' },
  ]) {
    test(`${path} trae el contenido principal en el HTML`, async ({ request }) => {
      const response = await request.get(path, { headers: html })
      expect(response.status()).toBe(200)
      const body = await response.text()
      expect(body).toContain('data-ssr="true"')
      expect(body).toMatch(new RegExp(`<h1[^>]*>\\s*${heading}`))
      expect(body).toMatch(/<title>[^<]*KINGS CARDSAPP<\/title>/)
      expect(body).toContain('<link id="i18n-can" rel="canonical"')
      expect(body).toContain('property="og:description"')
    })
  }

  for (const path of ['/coleccion', '/en/radar', '/comparar']) {
    test(`${path} es privada: modo SPA y noindex`, async ({ request }) => {
      const response = await request.get(path, { headers: html })
      expect(response.status()).toBe(200)
      expect(response.headers()['x-robots-tag']).toContain('noindex')
      const body = await response.text()
      expect(body).toContain('data-ssr="false"')
      expect(body).not.toMatch(/<h1/)
    })
  }

  test('/sitemap.xml lista las públicas en los 6 idiomas y no las privadas', async ({ request }) => {
    const response = await request.get('/sitemap.xml')
    expect(response.status()).toBe(200)
    const body = await response.text()
    for (const path of ['/mercado', '/en/mercado', '/fr/checklists', '/ja/cards/messi-2014-prizm-world-cup-12']) {
      expect(body).toContain(`${path}</loc>`)
    }
    expect(body).toContain('hreflang="pt-BR"')
    expect(body).not.toMatch(/coleccion|radar|comparar/)
  })

  test('/robots.txt permite indexar y apunta al sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text()
    expect(body).toContain('User-agent: *')
    expect(body).toMatch(/Sitemap: .*\/sitemap\.xml/)
  })

  test('Inicio publica los datos estructurados WebSite', async ({ request }) => {
    const body = await (await request.get('/en', { headers: html })).text()
    const jsonLd = body.match(/<script type="application\/ld\+json"[^>]*>([^<]*)<\/script>/)?.[1]
    expect(jsonLd).toBeDefined()
    expect(JSON.parse(jsonLd ?? '{}')).toMatchObject({ '@type': 'WebSite', name: 'KINGS CARDSAPP', inLanguage: 'en-US' })
  })

  test('una ruta inexistente responde 404 con la página traducida y noindex', async ({ request }) => {
    const response = await request.get('/en/no-existe', { headers: html })
    expect(response.status()).toBe(404)
    const body = await response.text()
    expect(body).toMatch(/<h1[^>]*>\s*Page not found/)
    expect(body).toContain('<meta name="robots" content="noindex, nofollow">')
  })

  test('una carta inexistente responde 404 (se sigue viendo el aviso de siempre)', async ({ request }) => {
    const response = await request.get('/cards/no-existe', { headers: html })
    expect(response.status()).toBe(404)
  })
})

test('en una privada el navegador agrega el noindex y el título de la página', async ({ page }) => {
  await page.goto('/coleccion')
  await expect(page.getByRole('heading', { level: 1, name: 'Colección de fútbol' })).toBeVisible()
  await expect(page).toHaveTitle('Mi colección · KINGS CARDSAPP')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
})

test('la 404 lleva de vuelta al inicio en el mismo idioma', async ({ page }) => {
  await page.goto('/en/no-existe')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to home' }).click()
  await expect(page).toHaveURL(/\/en$/)
  await expect(page.getByRole('heading', { level: 1, name: 'The real value of every card in your collection.' })).toBeVisible()
})

test('Checklists recuerda el set elegido al recargar, ya desde el servidor', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'El flujo del selector se prueba en escritorio.')
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/checklists')
  await page.context().addCookies([{ name: 'cvc-checklist-set', value: 'topps-chrome-ucc-2324', url: page.url() }])
  const response = await page.request.get('/checklists', { headers: html })
  expect(await response.text()).toContain('Jude Bellingham')
  await page.reload()
  await expect(page.getByText('Jude Bellingham').first()).toBeVisible()
  expect(errors.filter((text) => /hydrat|mismatch/i.test(text))).toEqual([])
})
