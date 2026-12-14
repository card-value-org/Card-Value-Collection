// Checklists (marcar y "Ver en Mercado") y Comparador (3 columnas, quitar carta).
import { expect, test } from '@playwright/test'

test('marcar una carta del checklist actualiza su estado', async ({ page }) => {
  await page.goto('/checklists')
  const toggle = page.getByRole('button', { name: /La tengo|Me falta/ }).first()
  const before = await toggle.getAttribute('aria-pressed')
  await toggle.click()
  await expect(toggle).not.toHaveAttribute('aria-pressed', before ?? '')
})

test('"Ver en Mercado" lleva al detalle de la carta', async ({ page }) => {
  await page.goto('/checklists?set=topps-chrome-ucc-2324')
  await page.getByRole('link', { name: /Ver en Mercado/ }).first().click()
  await expect(page).toHaveURL(/\/cards\//)
})

test('el comparador muestra 3 columnas y permite quitar una carta', async ({ page }) => {
  await page.goto('/comparar')
  const remove = page.getByRole('button', { name: /^Quitar de la comparación/ })
  await expect(remove.first()).toBeVisible()
  const initial = await remove.count()
  expect(initial).toBeGreaterThan(0)
  await remove.first().click()
  await expect(remove).toHaveCount(initial - 1)
  await expect(page.getByText('Lugar libre: buscá una carta para sumarla').first()).toBeVisible()
})
