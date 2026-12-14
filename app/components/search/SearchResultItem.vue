<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { ArrowRight } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { TradingCard } from '@/types'

/** `score`: % de coincidencia de la búsqueda por foto; sin él no se muestra el badge. */
defineProps<{ card: TradingCard; score?: number }>()
const emit = defineEmits<{ select: [] }>()

const { t } = useI18n()
const { formatMoney } = useMoney()
</script>

<template>
  <NuxtLinkLocale
    :to="{ name: 'card-detail', params: { id: card.id } }"
    class="flex items-center justify-between gap-4 rounded-lg border border-line bg-canvas px-4 py-3 transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    @click="emit('select')"
  >
    <span class="min-w-0">
      <BaseBadge v-if="score !== undefined" tone="positive" class="mb-1.5 uppercase tracking-wider">
        {{ score }}% {{ t('search.match') }}
      </BaseBadge>
      <span class="block truncate font-semibold text-ink-heading">
        {{ card.name }}<template v-if="card.number"> #{{ card.number }}</template> · {{ card.variant }}
      </span>
      <span class="block truncate text-sm text-ink-muted">
        {{ card.set }} · {{ formatGrade(card.grade) }}
        <template v-if="card.cert"> · Cert {{ card.cert }}</template>
        <template v-if="card.upc"> · UPC {{ card.upc }}</template>
      </span>
    </span>

    <span class="flex shrink-0 flex-col items-end gap-1">
      <span class="font-bold tabular-nums text-ink-heading">{{ formatMoney(card.lastSold) }}</span>
      <span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-crimson-text">
        {{ t('search.viewCard') }}
        <ArrowRight class="h-3 w-3" aria-hidden="true" />
      </span>
    </span>
  </NuxtLinkLocale>
</template>
