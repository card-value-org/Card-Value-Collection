<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { LotPreviewRow } from '@/types'

// Resumen antes de confirmar un lote: cuánto queda costando cada carta tras el reparto proporcional.
defineProps<{ rows: LotPreviewRow[] }>()

const { t } = useI18n()
const { formatMoney } = useMoney()
</script>

<template>
  <div class="flex flex-col gap-2">
    <p class="text-sm text-ink">{{ t('collection.lotPreviewIntro') }}</p>
    <ul class="rounded-sm border border-line bg-surface">
      <li
        v-for="(row, index) in rows"
        :key="index"
        class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2 text-sm last:border-b-0"
      >
        <span class="min-w-0 truncate font-semibold text-ink-heading">{{ row.name }}</span>
        <span class="inline-flex items-center gap-2 tabular-nums">
          <ArrowRight class="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          <span class="font-bold text-ink-heading">{{ formatMoney(row.newCost) }}</span>
          <span v-if="row.oldCost !== undefined" class="text-xs text-ink-muted">
            ({{ t('collection.lotBefore') }} {{ formatMoney(row.oldCost) }})
          </span>
        </span>
      </li>
    </ul>
  </div>
</template>
