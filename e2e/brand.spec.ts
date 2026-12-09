// Marca (CVC-75): KINGS CARDSAPP en la pestaña, el encabezado y el login; sin rastros del nombre anterior.
import { expect, test } from '@playwright/test'

test('la pestaña y el encabezado muestran KINGS CARDSAPP', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('KINGS CARDSAPP')
  await expect(page.getByRole('link', { name: /^KINGS CARDSAPP,/ }).first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/card\s?value/i)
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
