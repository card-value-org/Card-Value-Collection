<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { CheckOption, MessageKey } from '@/types'

// "¿Fue un lote?": marca con qué otras cartas vino la compra y el precio total del lote.
// En "Editar (N)" no hay `options`: las cartas del lote son las seleccionadas en la lista.
const enabled = defineModel<boolean>('enabled', { required: true })
const selected = defineModel<string[]>('selected', { default: () => [] })
const total = defineModel<string | number>('total', { required: true })
const props = defineProps<{
  options?: CheckOption[]
  totalError?: MessageKey
  selectionError?: MessageKey
}>()

const { t } = useI18n()
const { currency, inputStep } = useMoney()
const id = useId()
const query = ref('')

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  const options = props.options ?? []
  return term ? options.filter((option) => option.label.toLowerCase().includes(term)) : options
})

const fieldClass =
  'w-full rounded-sm border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
</script>

<template>
  <section class="flex flex-col gap-3 rounded-sm border border-line bg-surface p-4">
    <label class="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-heading">
      <input v-model="enabled" type="checkbox" class="h-4 w-4 accent-brand" />
      {{ t('collection.wasLot') }}
    </label>

    <template v-if="enabled">
      <p class="text-xs text-ink-muted">{{ t('collection.lotHint') }}</p>

      <fieldset v-if="options" class="flex flex-col gap-2">
        <legend class="mb-2 text-sm font-semibold text-ink-heading">{{ t('collection.lotCards') }}</legend>
        <input
          v-model="query"
          type="search"
          autocomplete="off"
          :placeholder="t('collection.lotSearch')"
          :aria-label="t('collection.lotSearch')"
          :class="[fieldClass, 'border-line']"
        />
        <ul
          class="max-h-44 overflow-y-auto rounded-sm border bg-canvas"
          :class="selectionError ? 'border-negative' : 'border-line'"
          :aria-describedby="selectionError ? `${id}-selection-error` : undefined"
        >
          <li v-for="option in filtered" :key="option.value" class="border-b border-line last:border-b-0">
            <label class="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm text-ink hover:bg-subtle">
              <input v-model="selected" type="checkbox" :value="option.value" class="h-4 w-4 shrink-0 accent-brand" />
              <span class="min-w-0 truncate">{{ option.label }}</span>
            </label>
          </li>
          <li v-if="filtered.length === 0" class="px-3 py-2 text-sm text-ink-muted">{{ t('collection.lotNoMatches') }}</li>
        </ul>
        <p v-if="selectionError" :id="`${id}-selection-error`" class="text-xs font-bold text-negative">
          {{ t(selectionError) }}
        </p>
      </fieldset>

      <label class="flex flex-col gap-2 text-sm font-semibold text-ink-heading">
        {{ t('collection.lotTotal') }} ({{ currency }})
        <input
          v-model="total"
          type="number"
          min="0"
          :step="inputStep"
          inputmode="decimal"
          :class="[fieldClass, totalError ? 'border-negative' : 'border-line', 'tabular-nums']"
          :aria-invalid="!!totalError"
          :aria-describedby="totalError ? `${id}-total-error` : undefined"
        />
      </label>
      <p v-if="totalError" :id="`${id}-total-error`" class="-mt-1 text-xs font-bold text-negative">{{ t(totalError) }}</p>
    </template>
  </section>
</template>
