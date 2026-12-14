// i18n (CVC-71): español sin prefijo y el resto de los idiomas con prefijo en la URL (/en/mercado).
import { expect, test } from '@playwright/test'

test('cambiar a English lleva a /en/... y traduce la página', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'El selector de idioma separado está en la barra de escritorio.')
  await page.goto('/mercado')
  await page.getByRole('button', { name: 'Idioma' }).click()
  await page.getByRole('option', { name: /EN/ }).click()

  await expect(page).toHaveURL(/\/en\/mercado$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Price index & real sales' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
})

test('/ja/mercado abierto directo se ve en japonés y sus links mantienen el idioma', async ({ page }) => {
  await page.goto('/ja/mercado')
  await expect(page.getByRole('heading', { level: 1, name: '価格指数と実際の販売' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP')
  await expect(page.locator('a[href^="/ja/cards/"]').first()).toBeAttached()
})

test('la portada recuerda el idioma elegido (cookie cvc-locale)', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'cvc-locale', value: 'en', url: baseURL ?? '' }])
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
})

test('cada página publica sus versiones en los 6 idiomas (hreflang)', async ({ page }) => {
  await page.goto('/mercado')
  for (const locale of ['es', 'en', 'fr', 'pt', 'ja', 'zh']) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${locale}"]`)).toHaveCount(1)
  }
})
