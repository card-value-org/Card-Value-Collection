<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { ArrowRight } from 'lucide-vue-next'
import { formatChange } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { useCollectionStore } from '@/stores/useCollectionStore'

// Vista rápida de Mi Colección dentro del Dashboard; el detalle completo queda en /coleccion.
const { t } = useI18n()
const { formatMoney } = useMoney()
const { summary, entries } = storeToRefs(useCollectionStore())

const stats = computed(() => [
  { label: t('collection.totalValue'), value: formatMoney(summary.value.totalValue), tone: 'text-ink-heading' },
  {
    label: t('collection.performance30d'),
    value: formatChange(summary.value.monthChange, 1),
    tone: summary.value.monthChange >= 0 ? 'text-positive' : 'text-negative',
  },
  { label: t('collection.cardsInCollection'), value: String(entries.value.length), tone: 'text-ink-heading' },
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <dl class="grid grid-cols-3 gap-3">
      <div v-for="stat in stats" :key="stat.label" class="min-w-0">
        <dt class="truncate text-[11px] text-ink-muted">{{ stat.label }}</dt>
        <dd class="text-base font-bold tabular-nums" :class="stat.tone">{{ stat.value }}</dd>
      </div>
    </dl>
    <NuxtLinkLocale
      :to="{ name: 'collection' }"
      class="inline-flex w-fit items-center gap-1 text-xs font-bold text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    >
      {{ t('radar.viewCollection') }}
      <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
    </NuxtLinkLocale>
  </div>
</template>
