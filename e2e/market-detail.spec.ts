// Mercado → Detalle: cambiar disposición, entrar a una carta y usar el zoom.
import { expect, test } from '@playwright/test'

test('el mercado alterna Tabla y Galería', async ({ page }) => {
  await page.goto('/mercado')
  await page.getByRole('button', { name: 'Galería' }).click()
  await expect(page.getByRole('button', { name: 'Galería' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Tabla' }).click()
  await expect(page.getByRole('button', { name: 'Tabla' })).toHaveAttribute('aria-pressed', 'true')
})

test('desde el mercado se abre el detalle de una carta', async ({ page }) => {
  await page.goto('/mercado')
  await page.locator('a[href^="/cards/"]').first().click()
  await expect(page).toHaveURL(/\/cards\//)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText('Evolución de precio').first()).toBeVisible()
})

test('el detalle permite ampliar la foto y cerrarla', async ({ page }) => {
  await page.goto('/cards/messi-2014-prizm-world-cup-12')
  await page.getByRole('button', { name: /^Ampliar foto/ }).first().click()
  const zoom = page.getByRole('dialog')
  await expect(zoom).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(zoom).toBeHidden()
})
