<script setup lang="ts">
import { useHead } from '#app'
import { useLocaleHead } from '#i18n'
import { watch } from 'vue'
import AuthModal from '@/components/auth/AuthModal.vue'
import BaseToastContainer from '@/components/base/BaseToastContainer.vue'
import AppTopNav from '@/components/layout/AppTopNav.vue'
import MarketPulseTicker from '@/components/layout/MarketPulseTicker.vue'
import MobileTabBar from '@/components/layout/MobileTabBar.vue'
import UniversalSearchModal from '@/components/search/UniversalSearchModal.vue'
import { useSearchShortcut } from '@/composables/useSearchShortcut'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

const preferences = usePreferencesStore()
useSearchShortcut()

// Tema e idioma en <html> vía useHead: el servidor ya los pinta en el HTML (sin tocar `document`).
// useLocaleHead suma el `lang` del idioma de la URL y los <link hreflang> a la misma página en los 6 idiomas.
const localeHead = useLocaleHead({ seo: true })
useHead({
  htmlAttrs: {
    class: () => (preferences.theme === 'dark' ? 'dark' : ''),
    lang: () => localeHead.value.htmlAttrs.lang,
  },
  link: () => localeHead.value.link,
  meta: () => localeHead.value.meta,
})

// useHead actualiza el DOM después del primer pintado; en el navegador se aplica también al instante
// para que el modo SPA no muestre un destello del tema claro.
if (import.meta.client) {
  watch(
    () => preferences.theme,
    (theme) => document.documentElement.classList.toggle('dark', theme === 'dark'),
    { immediate: true },
  )
}
</script>

<template>
  <AppTopNav />
  <MarketPulseTicker />
  <!-- En móvil se deja lugar abajo para que la barra fija no tape el final del contenido. -->
  <div class="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
    <slot />
  </div>
  <MobileTabBar />
  <UniversalSearchModal />
  <AuthModal />
  <BaseToastContainer />
</template>
