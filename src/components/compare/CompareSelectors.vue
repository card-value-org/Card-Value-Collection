<script setup lang="ts">
import BaseSelect from '@/components/base/BaseSelect.vue'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { cards } from '@/data/cards'
import type { SelectOption } from '@/types'

const props = defineProps<{ slotIds: string[] }>()
const emit = defineEmits<{ change: [slot: number, id: string] }>()
const { t } = useI18n()

const SWATCHES = ['bg-series-1', 'bg-series-2', 'bg-series-3']

// Cada select oculta las cartas ya elegidas en los otros, así no se repiten.
function optionsFor(slot: number): SelectOption<string>[] {
  const taken = props.slotIds.filter((id, index) => index !== slot && id !== '')
  return [
    { value: '', label: t('compare.none') },
    ...cards
      .filter((card) => !taken.includes(card.id))
      .map((card) => ({
        value: card.id,
        label: card.isSealed ? card.name : `${card.name} #${card.number} (${formatGrade(card.grade)})`,
      })),
  ]
}
</script>

<template>
  <div role="group" :aria-label="t('compare.pickCards')" class="grid grid-cols-1 gap-3 md:grid-cols-3">
    <div v-for="(id, slot) in slotIds" :key="slot" class="flex min-w-0 items-center gap-2">
      <span class="h-3 w-3 shrink-0 rounded-full" :class="SWATCHES[slot]" aria-hidden="true" />
      <BaseSelect
        :model-value="id"
        :label="`${t('compare.card')} ${slot + 1}`"
        :options="optionsFor(slot)"
        :active="id !== ''"
        class="w-full"
        @update:model-value="emit('change', slot, $event)"
      />
    </div>
  </div>
</template>
