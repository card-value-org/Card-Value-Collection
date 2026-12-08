<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from '@/composables/useI18n'
import { useChecklistStore } from '@/stores/useChecklistStore'

const { t } = useI18n()
const { selectedSet, progress } = storeToRefs(useChecklistStore())

const percentLabel = computed(() => `${progress.value.percent.toFixed(1)}%`)
</script>

<template>
  <section aria-labelledby="checklist-progress-title" class="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 md:p-6">
    <div>
      <p class="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">{{ selectedSet.brand }}</p>
      <h2 id="checklist-progress-title" class="mt-1 font-display text-xl font-bold text-ink-heading md:text-2xl">
        {{ selectedSet.name }}
      </h2>
    </div>
    <p class="text-sm text-ink" aria-live="polite">
      {{ t('checklists.progress') }}:
      <strong class="tabular-nums text-ink-heading">{{ progress.owned }} / {{ progress.total }}</strong>
      {{ t('checklists.stickers') }}
      <span class="tabular-nums">· {{ percentLabel }} {{ t('checklists.completed') }}</span>
    </p>
    <div
      role="progressbar"
      :aria-label="t('checklists.progress')"
      aria-valuemin="0"
      :aria-valuemax="progress.total"
      :aria-valuenow="progress.owned"
      :aria-valuetext="`${progress.owned} / ${progress.total} (${percentLabel})`"
      class="h-2.5 w-full overflow-hidden rounded-lg bg-subtle"
    >
      <div class="h-full bg-brand transition-[width] duration-300" :style="{ width: `${progress.percent}%` }" />
    </div>
  </section>
</template>
