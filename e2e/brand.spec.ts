// Marca (CVC-75): KINGS CARDSAPP en la pestaña, el encabezado y el login; sin rastros del nombre anterior.
import { expect, test } from './fixtures'

test('la pestaña y el encabezado muestran KINGS CARDSAPP', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('KINGS CARDSAPP')
  await expect(page.getByRole('link', { name: /^KINGS CARDSAPP,/ }).first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/card\s?value/i)
})

test('el encabezado muestra el isotipo de la marca (CVC-76)', async ({ page }) => {
  await page.goto('/')
  const isotipo = page.locator('header').first().locator('img[src="/brand/isotipo-dark.svg"]')
  await expect(isotipo).toBeVisible()
  const loaded = await isotipo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
  expect(loaded).toBe(true)
})

test('el login muestra el isologo de la marca (CVC-76)', async ({ page }) => {
  await page.goto('/')
  await page.locator('header').first().getByRole('button', { name: 'Ingresar' }).click()
  const isologo = page.getByRole('dialog').getByRole('img', { name: 'KINGS CARDSAPP' })
  await expect(isologo).toBeVisible()
  const loaded = await isologo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
  expect(loaded).toBe(true)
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
