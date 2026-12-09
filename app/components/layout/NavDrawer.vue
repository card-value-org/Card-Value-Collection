<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { X } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useSectionLink } from '@/composables/useSectionLink'
import { navItems } from '@/data/navigation'

// Menú hamburguesa de tablet (md–lg): panel lateral con todas las secciones, en un <dialog> nativo.
const route = useRoute()
const { t } = useI18n()
const { linkTo, onSectionClick } = useSectionLink()

const dialog = ref<HTMLDialogElement | null>(null)
const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))

function open(): void {
  dialog.value?.showModal()
}

function close(): void {
  dialog.value?.close()
}

watch(() => route.fullPath, close)

// Click en el fondo oscuro (fuera del panel) cierra el menú.
function onDialogClick(event: MouseEvent): void {
  if (event.target === dialog.value) close()
}

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="t('topNav.mainNav')"
    class="m-0 h-full max-h-none w-[min(20rem,85vw)] border-r border-line bg-canvas p-0 text-ink backdrop:bg-ink-heading/60"
    @click="onDialogClick"
  >
    <nav class="flex h-full flex-col gap-2 p-5">
      <div class="mb-2 flex items-center justify-between">
        <p class="font-display text-xl font-bold text-ink-heading">{{ t('topNav.navigation') }}</p>
        <button
          type="button"
          class="rounded-full p-2 text-ink-muted hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :aria-label="t('topNav.closeMenu')"
          @click="close"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <ul class="flex flex-col gap-1">
        <li v-for="item in navItems" :key="item.id">
          <RouterLink
            :to="linkTo(item.to)"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            class="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors hover:bg-subtle hover:no-underline"
            :class="isActive(item.to) ? 'bg-subtle text-ink-heading' : 'text-ink'"
            @click="onSectionClick(item.to)"
          >
            <component :is="item.icon" class="h-4 w-4" aria-hidden="true" />
            {{ t(item.labelKey) }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </dialog>
</template>
