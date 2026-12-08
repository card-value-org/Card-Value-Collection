<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { X } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import CollectionLotFields from '@/components/collection/CollectionLotFields.vue'
import CollectionLotPreview from '@/components/collection/CollectionLotPreview.vue'
import { isBlank, isValidPastDate, localToday, parseAmount, splitLot } from '@/composables/useCollectionInputs'
import { cardTitle } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { formatDate } from '@/composables/usePriceHistory'
import { useCollectionStore } from '@/stores/useCollectionStore'
import { useToastStore } from '@/stores/useToastStore'
import type { CollectionEntry, CollectionItemDraft, LotPreviewRow, MessageKey } from '@/types'

// "Editar (N)": aplica el mismo precio y/o fecha a todos los seleccionados, o los marca como un lote.
// Los campos vacíos no cambian nada; siempre se confirma antes de guardar.
type Field = 'cost' | 'date' | 'lotTotal' | 'form'

const emit = defineEmits<{ saved: [] }>()

const { t, locale } = useI18n()
const { currency, inputStep, toUsd, formatMoney } = useMoney()
const collection = useCollectionStore()
const toast = useToastStore()

const dialog = ref<HTMLDialogElement | null>(null)
const targets = ref<CollectionEntry[]>([])
const form = reactive({ cost: '' as string | number, date: '' })
const lot = reactive({ enabled: false, total: '' as string | number })
const errors = ref<Partial<Record<Field, MessageKey>>>({})
const changes = ref<Record<string, Partial<CollectionItemDraft>> | null>(null)
const lotPreview = ref<LotPreviewRow[] | null>(null)

const count = computed(() => targets.value.length)
const summaryLines = computed(() => {
  const lines: string[] = []
  const cost = parseAmount(form.cost)
  if (!lot.enabled && cost !== null) lines.push(`${t('collection.costField')}: ${formatMoney(toUsd(cost))}`)
  if (form.date) lines.push(`${t('collection.dateField')}: ${formatDate(form.date, locale.value)}`)
  return lines
})

function open(entries: CollectionEntry[]): void {
  targets.value = entries
  Object.assign(form, { cost: '', date: '' })
  Object.assign(lot, { enabled: false, total: '' })
  errors.value = {}
  changes.value = null
  lotPreview.value = null
  dialog.value?.showModal()
}

function close(): void {
  dialog.value?.close()
}

function validate(): Partial<Record<Field, MessageKey>> {
  const result: Partial<Record<Field, MessageKey>> = {}
  if (lot.enabled) {
    const total = parseAmount(lot.total)
    if (isBlank(lot.total)) result.lotTotal = 'collection.required'
    else if (total === null || total < 0) result.lotTotal = 'collection.invalidCost'
  } else if (!isBlank(form.cost)) {
    const cost = parseAmount(form.cost)
    if (cost === null || cost < 0) result.cost = 'collection.invalidCost'
  }
  if (form.date && !isValidPastDate(form.date)) result.date = 'collection.invalidDate'
  if (!lot.enabled && isBlank(form.cost) && !form.date) result.form = 'collection.bulkNothing'
  return result
}

function review(): void {
  errors.value = validate()
  if (Object.keys(errors.value).length > 0) return

  const dateChange = form.date ? { addedAt: form.date } : {}
  if (lot.enabled) {
    const lotId = crypto.randomUUID()
    const shares = splitLot(
      toUsd(parseAmount(lot.total) ?? 0),
      targets.value.map((entry) => entry.currentValue),
    )
    lotPreview.value = targets.value.map((entry, index) => ({
      name: cardTitle(entry),
      newCost: shares[index] ?? 0,
      oldCost: entry.item.purchasePrice,
    }))
    changes.value = Object.fromEntries(
      targets.value.map((entry, index) => [entry.item.id, { purchasePrice: shares[index] ?? 0, lotId, ...dateChange }]),
    )
    return
  }

  const cost = parseAmount(form.cost)
  const costChange = cost === null ? {} : { purchasePrice: toUsd(cost) }
  changes.value = Object.fromEntries(targets.value.map((entry) => [entry.item.id, { ...costChange, ...dateChange }]))
}

