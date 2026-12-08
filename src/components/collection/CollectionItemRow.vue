<script setup lang="ts">
import { computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { formatDate } from '@/composables/usePriceHistory'
import type { BadgeTone, CollectionEntry, CollectionItem, Grader } from '@/types'

const props = defineProps<{ entry: CollectionEntry; selected: boolean }>()
defineEmits<{ edit: [item: CollectionItem]; delete: [entry: CollectionEntry]; toggle: [id: string] }>()
const { t, locale } = useI18n()
const { formatMoney } = useMoney()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }

const title = computed(() => {
  const { name, number } = props.entry
  return number ? `${name} #${number}` : name
})
const subtitle = computed(() => [props.entry.set, props.entry.variant].filter(Boolean).join(' · '))
const roi = computed(() => {
  const cost = props.entry.item.purchasePrice
  return cost === 0 ? 0 : ((props.entry.currentValue - cost) / cost) * 100
})

const actionClass =
  'inline-flex w-fit items-center gap-2 rounded-sm border border-line px-3 py-2.5 text-xs font-bold text-ink-heading transition-colors hover:bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:py-1.5'
</script>

<template>
  <article
    class="grid grid-cols-1 gap-4 px-4 py-4 hover:bg-subtle md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-8"
    :class="selected && 'bg-subtle'"
  >
    <div class="flex min-w-0 items-center gap-4">
      <input
        type="checkbox"
        class="h-4 w-4 shrink-0 cursor-pointer accent-brand"
        :checked="selected"
        :aria-label="`${t('collection.select')}: ${title}`"
        @change="$emit('toggle', entry.item.id)"
      />
      <img
        :src="entry.image"
        :alt="`${title}, ${entry.set}`"
        class="h-16 w-12 shrink-0 rounded-sm object-cover"
        loading="lazy"
        width="48"
        height="64"
      />
      <div class="flex min-w-0 flex-col gap-1">
        <h3 class="truncate font-display text-lg font-bold leading-tight text-ink-heading">
          <RouterLink
            v-if="entry.cardId"
            :to="{ name: 'card-detail', params: { id: entry.cardId } }"
            class="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            {{ title }}
          </RouterLink>
          <template v-else>{{ title }}</template>
        </h3>
        <p class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span class="truncate">{{ subtitle }}</span>
          <BaseBadge v-if="entry.isSealed" tone="neutral">{{ t('collection.sealed') }}</BaseBadge>
          <BaseBadge v-else :tone="gradeTones[entry.grade.grader]">{{ formatGrade(entry.grade) }}</BaseBadge>
          <BaseBadge v-if="!entry.cardId" tone="plain">{{ t('collection.manual') }}</BaseBadge>
          <BaseBadge v-if="entry.item.lotId" tone="bgs">{{ t('collection.lotBadge') }}</BaseBadge>
        </p>
        <p class="text-xs text-ink-muted">
          {{ t('collection.purchasedOn') }}
          <time :datetime="entry.item.addedAt">{{ formatDate(entry.item.addedAt, locale) }}</time>
        </p>
      </div>
    </div>

    <dl class="grid grid-cols-3 gap-4 text-sm md:flex md:gap-8 md:text-right">
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.cost') }}</dt>
        <dd class="tabular-nums text-ink">{{ formatMoney(entry.item.purchasePrice) }}</dd>
      </div>
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.current') }}</dt>
        <dd class="font-bold tabular-nums text-ink-heading">{{ formatMoney(entry.currentValue) }}</dd>
      </div>
      <div>
        <dt class="text-xs text-ink-muted">{{ t('collection.roi') }}</dt>
        <dd class="font-bold tabular-nums" :class="roi >= 0 ? 'text-positive' : 'text-negative'">
          {{ formatChange(roi, 1) }}
        </dd>
      </div>
    </dl>

    <div class="flex gap-2">
      <button
        type="button"
        :class="actionClass"
        class="hover:border-brand"
        @click="$emit('edit', entry.item)"
      >
        <Pencil class="h-3.5 w-3.5" aria-hidden="true" />
        {{ t('collection.edit') }}
        <span class="sr-only">: {{ title }}</span>
      </button>
      <button
        type="button"
        :class="actionClass"
        class="hover:border-negative hover:text-negative"
        @click="$emit('delete', entry)"
      >
        <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
        {{ t('collection.delete') }}
        <span class="sr-only">: {{ title }}</span>
      </button>
    </div>
  </article>
</template>
