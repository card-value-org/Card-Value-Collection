<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { useI18n } from '@/composables/useI18n'
import type { ChecklistCard } from '@/types'

// Toda la fila es un checkbox: click, Espacio o Enter marcan o desmarcan la carta.
defineProps<{ card: ChecklistCard; owned: boolean }>()
defineEmits<{ toggle: [cardId: string] }>()
const { t } = useI18n()
</script>

<template>
  <button
    type="button"
    role="checkbox"
    :aria-checked="owned"
    class="flex w-full flex-col gap-2 px-4 py-3 text-left transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:flex-row md:items-center md:justify-between md:gap-6"
    @click="$emit('toggle', card.id)"
  >
    <span class="flex min-w-0 items-baseline gap-3">
      <span class="shrink-0 font-bold tabular-nums text-ink-muted">#{{ card.number }}</span>
      <span class="min-w-0">
        <span class="font-bold text-ink-heading">{{ card.player }}</span>
        <span class="text-ink"> · {{ card.subset }}</span>
        <span class="text-ink-muted"> — {{ card.variant }}</span>
      </span>
    </span>
    <BaseBadge v-if="owned" tone="positive" class="shrink-0 gap-1.5">
      <Check class="h-3.5 w-3.5" aria-hidden="true" />
      {{ t('checklists.have') }}
    </BaseBadge>
    <BaseBadge v-else tone="psa" class="shrink-0">{{ t('checklists.need') }}</BaseBadge>
  </button>
</template>
