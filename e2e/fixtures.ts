// Con SSR el HTML se ve antes de que Vue tome el control de la página (hidratación) y un click en ese momento
// se pierde. Este `test` hace que page.goto y page.reload esperen además a que termine la hidratación,
// igual que `waitForHydration` de @nuxt/test-utils. Los E2E importan `test` y `expect` de acá.
import { test as base, type Page } from '@playwright/test'

export { expect } from '@playwright/test'

type NuxtWindow = { useNuxtApp?: () => { isHydrating?: boolean } }

export async function waitForHydration(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as unknown as NuxtWindow).useNuxtApp?.().isHydrating === false)
}

export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    const reload = page.reload.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      await waitForHydration(page)
      return response
    }
    page.reload = async (options) => {
      const response = await reload(options)
      await waitForHydration(page)
      return response
    }
    await use(page)
  },
})
