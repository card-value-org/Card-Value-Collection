<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { X } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { cards } from '@/data/cards'
import { useCollectionStore } from '@/stores/useCollectionStore'
import type { CardFormat, CollectionItem, CollectionItemDraft, Grader, MessageKey } from '@/types'

// <dialog> nativo para agregar o editar un ítem; al editar también permite eliminarlo (con confirmación).
type Source = 'catalog' | 'manual'
type Field = 'cardId' | 'name' | 'set' | 'cost' | 'date' | 'currentValue'

interface FormState {
  source: Source
  cardId: string
  name: string
  set: string
  number: string
  format: CardFormat
  grader: Grader
  gradeValue: string
  /** v-model en `type="number"` entrega número (o '' si está vacío). */
  cost: string | number
  date: string
  currentValue: string | number
}

const GRADE_VALUES = ['10', '9.5', '9', '8.5', '8', '7.5', '7', '6', '5', '4', '3', '2', '1']
const GRADERS: Grader[] = ['PSA', 'BGS', 'Raw']

const { t } = useI18n()
const { currency, inputStep, toUsd, toInputValue } = useMoney()
const collection = useCollectionStore()

const dialog = ref<HTMLDialogElement | null>(null)
const editingId = ref<string | null>(null)
const confirmingDelete = ref(false)
const errors = ref<Partial<Record<Field, MessageKey>>>({})

