import { defineNuxtRouteMiddleware, navigateTo, useCookie, useState } from '#app'
import { useLocalePath } from '#i18n'
import { LOCALES } from '@/i18n/locales'

// Al entrar a la portada en español (/), si el usuario eligió otro idioma antes, se lo lleva a su portada (/en).
// Solo en la primera carga (con SSR la decide el servidor): navegar dentro de la app nunca cambia el idioma solo.
export default defineNuxtRouteMiddleware((to) => {
  const checked = useState('locale-preference-checked', () => false)
  if (checked.value) return
  checked.value = true
  if (to.path !== '/') return

  const saved = useCookie<string | null>('cvc-locale').value
  const locale = LOCALES.find((code) => code === saved)
  if (locale && locale !== 'es') return navigateTo(useLocalePath()('/', locale))
})
