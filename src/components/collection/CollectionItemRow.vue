<script setup lang="ts">
import { computed } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatAmount, formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import type { BadgeTone, CollectionEntry, Grader } from '@/types'

const props = defineProps<{ entry: CollectionEntry }>()
defineEmits<{ remove: [id: string] }>()
const { t } = useI18n()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }

const title = computed(() => {
  const { name, number } = props.entry.card
  return number ? `${name} #${number}` : name
})
const roi = computed(() => {
  const cost = props.entry.item.purchasePrice
  return cost === 0 ? 0 : ((props.entry.card.lastSold - cost) / cost) * 100
})
</script>

<template>
  <article class="grid grid-cols-1 gap-4 px-4 py-4 hover:bg-subtle md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-8">
    <div class="flex min-w-0 items-center gap-4">
      <img
        :src="entry.card.image"
        :alt="`${title}, ${entry.card.set}`"
        class="h-16 w-12 shrink-0 rounded-sm object-cover"
        loading="lazy"
        width="48"
        height="64"
      />
      <div class="flex min-w-0 flex-col gap-1">
        <h3 class="truncate font-display text-lg font-bold leading-tight text-ink-heading">
          <RouterLink
            :to="{ name: 'card-detail', params: { id: entry.card.id } }"
            class="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            {{ title }}
          </RouterLink>
        </h3>
        <p class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span class="truncate">{{ entry.card.set }} · {{ entry.card.variant }}</span>
          <BaseBadge v-if="entry.card.isSealed" tone="neutral">{{ t('collection.sealed') }}</BaseBadge>
          <BaseBadge v-else :tone="gradeTones[entry.card.grade.grader]">{{ formatGrade(entry.card.grade) }}</BaseBadge>
        </p>
      </div>
    </div>

    <dl class="grid grid-cols-3 gap-4 text-sm md:flex md:gap-8 md:text-right">
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.cost') }}</dt>
        <dd class="tabular-nums text-ink">${{ formatAmount(entry.item.purchasePrice) }}</dd>
      </div>
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.current') }}</dt>
        <dd class="font-bold tabular-nums text-ink-heading">${{ formatAmount(entry.card.lastSold) }}</dd>
      </div>
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.roi') }}</dt>
        <dd class="font-bold tabular-nums" :class="roi >= 0 ? 'text-positive' : 'text-negative'">
          {{ formatChange(roi, 1) }}
        </dd>
      </div>
    </dl>

    <button
      type="button"
      class="inline-flex w-fit items-center gap-2 rounded-sm border border-line px-3 py-1.5 text-xs font-bold text-ink-muted transition-colors hover:border-brand-crimson hover:text-brand-crimson-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      @click="$emit('remove', entry.item.id)"
    >
      <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
      {{ t('collection.remove') }}
      <span class="sr-only">: {{ title }}</span>
    </button>
  </article>
</template>
