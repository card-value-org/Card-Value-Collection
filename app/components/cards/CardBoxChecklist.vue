<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { ArrowRight, Check } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { checklistSets } from '@/data/checklists'
import { useChecklistStore } from '@/stores/useChecklistStore'

// Contenido de una caja sellada: resumen de su checklist y acceso a la checklist completa en /checklists?set=…
const props = defineProps<{ setId: string }>()

const PREVIEW_SIZE = 5

const { t } = useI18n()
const checklist = useChecklistStore()

const set = computed(() => checklistSets.find((candidate) => candidate.id === props.setId))
const stats = computed(() => {
  const cards = set.value?.cards ?? []
  return {
    total: cards.length,
    special: cards.filter((card) => card.rarity !== 'base').length,
    owned: cards.filter((card) => checklist.isOwned(card.id)).length,
  }
})
const preview = computed(() => set.value?.cards.slice(0, PREVIEW_SIZE) ?? [])
</script>

<template>
  <section v-if="set" aria-labelledby="box-checklist-title" class="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
    <header class="flex flex-col gap-1">
      <h2 id="box-checklist-title" class="font-display text-xl font-bold text-ink-heading">{{ t('cardDetail.boxChecklist') }}</h2>
      <p class="text-sm text-ink-muted">{{ t('cardDetail.boxChecklistHint') }} · {{ set.brand }} {{ set.name }}</p>
    </header>

    <dl class="grid grid-cols-3 gap-3">
      <div class="rounded-lg border border-line bg-canvas p-3">
        <dt class="text-xs text-ink-muted">{{ t('cardDetail.boxCards') }}</dt>
        <dd class="mt-1 text-lg font-bold tabular-nums text-ink-heading">{{ stats.total }}</dd>
      </div>
      <div class="rounded-lg border border-line bg-canvas p-3">
        <dt class="text-xs text-ink-muted">{{ t('checklists.special') }}</dt>
        <dd class="mt-1 text-lg font-bold tabular-nums text-ink-heading">{{ stats.special }}</dd>
      </div>
      <div class="rounded-lg border border-line bg-canvas p-3">
        <dt class="text-xs text-ink-muted">{{ t('checklists.owned') }}</dt>
        <dd class="mt-1 text-lg font-bold tabular-nums text-ink-heading">{{ stats.owned }}/{{ stats.total }}</dd>
      </div>
    </dl>

    <ul class="rounded-lg border border-line bg-canvas">
      <li
        v-for="card in preview"
        :key="card.id"
        class="flex items-center justify-between gap-3 border-b border-line px-3 py-2 text-sm last:border-b-0"
      >
        <span class="min-w-0 truncate">
          <span class="font-bold tabular-nums text-ink-muted">#{{ card.number }}</span>
          <span class="font-bold text-ink-heading"> {{ card.player }}</span>
          <span class="text-ink-muted"> — {{ card.variant }}</span>
        </span>
        <Check v-if="checklist.isOwned(card.id)" class="h-4 w-4 shrink-0 text-positive" :aria-label="t('checklists.have')" />
      </li>
    </ul>

    <NuxtLinkLocale
      :to="{ name: 'checklists', query: { set: set.id } }"
      class="inline-flex w-fit items-center gap-2 rounded-lg border border-brand px-3 py-2 text-sm font-bold text-brand transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {{ t('cardDetail.viewChecklist') }} ({{ stats.total }})
      <ArrowRight class="h-4 w-4" aria-hidden="true" />
    </NuxtLinkLocale>
  </section>
</template>