function confirm(): void {
  if (!changes.value) return
  collection.patchItems(changes.value)
  close()
  emit('saved')
  const label = lot.enabled ? t('toast.lotSaved') : t('toast.bulkSaved')
  toast.success(`${label}: ${count.value} ${t('collection.cardMany')}`)
}

const fieldClass =
  'w-full rounded-sm border bg-canvas px-3 py-2.5 text-sm font-normal text-ink tabular-nums focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
const labelClass = 'flex flex-col gap-2 text-sm font-semibold text-ink-heading'

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="bulk-modal-title"
    class="m-auto w-[min(32rem,calc(100%-2rem))] rounded-sm border-2 border-brand bg-canvas p-0 text-ink backdrop:bg-ink-heading/60"
  >
    <form class="flex max-h-[90dvh] flex-col gap-5 overflow-y-auto p-6" novalidate @submit.prevent="review">
      <header class="flex items-start justify-between gap-4">
        <h2 id="bulk-modal-title" class="font-display text-2xl font-bold text-ink-heading">
          {{ t('collection.bulkEditTitle') }} ({{ count }})
        </h2>
        <button
          type="button"
          class="-m-1 rounded-sm p-2 text-ink-muted hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :aria-label="t('actions.cancel')"
          @click="close"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <template v-if="changes">
        <CollectionLotPreview v-if="lotPreview" :rows="lotPreview" />
        <template v-else>
          <p class="text-sm text-ink">{{ t('collection.bulkSameValue') }} ({{ count }})</p>
          <ul class="list-inside list-disc text-sm font-semibold tabular-nums text-ink-heading">
            <li v-for="line in summaryLines" :key="line">{{ line }}</li>
          </ul>
        </template>
        <footer class="flex justify-end gap-2">
          <BaseButton variant="secondary" size="sm" @click="changes = null; lotPreview = null">
            {{ t('collection.back') }}
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="confirm">
            {{ lot.enabled ? t('collection.lotConfirm') : t('collection.bulkConfirm') }}
          </BaseButton>
        </footer>
      </template>

      <template v-else>
        <p class="text-xs text-ink-muted">{{ t('collection.bulkHint') }}</p>

        <div v-if="!lot.enabled" class="flex flex-col gap-2">
          <label :class="labelClass">
            {{ t('collection.costField') }} ({{ currency }})
            <input
              v-model="form.cost"
              type="number"
              min="0"
              :step="inputStep"
              inputmode="decimal"
              :class="[fieldClass, errors.cost ? 'border-negative' : 'border-line']"
              :aria-invalid="!!errors.cost"
              :aria-describedby="errors.cost ? 'bulk-cost-error' : undefined"
            />
          </label>
          <p v-if="errors.cost" id="bulk-cost-error" class="text-xs font-bold text-negative">{{ t(errors.cost) }}</p>
        </div>

        <div class="flex flex-col gap-2">
          <label :class="labelClass">
            {{ t('collection.dateField') }}
            <input
              v-model="form.date"
              type="date"
              :max="localToday()"
              :class="[fieldClass, errors.date ? 'border-negative' : 'border-line', 'sm:w-56']"
              :aria-invalid="!!errors.date"
              :aria-describedby="errors.date ? 'bulk-date-error' : undefined"
            />
          </label>
          <p v-if="errors.date" id="bulk-date-error" class="text-xs font-bold text-negative">{{ t(errors.date) }}</p>
        </div>

        <CollectionLotFields
          v-if="count > 1"
          v-model:enabled="lot.enabled"
          v-model:total="lot.total"
          :total-error="errors.lotTotal"
        />

        <p v-if="errors.form" role="alert" class="text-xs font-bold text-negative">{{ t(errors.form) }}</p>

        <footer class="flex justify-end gap-2">
          <BaseButton variant="secondary" size="sm" @click="close">{{ t('actions.cancel') }}</BaseButton>
          <button
            type="submit"
            class="inline-flex items-center justify-center rounded-sm border border-transparent bg-brand px-3 py-1.5 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {{ t('collection.lotReview') }}
          </button>
        </footer>
      </template>
    </form>
  </dialog>
</template>
