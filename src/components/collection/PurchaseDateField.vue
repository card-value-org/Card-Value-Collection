<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { Settings } from 'lucide-vue-next'
import { localToday } from '@/composables/useCollectionInputs'
import { useI18n } from '@/composables/useI18n'
import type { MessageKey } from '@/types'

// Fecha de compra: "Fue hoy" marcado por defecto; al desmarcarlo se habilita el engranaje para elegir otro día.
const date = defineModel<string>({ required: true })
defineProps<{ error?: MessageKey }>()

const { t } = useI18n()
const id = useId()
const isToday = ref(date.value === localToday())
const showPicker = ref(!isToday.value)

watch(date, (value) => {
  if (value === localToday()) {
    isToday.value = true
    showPicker.value = false
  }
})

function onTodayChange(checked: boolean): void {
  isToday.value = checked
  if (checked) {
    date.value = localToday()
    showPicker.value = false
  }
}
</script>

<template>
  <fieldset class="flex flex-col gap-2">
    <legend class="mb-2 text-sm font-semibold text-ink-heading">{{ t('collection.dateField') }}</legend>
    <div class="flex items-center gap-3">
      <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          class="h-4 w-4 accent-brand"
          :checked="isToday"
          @change="onTodayChange(($event.target as HTMLInputElement).checked)"
        />
        {{ t('collection.wasToday') }}
      </label>
      <button
        type="button"
        class="rounded-lg border border-line p-2 text-ink-heading transition-colors hover:border-brand hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-transparent"
        :disabled="isToday"
        :aria-label="t('collection.pickDate')"
        :aria-expanded="showPicker"
        :aria-controls="`${id}-date`"
        @click="showPicker = !showPicker"
      >
        <Settings class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
    <input
      v-if="showPicker"
      :id="`${id}-date`"
      v-model="date"
      type="date"
      :max="localToday()"
      :aria-label="t('collection.dateField')"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="w-full rounded-lg border bg-canvas px-3 py-2.5 text-sm tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 sm:w-56"
      :class="error ? 'border-negative' : 'border-line'"
    />
    <p v-if="error" :id="`${id}-error`" class="text-xs font-bold text-negative">{{ t(error) }}</p>
  </fieldset>
</template>
