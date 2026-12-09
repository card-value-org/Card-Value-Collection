<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight, Camera, Search } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useSearchStore } from '@/stores/useSearchStore'

// Buscador de portada: abre el Buscador Universal con el texto escrito o directo en la pestaña de foto.
// Desktop = Figma "Opción 1" (chip Foto + Buscar →). Tablet/móvil = "Opción 3" (📷 + flecha redonda) y placeholder corto.
const searchStore = useSearchStore()
const { t } = useI18n()

const query = ref('')
// matchMedia solo existe en el navegador: se consulta al montar (en el servidor se asume desktop).
const isDesktop = ref(true)
let desktop: MediaQueryList | undefined
const onMediaChange = (event: MediaQueryListEvent) => (isDesktop.value = event.matches)
onMounted(() => {
  desktop = window.matchMedia('(min-width: 1024px)')
  isDesktop.value = desktop.matches
  desktop.addEventListener('change', onMediaChange)
})
onBeforeUnmount(() => desktop?.removeEventListener('change', onMediaChange))

function search() {
  searchStore.open(query.value.trim())
  query.value = ''
}
</script>

<template>
  <form
    role="search"
    class="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-4 pr-1.5 shadow-sm transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30"
    @submit.prevent="search"
  >
    <Search class="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
    <label class="min-w-0 flex-1">
      <span class="sr-only">{{ t('home.searchLabel') }}</span>
      <input
        v-model="query"
        type="search"
        :placeholder="isDesktop ? t('home.searchPlaceholder') : t('home.searchPlaceholderShort')"
        class="w-full bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none md:text-base"
      />
    </label>

    <button
      type="button"
      class="inline-flex shrink-0 items-center gap-1.5 rounded-full text-xs font-bold text-brand-crimson-text transition-colors hover:bg-brand-crimson-soft h-10 w-10 justify-center lg:h-auto lg:w-auto lg:justify-start lg:bg-brand-crimson-soft lg:px-3.5 lg:py-2"
      :aria-label="t('home.uploadPhoto')"
      @click="searchStore.open('', 'photo')"
    >
      <Camera class="h-4 w-4" aria-hidden="true" />
      <span class="hidden lg:inline">{{ t('home.photo') }}</span>
    </button>
    <button
      type="submit"
      class="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand w-10 lg:w-auto lg:px-5"
      :aria-label="t('actions.search')"
    >
      <span class="hidden lg:inline">{{ t('actions.search') }}</span>
      <ArrowRight class="h-4 w-4" aria-hidden="true" />
    </button>
  </form>
</template>
