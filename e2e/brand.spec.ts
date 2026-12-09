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
