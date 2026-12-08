// Smoke E2E: cada vista principal carga con su título y sin scroll horizontal.
import { expect, test } from '@playwright/test'

const views = [
  { path: '/mercado', heading: 'Índice de precios & ventas reales' },
  { path: '/coleccion', heading: 'Colección de fútbol' },
  { path: '/checklists', heading: 'Sets & Checklists Oficiales' },
  { path: '/radar', heading: 'Dashboard' },
  { path: '/comparar', heading: 'Comparador de Cartas Lado a Lado' },
]

test('Inicio muestra el hero y el acceso al mercado', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByText('Últimas ventas verificadas')).toBeVisible()
})

for (const view of views) {
  test(`la vista ${view.path} carga sin scroll horizontal`, async ({ page }) => {
    await page.goto(view.path)
    await expect(page.getByRole('heading', { level: 1, name: view.heading })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}
