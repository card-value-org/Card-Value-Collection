<script setup lang="ts">
import { useId } from 'vue'
import { X } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'

// Marco común de cada widget del Dashboard: título, botón × para quitarlo y el contenido en el slot.
defineProps<{ title: string; accent?: boolean }>()
defineEmits<{ remove: [] }>()
const { t } = useI18n()
const titleId = useId()
</script>

<template>
  <section :aria-labelledby="titleId" class="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-4 md:p-5">
    <header class="flex items-start justify-between gap-3">
      <h2 :id="titleId" class="font-display text-lg font-bold" :class="accent ? 'text-brand' : 'text-ink-heading'">{{ title }}</h2>
      <button
        type="button"
        class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-subtle hover:text-ink-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :aria-label="`${t('radar.removeWidget')}: ${title}`"
        :title="t('radar.removeWidget')"
        @click="$emit('remove')"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>
    </header>
    <slot />
  </section>
</template>
