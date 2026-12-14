<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { BellRing, Trash2 } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { PriceAlertEntry } from '@/types'

const props = defineProps<{ entry: PriceAlertEntry }>()
defineEmits<{ remove: [id: string] }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const title = computed(() => {
  const { card } = props.entry
  return card.isSealed ? `${card.name} · ${card.set}` : `${card.name} #${card.number} ${formatGrade(card.grade)}`
})
</script>

<template>
  <article class="flex flex-col gap-3 rounded-lg bg-canvas px-4 py-3 md:flex-row md:items-center md:justify-between">
    <p class="min-w-0 text-sm text-ink">
      <NuxtLinkLocale
        :to="{ name: 'card-detail', params: { id: entry.card.id } }"
        class="font-semibold text-ink-heading hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
      >
        {{ title }}
      </NuxtLinkLocale>
      · {{ t('radar.target') }}: <span class="tabular-nums">{{ formatMoney(entry.alert.targetPrice) }}</span>
    </p>
    <div class="flex shrink-0 items-center gap-2">
      <BaseBadge v-if="entry.isTriggered" tone="psa" class="gap-1.5">
        <BellRing class="h-3.5 w-3.5" aria-hidden="true" />
        <span class="sr-only">{{ t('radar.triggered') }}:</span>
        {{ t('radar.current') }}: {{ formatMoney(entry.card.lastSold) }}
      </BaseBadge>
      <BaseBadge v-else tone="neutral">{{ t('radar.current') }}: {{ formatMoney(entry.card.lastSold) }}</BaseBadge>
      <button
        type="button"
        class="rounded-lg p-2.5 text-ink-muted md:p-1.5 transition-colors hover:bg-subtle hover:text-brand-crimson-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        :aria-label="`${t('radar.removeAlert')}: ${title}`"
        @click="$emit('remove', entry.alert.id)"
      >
        <Trash2 class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>
