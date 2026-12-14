<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { Check, ExternalLink, Search } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { useI18n } from '@/composables/useI18n'
import { useSearchStore } from '@/stores/useSearchStore'
import type { ChecklistCard } from '@/types'

// El área principal es un checkbox (click, Espacio o Enter marcan la carta); a la derecha, acceso al Mercado:
// la ficha si el cromo está en el catálogo, o el Buscador Universal con el jugador si todavía no.
defineProps<{ card: ChecklistCard; owned: boolean; marketCardId?: string }>()
defineEmits<{ toggle: [cardId: string] }>()
const { t } = useI18n()
const search = useSearchStore()

const marketAction =
  'inline-flex shrink-0 items-center gap-1.5 self-center rounded-lg border border-line px-2.5 py-2 text-xs font-bold text-ink-heading transition-colors hover:border-brand hover:bg-canvas hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
</script>

<template>
  <div class="flex items-stretch gap-2 pr-3 transition-colors hover:bg-subtle">
    <button
      type="button"
      role="checkbox"
      :aria-checked="owned"
      class="flex min-w-0 flex-1 flex-col gap-2 py-3 pl-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand md:flex-row md:items-center md:justify-between md:gap-6"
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
      <BaseBadge v-if="owned" tone="positive" class="w-fit shrink-0 gap-1.5">
        <Check class="h-3.5 w-3.5" aria-hidden="true" />
        {{ t('checklists.have') }}
      </BaseBadge>
      <BaseBadge v-else tone="psa" class="w-fit shrink-0">{{ t('checklists.need') }}</BaseBadge>
    </button>

    <NuxtLinkLocale
      v-if="marketCardId"
      :to="{ name: 'card-detail', params: { id: marketCardId } }"
      :class="marketAction"
      :title="t('checklists.viewInMarket')"
    >
      <ExternalLink class="h-3.5 w-3.5" aria-hidden="true" />
      <span class="hidden md:inline">{{ t('checklists.viewInMarket') }}</span>
      <span class="sr-only md:hidden">{{ t('checklists.viewInMarket') }}</span>
      <span class="sr-only">: {{ card.player }} #{{ card.number }}</span>
    </NuxtLinkLocale>
    <button
      v-else
      type="button"
      :class="marketAction"
      class="text-ink-muted"
      :title="t('checklists.searchInMarket')"
      @click="search.open(card.player)"
    >
      <Search class="h-3.5 w-3.5" aria-hidden="true" />
      <span class="hidden md:inline">{{ t('checklists.searchInMarket') }}</span>
      <span class="sr-only md:hidden">{{ t('checklists.searchInMarket') }}</span>
      <span class="sr-only">: {{ card.player }}</span>
    </button>
  </div>
</template>
