<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import type { CarouselPanel } from '@/types'

// Carrusel de paneles (Figma · Detalle): uno visible con flechas y puntos; "+" fija el actual debajo y "×" lo devuelve.
// Cada panel se dibuja con el slot de su mismo `id`.
// `pinnable: false` oculta el botón "+" (carrusel simple, ej. gráficos del Comparador).
const props = withDefaults(defineProps<{ panels: CarouselPanel[]; label: string; pinnable?: boolean }>(), { pinnable: true })
defineSlots<Record<string, () => unknown>>()
const { t } = useI18n()

const pinnedIds = ref<string[]>([])
const current = ref(0)

const rotation = computed(() => props.panels.filter((panel) => !pinnedIds.value.includes(panel.id)))
const pinned = computed(() =>
  pinnedIds.value
    .map((id) => props.panels.find((panel) => panel.id === id))
    .filter((panel): panel is CarouselPanel => panel !== undefined),
)
const active = computed(() => rotation.value[current.value] ?? null)

// Si cambian los paneles (otra carta) o se fija el último, el índice vuelve a un valor válido.
watch(rotation, (list) => {
  if (current.value > list.length - 1) current.value = Math.max(list.length - 1, 0)
})

function go(step: number): void {
  const count = rotation.value.length
  if (count > 0) current.value = (current.value + step + count) % count
}

function pinActive(): void {
  if (active.value) pinnedIds.value = [...pinnedIds.value, active.value.id]
}

function unpin(id: string): void {
  pinnedIds.value = pinnedIds.value.filter((pinnedId) => pinnedId !== id)
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <section
      v-if="active"
      :aria-label="label"
      aria-roledescription="carousel"
      class="flex flex-col gap-3"
      @keydown.left.self.prevent="go(-1)"
      @keydown.right.self.prevent="go(1)"
    >
      <div :key="active.id" role="group" aria-roledescription="slide" :aria-label="active.title" class="min-w-0">
        <slot :name="active.id" />
      </div>

      <div v-if="rotation.length > 1" class="flex items-center justify-center gap-3">
        <button
          type="button"
          class="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :aria-label="t('actions.previous')"
          @click="go(-1)"
        >
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
        </button>
        <div class="flex items-center gap-1.5">
          <button
            v-for="(panel, index) in rotation"
            :key="panel.id"
            type="button"
            class="h-2 rounded-full transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            :class="index === current ? 'w-6 bg-brand' : 'w-2 bg-line hover:bg-ink-muted'"
            :aria-label="panel.title"
            :aria-current="index === current"
            :title="panel.title"
            @click="current = index"
          />
        </div>
        <button
          type="button"
          class="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :aria-label="t('actions.next')"
          @click="go(1)"
        >
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p class="sr-only" aria-live="polite">{{ active.title }}</p>

      <button
        v-if="pinnable"
        type="button"
        class="mx-auto grid h-10 w-10 place-items-center rounded-full bg-brand text-canvas shadow-md transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :aria-label="`${t('actions.pin')}: ${active.title}`"
        :title="t('actions.pin')"
        @click="pinActive"
      >
        <Plus class="h-5 w-5" aria-hidden="true" />
      </button>
    </section>

    <div v-for="panel in pinned" :key="panel.id" class="relative min-w-0">
      <slot :name="panel.id" />
      <button
        type="button"
        class="absolute -right-2 -top-2 z-10 grid h-7 w-7 place-items-center rounded-full border border-line bg-canvas text-ink-muted shadow-sm transition-colors hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :aria-label="`${t('actions.unpin')}: ${panel.title}`"
        :title="t('actions.unpin')"
        @click="unpin(panel.id)"
      >
        <X class="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
