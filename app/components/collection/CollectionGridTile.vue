<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { cardTitle, formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { BadgeTone, CollectionEntry, CollectionItem, Grader } from '@/types'

// Tarjeta de Mi Colección con el mismo formato de galería que Mercado: preview recortado, valor actual, costo y ROI.
// Si el ítem es del catálogo, toda la tarjeta lleva a la ficha; checkbox y acciones quedan por encima del link.
const props = defineProps<{ entry: CollectionEntry; selected: boolean }>()
defineEmits<{ edit: [item: CollectionItem]; delete: [entry: CollectionEntry]; toggle: [id: string] }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const gradeTones: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }

const name = computed(() => cardTitle(props.entry))
const title = computed(() => [props.entry.set, name.value, props.entry.variant].filter(Boolean).join(' · '))
const roi = computed(() => {
  const cost = props.entry.item.purchasePrice
  return cost === 0 ? 0 : ((props.entry.currentValue - cost) / cost) * 100
})

const iconButton =
  'relative z-10 grid h-7 w-7 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand'
</script>

<template>
  <article
    class="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand hover:shadow-lg"
    :class="selected ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-brand'"
  >
    <div class="relative aspect-[15/14] overflow-hidden bg-subtle">
      <img
        :src="entry.image"
        :alt="`${name}, ${entry.set}`"
        class="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        loading="lazy"
      />
      <div class="absolute left-1.5 top-1.5 flex flex-wrap gap-1">
        <BaseBadge :tone="entry.isSealed ? 'neutral' : gradeTones[entry.grade.grader]" class="px-2 py-1 text-[10px] shadow-sm">
          {{ entry.isSealed ? t('collection.sealed') : formatGrade(entry.grade) }}
        </BaseBadge>
        <BaseBadge v-if="entry.item.lotId" tone="bgs" class="px-2 py-1 text-[10px] shadow-sm">{{ t('collection.lotBadge') }}</BaseBadge>
        <BaseBadge v-if="!entry.cardId" tone="plain" class="px-2 py-1 text-[10px] shadow-sm">{{ t('collection.manual') }}</BaseBadge>
      </div>
      <label class="absolute right-1.5 top-1.5 z-10 grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-canvas/90 shadow-sm">
        <input
          type="checkbox"
          class="h-4 w-4 cursor-pointer accent-brand"
          :checked="selected"
          :aria-label="`${t('collection.select')}: ${name}`"
          @change="$emit('toggle', entry.item.id)"
        />
      </label>
    </div>

    <div class="flex flex-1 flex-col gap-1 p-2.5">
      <h3 class="line-clamp-2 min-h-[2rem] text-xs leading-4 text-ink-heading" :title="title">
        <NuxtLinkLocale
          v-if="entry.cardId"
          :to="{ name: 'card-detail', params: { id: entry.cardId } }"
          class="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {{ title }}
        </NuxtLinkLocale>
        <template v-else>{{ title }}</template>
      </h3>
      <p class="text-base font-bold tabular-nums text-ink-heading">
        <span class="sr-only">{{ t('collection.current') }}:</span>
        {{ formatMoney(entry.currentValue) }}
      </p>
      <p class="flex items-center justify-between gap-2 text-[11px] tabular-nums text-ink-muted">
        <span class="truncate">{{ t('collection.cost') }} {{ formatMoney(entry.item.purchasePrice) }}</span>
        <span class="font-semibold" :class="roi >= 0 ? 'text-positive' : 'text-negative'">
          <span class="sr-only">{{ t('collection.roi') }}:</span>
          {{ formatChange(roi, 1) }}
        </span>
      </p>
      <div class="mt-auto flex justify-end gap-1 border-t border-line pt-1.5">
        <button type="button" :class="iconButton" class="hover:text-ink-heading" :title="t('collection.edit')" @click="$emit('edit', entry.item)">
          <Pencil class="h-3.5 w-3.5" aria-hidden="true" />
          <span class="sr-only">{{ t('collection.edit') }}: {{ name }}</span>
        </button>
        <button type="button" :class="iconButton" class="hover:text-negative" :title="t('collection.delete')" @click="$emit('delete', entry)">
          <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
          <span class="sr-only">{{ t('collection.delete') }}: {{ name }}</span>
        </button>
      </div>
    </div>
  </article>
</template>
