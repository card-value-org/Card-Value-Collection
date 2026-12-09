<script setup lang="ts">
import { clearError, type NuxtError } from '#app'
import { NuxtLayout } from '#components'
import { useLocalePath } from '#i18n'
import { computed } from 'vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'

// Página de error (CVC-72): 404 y errores inesperados, dentro del layout de siempre y en el idioma de la URL.
const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()

const notFound = computed(() => props.error.statusCode === 404)
const title = computed(() => t(notFound.value ? 'errors.notFoundTitle' : 'errors.genericTitle'))
const message = computed(() => t(notFound.value ? 'errors.notFoundText' : 'errors.genericText'))

usePageSeo({ title, description: message, noindex: true })

// Salir de la página de error requiere limpiar el error; un link común dejaría la misma pantalla.
function goHome(): void {
  clearError({ redirect: localePath('/') })
}
</script>

<template>
  <NuxtLayout>
    <main class="flex justify-center px-4 pb-16 pt-10 md:px-8 lg:pt-16">
      <div class="flex w-full max-w-6xl flex-col items-center gap-2 text-center">
        <p class="text-xs font-bold uppercase tracking-widest text-ink-muted tabular-nums">{{ error.statusCode }}</p>
        <h1 class="font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ title }}</h1>
        <BaseEmptyState :message="message">
          <template #cta>
            <button
              type="button"
              class="cursor-pointer rounded-lg border border-brand px-3 py-1.5 text-sm font-bold text-brand transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              @click="goHome"
            >
              {{ t('errors.backHome') }}
            </button>
          </template>
        </BaseEmptyState>
      </div>
    </main>
  </NuxtLayout>
</template>