// Fecha local (no UTC): de noche en Argentina, toISOString() ya daría el día siguiente.
function today(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function emptyForm(): FormState {
  return {
    source: 'catalog',
    cardId: cards[0]?.id ?? '',
    name: '',
    set: '',
    number: '',
    format: 'card',
    grader: 'PSA',
    gradeValue: '10',
    cost: '',
    date: today(),
    currentValue: '',
  }
}

const form = reactive<FormState>(emptyForm())

const cardOptions = computed(() =>
  cards.map((card) => ({
    value: card.id,
    label: card.isSealed
      ? `${card.name} · ${card.set}`
      : `${card.name} #${card.number} · ${card.set} (${formatGrade(card.grade)})`,
  })),
)

const selectedCard = computed(() => cards.find((card) => card.id === form.cardId))
const isManualCard = computed(() => form.source === 'manual' && form.format === 'card')
const needsGradeValue = computed(() => isManualCard.value && form.grader !== 'Raw')

function fillForm(item: CollectionItem): void {
  const base = emptyForm()
  const manual = item.manual
  Object.assign(form, base, {
    source: manual ? 'manual' : 'catalog',
    cardId: item.cardId ?? base.cardId,
    cost: String(toInputValue(item.purchasePrice)),
    date: item.addedAt,
    ...(manual && {
      name: manual.name,
      set: manual.set,
      number: manual.number,
      format: manual.format,
      grader: manual.grade.grader,
      gradeValue: manual.grade.value === undefined ? base.gradeValue : String(manual.grade.value),
      currentValue: manual.currentValue === undefined ? '' : String(toInputValue(manual.currentValue)),
    }),
  })
}

function openNew(): void {
  editingId.value = null
  Object.assign(form, emptyForm())
  resetState()
  dialog.value?.showModal()
}

function openEdit(item: CollectionItem): void {
  editingId.value = item.id
  fillForm(item)
  resetState()
  dialog.value?.showModal()
}

function resetState(): void {
  errors.value = {}
  confirmingDelete.value = false
}

function close(): void {
  dialog.value?.close()
}

function isBlank(value: string | number): boolean {
  return String(value).trim() === ''
}

function parseAmount(value: string | number): number | null {
  if (isBlank(value)) return null
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : null
}

function validate(): Partial<Record<Field, MessageKey>> {
  const result: Partial<Record<Field, MessageKey>> = {}
  if (form.source === 'catalog' && !selectedCard.value) result.cardId = 'collection.required'
  if (form.source === 'manual') {
    if (!form.name.trim()) result.name = 'collection.required'
    if (!form.set.trim()) result.set = 'collection.required'
    const value = parseAmount(form.currentValue)
    if (!isBlank(form.currentValue) && (value === null || value < 0)) result.currentValue = 'collection.invalidValue'
  }
  const cost = parseAmount(form.cost)
  if (isBlank(form.cost)) result.cost = 'collection.required'
  else if (cost === null || cost < 0) result.cost = 'collection.invalidCost'
  if (!form.date) result.date = 'collection.required'
  else if (Number.isNaN(Date.parse(form.date)) || form.date > today()) result.date = 'collection.invalidDate'
  return result
}

function toDraft(): CollectionItemDraft {
  // Los montos se escriben en la moneda elegida y se guardan en USD.
  const base = { purchasePrice: toUsd(parseAmount(form.cost) ?? 0), addedAt: form.date }
  if (form.source === 'catalog') return { ...base, cardId: form.cardId }
  const currentValue = parseAmount(form.currentValue)
  return {
    ...base,
    manual: {
      name: form.name.trim(),
      set: form.set.trim(),
      number: form.number.trim(),
      format: form.format,
      grade: needsGradeValue.value
        ? { grader: form.grader, value: Number(form.gradeValue) }
        : { grader: isManualCard.value ? form.grader : 'Raw' },
      ...(currentValue !== null && { currentValue: toUsd(currentValue) }),
    },
  }
}

function submit(): void {
  errors.value = validate()
  if (Object.keys(errors.value).length > 0) {
    dialog.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  if (editingId.value) collection.updateItem(editingId.value, toDraft())
  else collection.addItem(toDraft())
  close()
}

function confirmDelete(): void {
  if (editingId.value) collection.removeItem(editingId.value)
  close()
}

function errorId(field: Field): string | undefined {
  return errors.value[field] ? `item-${field}-error` : undefined
}

const fieldClass =
  'w-full rounded-sm border bg-canvas px-3 py-2.5 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
const labelClass = 'flex flex-col gap-2 text-sm font-semibold text-ink-heading'

function borderFor(field: Field): string {
  return errors.value[field] ? 'border-negative' : 'border-line'
}

function segmentClass(active: boolean): string {
  return active ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle'
}

defineExpose({ openNew, openEdit })
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="item-modal-title"
    class="m-auto w-[min(36rem,calc(100%-2rem))] rounded-sm border-2 border-brand bg-canvas p-0 text-ink backdrop:bg-ink-heading/60"
  >
    <form class="flex max-h-[90vh] max-h-[90dvh] flex-col gap-5 overflow-y-auto p-6" novalidate @submit.prevent="submit">
      <header class="flex items-start justify-between gap-4">
        <h2 id="item-modal-title" class="font-display text-2xl font-bold text-ink-heading">
          {{ editingId ? t('collection.editTitle') : t('collection.addTitle') }}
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

      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-sm font-semibold text-ink-heading">{{ t('collection.source') }}</legend>
        <div class="flex gap-2">
          <button
            v-for="option in (['catalog', 'manual'] as const)"
            :key="option"
            type="button"
            :aria-pressed="form.source === option"
            class="flex-1 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            :class="segmentClass(form.source === option)"
            @click="form.source = option"
          >
            {{ option === 'catalog' ? t('collection.fromCatalog') : t('collection.manual') }}
          </button>
        </div>
      </fieldset>

      <template v-if="form.source === 'catalog'">
        <label :class="labelClass">
          {{ t('collection.cardField') }}
          <select
            v-model="form.cardId"
            :class="[fieldClass, borderFor('cardId')]"
            :aria-invalid="!!errors.cardId"
            :aria-describedby="errorId('cardId')"
          >
            <option v-for="option in cardOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <p v-if="errors.cardId" :id="errorId('cardId')" class="-mt-3 text-xs font-bold text-negative">{{ t(errors.cardId) }}</p>
        <p v-if="selectedCard" class="-mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          {{ t('collection.gradeFromCard') }}
          <BaseBadge>{{ selectedCard.isSealed ? t('collection.formatSealed') : formatGrade(selectedCard.grade) }}</BaseBadge>
        </p>
      </template>

      <template v-else>
        <label :class="labelClass">
          {{ t('collection.nameField') }}
          <input
            v-model="form.name"
            type="text"
            autocomplete="off"
            :class="[fieldClass, borderFor('name')]"
            :aria-invalid="!!errors.name"
            :aria-describedby="errorId('name')"
          />
        </label>
        <p v-if="errors.name" :id="errorId('name')" class="-mt-3 text-xs font-bold text-negative">{{ t(errors.name) }}</p>

        <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <div class="flex flex-col gap-2">
            <label :class="labelClass">
              {{ t('collection.setField') }}
              <input
                v-model="form.set"
                type="text"
                autocomplete="off"
                :class="[fieldClass, borderFor('set')]"
                :aria-invalid="!!errors.set"
                :aria-describedby="errorId('set')"
              />
            </label>
            <p v-if="errors.set" :id="errorId('set')" class="text-xs font-bold text-negative">{{ t(errors.set) }}</p>
          </div>
          <label :class="labelClass">
            {{ t('collection.numberField') }}
            <input v-model="form.number" type="text" autocomplete="off" :class="[fieldClass, 'border-line']" />
          </label>
        </div>

        <fieldset class="flex flex-col gap-2">
          <legend class="mb-2 text-sm font-semibold text-ink-heading">{{ t('collection.formatField') }}</legend>
          <div class="flex gap-2">
            <button
              v-for="option in (['card', 'sealed'] as const)"
              :key="option"
              type="button"
              :aria-pressed="form.format === option"
              class="flex-1 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              :class="segmentClass(form.format === option)"
              @click="form.format = option"
            >
              {{ option === 'card' ? t('collection.formatCard') : t('collection.formatSealed') }}
            </button>
          </div>
        </fieldset>

        <div v-if="isManualCard" class="grid grid-cols-2 gap-4">
          <label :class="labelClass">
            {{ t('collection.graderField') }}
            <select v-model="form.grader" :class="[fieldClass, 'border-line']">
              <option v-for="grader in GRADERS" :key="grader" :value="grader">{{ grader }}</option>
            </select>
          </label>
          <label v-if="needsGradeValue" :class="labelClass">
            {{ t('collection.gradeValueField') }}
            <select v-model="form.gradeValue" :class="[fieldClass, 'border-line']">
              <option v-for="value in GRADE_VALUES" :key="value" :value="value">{{ value }}</option>
            </select>
          </label>
        </div>
      </template>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="flex flex-col gap-2">
          <label :class="labelClass">
            {{ t('collection.costField') }} ({{ currency }})
            <input
              v-model="form.cost"
              type="number"
              min="0"
              :step="inputStep"
              inputmode="decimal"
              :class="[fieldClass, borderFor('cost'), 'tabular-nums']"
              :aria-invalid="!!errors.cost"
              :aria-describedby="errorId('cost')"
            />
          </label>
          <p v-if="errors.cost" :id="errorId('cost')" class="text-xs font-bold text-negative">{{ t(errors.cost) }}</p>
        </div>
        <div class="flex flex-col gap-2">
          <label :class="labelClass">
            {{ t('collection.dateField') }}
            <input
              v-model="form.date"
              type="date"
              :max="today()"
              :class="[fieldClass, borderFor('date'), 'tabular-nums']"
              :aria-invalid="!!errors.date"
              :aria-describedby="errorId('date')"
            />
          </label>
          <p v-if="errors.date" :id="errorId('date')" class="text-xs font-bold text-negative">{{ t(errors.date) }}</p>
        </div>
      </div>

      <div v-if="form.source === 'manual'" class="flex flex-col gap-2">
        <label :class="labelClass">
          {{ t('collection.currentValueField') }} · {{ currency }}
          <input
            v-model="form.currentValue"
            type="number"
            min="0"
            :step="inputStep"
            inputmode="decimal"
            :class="[fieldClass, borderFor('currentValue'), 'tabular-nums']"
            :aria-invalid="!!errors.currentValue"
            :aria-describedby="errorId('currentValue') ?? 'item-current-value-hint'"
          />
        </label>
        <p v-if="errors.currentValue" :id="errorId('currentValue')" class="text-xs font-bold text-negative">
          {{ t(errors.currentValue) }}
        </p>
        <p v-else id="item-current-value-hint" class="text-xs text-ink-muted">{{ t('collection.currentValueHint') }}</p>
      </div>

      <div
        v-if="confirmingDelete"
        role="alert"
        class="flex flex-col gap-3 rounded-sm border border-negative bg-brand-crimson-soft p-4 text-sm text-ink-heading"
      >
        <p class="font-semibold">{{ t('collection.confirmDelete') }}</p>
        <div class="flex justify-end gap-2">
          <BaseButton variant="secondary" size="sm" @click="confirmingDelete = false">{{ t('actions.cancel') }}</BaseButton>
          <BaseButton variant="crimson" size="sm" @click="confirmDelete">{{ t('collection.confirmDeleteYes') }}</BaseButton>
        </div>
      </div>

      <footer v-else class="flex flex-wrap items-center justify-between gap-2">
        <BaseButton v-if="editingId" variant="secondary" size="sm" @click="confirmingDelete = true">
          {{ t('collection.delete') }}
        </BaseButton>
        <div class="ml-auto flex gap-2">
          <BaseButton variant="secondary" size="sm" @click="close">{{ t('actions.cancel') }}</BaseButton>
          <!-- BaseButton siempre es type="button"; el envío del formulario necesita un submit nativo. -->
          <button
            type="submit"
            class="inline-flex items-center justify-center rounded-sm border border-transparent bg-brand px-3 py-1.5 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {{ t('actions.save') }}
          </button>
        </div>
      </footer>
    </form>
  </dialog>
</template>
