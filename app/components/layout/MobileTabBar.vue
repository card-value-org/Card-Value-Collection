<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Ellipsis } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useSectionLink } from '@/composables/useSectionLink'
import { mobilePrimaryNavIds, navItems } from '@/data/navigation'

// Barra inferior solo en móvil (< md), adaptada de Figma 03 · Mobile App: 3 secciones + "Más".
const route = useRoute()
const { t } = useI18n()
const { linkTo, onSectionClick } = useSectionLink()

const primaryItems = navItems.filter((item) => mobilePrimaryNavIds.includes(item.id))
const moreItems = navItems.filter((item) => !mobilePrimaryNavIds.includes(item.id))

const isMoreOpen = ref(false)
const root = ref<HTMLElement | null>(null)

const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
const isMoreActive = computed(() => moreItems.some((item) => isActive(item.to)))

watch(() => route.fullPath, () => (isMoreOpen.value = false))

function closeOnOutside(event: PointerEvent): void {
  if (isMoreOpen.value && root.value && !root.value.contains(event.target as Node)) isMoreOpen.value = false
}

function closeOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') isMoreOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', closeOnOutside)
  document.addEventListener('keydown', closeOnEscape)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', closeOnOutside)
  document.removeEventListener('keydown', closeOnEscape)
})

const tabClass = 'hover:no-underline flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand'
</script>

<template>
  <nav
    ref="root"
    :aria-label="t('topNav.mainNav')"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas pb-[env(safe-area-inset-bottom)] dark:border-brand md:hidden"
  >
    <ul
      v-if="isMoreOpen"
      id="mobile-more-menu"
      class="absolute inset-x-3 bottom-full mb-2 flex flex-col rounded-lg border border-line bg-canvas py-1 shadow-lg dark:border-brand"
    >
      <li v-for="item in moreItems" :key="item.id">
        <RouterLink
          :to="linkTo(item.to)"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          :class="isActive(item.to) ? 'text-brand-crimson-text' : 'text-ink-heading'"
          @click="onSectionClick(item.to); isMoreOpen = false"
        >
          <component :is="item.icon" class="h-5 w-5" aria-hidden="true" />
          {{ t(item.labelKey) }}
        </RouterLink>
      </li>
    </ul>

    <ul class="flex">
      <li v-for="item in primaryItems" :key="item.id" class="flex flex-1">
        <RouterLink
          :to="linkTo(item.to)"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          :class="[tabClass, isActive(item.to) ? 'text-brand-crimson-text' : 'text-ink-muted hover:text-ink-heading']"
          @click="onSectionClick(item.to)"
        >
          <component :is="item.icon" class="h-5 w-5" aria-hidden="true" />
          {{ t(item.labelKey) }}
        </RouterLink>
      </li>
      <li class="flex flex-1">
        <button
          type="button"
          :aria-expanded="isMoreOpen"
          aria-controls="mobile-more-menu"
          :aria-label="t('topNav.moreSections')"
          :class="[tabClass, isMoreActive || isMoreOpen ? 'text-brand-crimson-text' : 'text-ink-muted hover:text-ink-heading']"
          @click="isMoreOpen = !isMoreOpen"
        >
          <Ellipsis class="h-5 w-5" aria-hidden="true" />
          {{ t('topNav.more') }}
        </button>
      </li>
    </ul>
  </nav>
</template>
