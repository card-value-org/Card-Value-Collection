// Login / Guest: validación de email, crear cuenta, cerrar sesión y gating de acciones de guardado.
import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const authDialog = (page: Page) => page.getByRole('dialog', { name: 'Ingresar o crear cuenta' })

test('el email inválido muestra error y uno válido inicia sesión', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ingresar' }).first().click()
  const dialog = authDialog(page)
  await expect(dialog).toBeVisible()

  await dialog.getByLabel('Email').fill('no-es-email')
  await dialog.getByLabel('Contraseña').fill('12345678')
  await dialog.getByRole('button', { name: 'Ingresar', exact: true }).last().click()
  await expect(dialog.getByText('Ingresá un email válido.')).toBeVisible()

  await dialog.getByLabel('Email').fill('demo@kingscardsapp.test')
  await dialog.getByRole('button', { name: 'Ingresar', exact: true }).last().click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: /^Mi cuenta:/ })).toBeVisible()
})

test('crear cuenta y cerrar sesión vuelve a modo Invitado', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ingresar' }).first().click()
  const dialog = authDialog(page)
  await dialog.getByRole('tab', { name: 'Crear cuenta' }).click()
  await dialog.getByLabel('Nombre').fill('Franco')
  await dialog.getByLabel('Email').fill('franco@kingscardsapp.test')
  await dialog.getByLabel('Contraseña').fill('12345678')
  await dialog.getByRole('button', { name: 'Crear cuenta' }).last().click()
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'Mi cuenta: Franco' }).click()
  await page.getByRole('menuitem', { name: 'Cerrar sesión' }).or(page.getByRole('button', { name: 'Cerrar sesión' })).click()
  await expect(page.getByRole('button', { name: 'Ingresar' }).first()).toBeVisible()
})

test('un Invitado que intenta agregar a Mi Colección ve el aviso de login y la acción sigue tras ingresar', async ({ page }) => {
  await page.goto('/coleccion')
  await page.getByRole('button', { name: 'Agregar' }).first().click()

  const dialog = authDialog(page)
  await expect(dialog.getByText('Iniciá sesión para guardar')).toBeVisible()
  await dialog.getByRole('button', { name: 'Continuar con Google' }).click()
  await expect(dialog).toBeHidden()

  await expect(page.getByRole('dialog').filter({ hasText: 'Agregar a Mi Colección' })).toBeVisible()
})

test('un Invitado puede seguir explorando sin cuenta', async ({ page }) => {
  await page.goto('/coleccion')
  await page.getByRole('button', { name: 'Agregar' }).first().click()
  const dialog = authDialog(page)
  await dialog.getByRole('button', { name: 'Continuar como Invitado' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { level: 1, name: 'Colección de fútbol' })).toBeVisible()
})

test('un Invitado que agrega un widget en Radar ve el aviso de login', async ({ page }) => {
  await page.goto('/radar')
  await page.getByRole('button', { name: 'Agregar widget' }).first().click()
  const menuItem = page.getByRole('menuitem').first()
  if (await menuItem.isVisible().catch(() => false)) await menuItem.click()
  await expect(authDialog(page).getByText('Iniciá sesión para guardar')).toBeVisible()
})
