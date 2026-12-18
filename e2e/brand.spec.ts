// Marca (CVC-75): KINGS CARDSAPP en la pestaña, el encabezado y el login; sin rastros del nombre anterior.
import { expect, test } from './fixtures'

test('la pestaña y el encabezado muestran KINGS CARDSAPP', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('KINGS CARDSAPP')
  await expect(page.getByRole('link', { name: /^KINGS CARDSAPP,/ }).first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/card\s?value/i)
})

test.describe('favicon, manifest e imagen para compartir (CVC-77)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Pedidos HTTP: alcanza con un proyecto.')
  })

  test('los íconos del <head> y del manifest existen y son imágenes', async ({ page, request }) => {
    await page.goto('/')
    const icons = await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
    expect(icons).toEqual(['/favicon-32.png', '/favicon-64.png', '/favicon.svg', '/apple-touch-icon.png'])

    const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href')
    const response = await request.get(manifestUrl!)
    expect(response.status()).toBe(200)
    const manifest = await response.json()
    expect(manifest.name).toBe('KINGS CARDSAPP')
    expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(true)

    for (const url of [...icons, ...manifest.icons.map((icon: { src: string }) => icon.src)]) {
      const icon = await request.get(url)
      expect(icon.status(), url).toBe(200)
      expect(icon.headers()['content-type'], url).toMatch(/^image\//)
    }
  })

  test('las páginas públicas traen la imagen para compartir con URL completa', async ({ request }) => {
    for (const path of ['/', '/en/mercado']) {
      const body = await (await request.get(path, { headers: { Accept: 'text/html' } })).text()
      expect(body, path).toMatch(/property="og:image" content="https?:\/\/[^"]+\/og-image\.jpg"/)
      expect(body, path).toMatch(/name="twitter:image" content="https?:\/\/[^"]+\/og-image\.jpg"/)
    }
    const image = await request.get('/og-image.jpg')
    expect(image.status()).toBe(200)
    expect(image.headers()['content-type']).toBe('image/jpeg')
  })
})

test('ninguna página pública muestra el nombre anterior', async ({ page }) => {
  for (const path of ['/mercado', '/checklists', '/en/mercado']) {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('body')).not.toContainText(/card\s?value/i)
  }
})

test('el encabezado con el nombre nuevo no genera scroll horizontal en móviles chicos', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'El wordmark se achica solo en móvil.')
  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 844 })
    for (const path of ['/', '/mercado']) {
      await page.goto(path)
      await expect(page.getByRole('link', { name: /^KINGS CARDSAPP,/ }).first()).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `${path} a ${width}px`).toBeLessThanOrEqual(0)
    }
  }
})

test('en móvil los botones de ícono del encabezado y del buscador de Inicio son redondos', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'En escritorio estos botones muestran texto.')
  await page.goto('/')
  const header = page.locator('header').first()
  const searchBar = page.locator('main form').first()
  const buttons = [
    header.getByRole('button', { name: 'Buscar · Foto' }),
    header.getByRole('button', { name: 'Idioma y moneda' }),
    header.getByRole('button', { name: 'Ingresar' }),
    searchBar.getByRole('button', { name: 'Subir foto / imagen' }),
    searchBar.getByRole('button', { name: 'Buscar', exact: true }),
  ]
  for (const button of buttons) {
    const box = await button.boundingBox()
    expect(box, 'el botón debe estar visible').not.toBeNull()
    expect(Math.abs(box!.width - box!.height), `ancho y alto iguales (${box!.width}x${box!.height})`).toBeLessThanOrEqual(1)
    expect(box!.width).toBeGreaterThanOrEqual(36)
  }
})
