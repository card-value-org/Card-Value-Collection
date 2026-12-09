// Buscador Universal: abrir desde el Inicio, buscar por jugador e ir al detalle.
import { expect, test } from '@playwright/test'

test('buscar un jugador abre el detalle de la carta', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('search').getByRole('searchbox').fill('Messi')
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'Buscador universal · KINGS CARDSAPP' })
  await expect(dialog).toBeVisible()
  const firstResult = dialog.getByRole('link').filter({ hasText: 'Messi' }).first()
  await expect(firstResult).toBeVisible()
  await firstResult.click()

  await expect(page).toHaveURL(/\/cards\//)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Messi')
})

test('el botón de búsqueda del menú abre el buscador y Esc lo cierra', async ({ page }) => {
  await page.goto('/')
  await page.locator('header button[aria-haspopup="dialog"]').first().click()
  const dialog = page.getByRole('dialog', { name: 'Buscador universal · KINGS CARDSAPP' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
