<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { cards } from '@/data/cards'
import { useCollectionStore } from '@/stores/useCollectionStore'

const { t } = useI18n()
const collection = useCollectionStore()

const dialog = ref<HTMLDialogElement | null>(null)
const firstCard = cards[0]?.id ?? ''
const cardId = ref(firstCard)
const price = ref<number | null>(null)
const showError = ref(false)

const options = computed(() =>
  cards.map((card) => ({
    value: card.id,
    label: card.isSealed
      ? `${card.name} · ${card.set}`
      : `${card.name} #${card.number} · ${card.set} (${formatGrade(card.grade)})`,
  })),
)

function open(): void {
  cardId.value = firstCard
  price.value = null
  showError.value = false
  dialog.value?.showModal()
}

function close(): void {
  dialog.value?.close()
}

function submit(): void {
  if (price.value === null || !(price.value > 0)) {
    showError.value = true
    return
  }
  collection.addItem(cardId.value, price.value)
  close()
}

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="add-item-title"
    class="w-[min(32rem,calc(100%-2rem))] rounded-sm border-2 border-brand bg-canvas p-0 text-ink backdrop:bg-ink-heading/60"
  >
    <form class="flex flex-col gap-5 p-6" novalidate @submit.prevent="submit">
      <header class="flex items-start justify-between gap-4">
        <h2 id="add-item-title" class="font-display text-2xl font-bold text-ink-heading">
          {{ t('collection.dialogTitle') }}
        </h2>
        <button
          type="button"
          class="rounded-sm p-1 text-ink-muted hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :aria-label="t('actions.cancel')"
          @click="close"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <label class="flex flex-col gap-2 text-sm font-semibold text-ink-heading">
        {{ t('collection.cardField') }}
        <select
          v-model="cardId"
          class="w-full rounded-sm border border-line bg-canvas px-3 py-2.5 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
        >
          <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>

      <label class="flex flex-col gap-2 text-sm font-semibold text-ink-heading">
        {{ t('collection.priceField') }}
        <input
          v-model.number="price"
          type="number"
          min="1"
          step="1"
          inputmode="decimal"
          :aria-invalid="showError"
          :aria-describedby="showError ? 'add-item-error' : undefined"
          class="w-full rounded-sm border border-line bg-canvas px-3 py-2.5 text-sm font-normal tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          @input="showError = false"
        />
      </label>
      <p v-if="showError" id="add-item-error" role="alert" class="-mt-3 text-xs font-bold text-negative">
        {{ t('collection.invalidPrice') }}
      </p>

      <footer class="flex justify-end gap-2">
        <BaseButton variant="secondary" size="sm" @click="close">{{ t('actions.cancel') }}</BaseButton>
        <button
          type="submit"
          class="inline-flex items-center justify-center rounded-sm border border-transparent bg-brand px-3 py-1.5 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {{ t('actions.save') }}
        </button>
      </footer>
    </form>
  </dialog>
</template>
