<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { Plus } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useAuthStore } from '@/stores/useAuthStore'
import { WIDGET_META, useDashboardStore } from '@/stores/useDashboardStore'
import type { DashboardWidget } from '@/types'

// Catálogo de widgets: `button` es el botón dorado del encabezado; `tile` es la tarjeta punteada al final de la grilla.
withDefaults(defineProps<{ variant?: 'button' | 'tile' }>(), { variant: 'button' })
const { t } = useI18n()
const dashboard = useDashboardStore()
const auth = useAuthStore()
const { available } = storeToRefs(dashboard)

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const menuId = useId()

function onOutside(event: PointerEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

watch(open, async (isOpen) => {
  if (isOpen) {
    document.addEventListener('pointerdown', onOutside)
    await nextTick()
    root.value?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
  } else {
    document.removeEventListener('pointerdown', onOutside)
  }
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside))

function close(): void {
  open.value = false
  trigger.value?.focus()
}

function add(widget: DashboardWidget): void {
  close()
  auth.requireAuth(() => dashboard.addWidget(widget))
}
</script>

<template>
  <div ref="root" class="relative" :class="variant === 'tile' && 'h-full'" @keydown.esc="close">
    <button
      v-if="variant === 'button'"
      ref="trigger"
      type="button"
      class="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-canvas shadow-sm transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-controls="menuId"
      :disabled="available.length === 0"
      :title="available.length === 0 ? t('radar.allWidgetsAdded') : undefined"
      @click="open = !open"
    >
      <Plus class="h-4 w-4" aria-hidden="true" />
      {{ t('radar.addWidget') }}
    </button>
    <button
      v-else
      ref="trigger"
      type="button"
      class="flex h-full min-h-32 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line p-5 text-sm text-ink-muted transition-colors hover:border-brand hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-controls="menuId"
      @click="open = !open"
    >
      <Plus class="h-4 w-4" aria-hidden="true" />
      {{ t('radar.addWidgetHint') }}
    </button>

    <div
      v-show="open"
      :id="menuId"
      role="menu"
      :aria-label="t('radar.addWidget')"
      class="absolute z-50 mt-2 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-xl border border-line bg-canvas p-1.5 shadow-xl"
      :class="variant === 'button' ? 'right-0' : 'left-1/2 top-1/2 -translate-x-1/2'"
    >
      <button
        v-for="widget in available"
        :key="widget"
        type="button"
        role="menuitem"
        class="flex flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none"
        @click="add(widget)"
      >
        <span class="text-sm font-semibold text-ink-heading">{{ t(WIDGET_META[widget].titleKey) }}</span>
        <span class="text-xs text-ink-muted">{{ t(WIDGET_META[widget].descKey) }}</span>
      </button>
    </div>
  </div>
</template>
