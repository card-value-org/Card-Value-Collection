<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { X } from 'lucide-vue-next'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import CollectionLotFields from '@/components/collection/CollectionLotFields.vue'
import CollectionLotPreview from '@/components/collection/CollectionLotPreview.vue'
import CollectionPhotoImport from '@/components/collection/CollectionPhotoImport.vue'
import PurchaseDateField from '@/components/collection/PurchaseDateField.vue'
import {
  catalogCardLabel,
  isBlank,
  isValidPastDate,
  localToday,
  parseAmount,
  splitLot,
} from '@/composables/useCollectionInputs'
import { formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { cards } from '@/data/cards'
import { useCollectionStore } from '@/stores/useCollectionStore'
import { useToastStore } from '@/stores/useToastStore'
import type {
  CardFormat,
  CheckOption,
  CollectionAddSource,
  CollectionItem,
  CollectionItemDraft,
  Grader,
  LotPreviewRow,
  MessageKey,
} from '@/types'

// <dialog> nativo para agregar (Guía de Mercado, Por Fotos o Manual) o editar un ítem, con opción de lote.
type Field = 'cardId' | 'name' | 'set' | 'cost' | 'date' | 'currentValue' | 'lotTotal' | 'lotCards'

interface FormState {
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
const SOURCES: { value: CollectionAddSource; label: MessageKey }[] = [
  { value: 'market', label: 'collection.sourceMarket' },
  { value: 'photos', label: 'collection.sourcePhotos' },
  { value: 'manual', label: 'collection.manual' },
]

const { t } = useI18n()
const { currency, inputStep, toUsd, toInputValue } = useMoney()
const collection = useCollectionStore()
const toast = useToastStore()

const dialog = ref<HTMLDialogElement | null>(null)
const photoImport = ref<InstanceType<typeof CollectionPhotoImport> | null>(null)
const editing = ref<CollectionItem | null>(null)
const source = ref<CollectionAddSource>('market')
const errors = ref<Partial<Record<Field, MessageKey>>>({})
// Cambia en cada apertura para reiniciar el estado interno del campo de fecha.
const openCount = ref(0)

const lot = reactive({ enabled: false, selected: [] as string[], total: '' as string | number })
const lotPreview = ref<LotPreviewRow[] | null>(null)
let applyLot: (() => void) | null = null

function emptyForm(cardId?: string): FormState {
  return {
    cardId: cardId ?? cards[0]?.id ?? '',
    name: '',
    set: '',
    number: '',
    format: 'card',
    grader: 'PSA',
    gradeValue: '10',
    cost: '',
    date: localToday(),
    currentValue: '',
  }
}

const form = reactive<FormState>(emptyForm())

const cardOptions = computed(() => cards.map((card) => ({ value: card.id, label: catalogCardLabel(card) })))
const selectedCard = computed(() => cards.find((card) => card.id === form.cardId))
const isManualCard = computed(() => source.value === 'manual' && form.format === 'card')
const needsGradeValue = computed(() => isManualCard.value && form.grader !== 'Raw')
const canBeLot = computed(() => source.value !== 'photos')

// Al agregar, las cartas del lote salen del catálogo; al editar, de los ítems que ya están en la colección.
const lotOptions = computed<CheckOption[]>(() => {
  if (editing.value) {
    const editingId = editing.value.id
    return collection.entries
      .filter((entry) => entry.item.id !== editingId)
      .map((entry) => ({ value: entry.item.id, label: `${shortName(entry.name, entry.number)} · ${entry.set}` }))
  }
  return cardOptions.value.filter((option) => option.value !== form.cardId)
})

function shortName(name: string, number: string): string {
  return number ? `${name} #${number}` : name
}

function fillForm(item: CollectionItem): void {
  const base = emptyForm()
  const manual = item.manual
  Object.assign(form, base, {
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

function resetState(): void {
  errors.value = {}
  Object.assign(lot, { enabled: false, selected: [], total: '' })
  lotPreview.value = null
  applyLot = null
  photoImport.value?.reset()
  openCount.value += 1
}

/** `cardId` precarga una carta del catálogo (ej. desde el Detalle de Carta). */
function openNew(cardId?: string): void {
  editing.value = null
  source.value = 'market'
  Object.assign(form, emptyForm(cardId))
  resetState()
  dialog.value?.showModal()
}

function openEdit(item: CollectionItem): void {
  editing.value = item
  source.value = item.manual ? 'manual' : 'market'
  fillForm(item)
  resetState()
  dialog.value?.showModal()
}

function close(): void {
  dialog.value?.close()
  photoImport.value?.reset()
}

function validate(): Partial<Record<Field, MessageKey>> {
  const result: Partial<Record<Field, MessageKey>> = {}
  if (source.value === 'market' && !selectedCard.value) result.cardId = 'collection.required'
  if (source.value === 'manual') {
    if (!form.name.trim()) result.name = 'collection.required'
    if (!form.set.trim()) result.set = 'collection.required'
    const value = parseAmount(form.currentValue)
    if (!isBlank(form.currentValue) && (value === null || value < 0)) result.currentValue = 'collection.invalidValue'
  }
  if (lot.enabled && canBeLot.value) {
    const total = parseAmount(lot.total)
    if (isBlank(lot.total)) result.lotTotal = 'collection.required'
    else if (total === null || total < 0) result.lotTotal = 'collection.invalidCost'
    if (lot.selected.length === 0) result.lotCards = 'collection.lotNeedsCards'
  } else if (source.value !== 'photos') {
    const cost = parseAmount(form.cost)
    if (isBlank(form.cost)) result.cost = 'collection.required'
    else if (cost === null || cost < 0) result.cost = 'collection.invalidCost'
  }
  if (!form.date) result.date = 'collection.required'
  else if (!isValidPastDate(form.date)) result.date = 'collection.invalidDate'
  return result
}

function toDraft(): CollectionItemDraft {
  // Los montos se escriben en la moneda elegida y se guardan en USD.
  const base = {
    purchasePrice: toUsd(parseAmount(form.cost) ?? 0),
    addedAt: form.date,
    ...(editing.value?.lotId && { lotId: editing.value.lotId }),
  }
  if (source.value === 'market') return { ...base, cardId: form.cardId }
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

function draftValue(draft: CollectionItemDraft): number {
  if (draft.cardId) return cards.find((card) => card.id === draft.cardId)?.lastSold ?? 0
  return draft.manual?.currentValue ?? editing.value?.purchasePrice ?? 0
}

function draftName(draft: CollectionItemDraft): string {
  const card = draft.cardId ? cards.find((candidate) => candidate.id === draft.cardId) : undefined
  if (card) return shortName(card.name, card.number)
  return draft.manual ? shortName(draft.manual.name, draft.manual.number) : ''
}

// Prepara el reparto proporcional y lo deja pendiente hasta que el usuario confirme el resumen.
function prepareLot(): void {
  const totalUsd = toUsd(parseAmount(lot.total) ?? 0)
  const lotId = crypto.randomUUID()
  const main = toDraft()

  if (editing.value) {
    const editingId = editing.value.id
    const companions = collection.entries.filter((entry) => lot.selected.includes(entry.item.id))
    const shares = splitLot(totalUsd, [draftValue(main), ...companions.map((entry) => entry.currentValue)])
    lotPreview.value = [
      { name: draftName(main), newCost: shares[0] ?? 0, oldCost: editing.value.purchasePrice },
      ...companions.map((entry, index) => ({
        name: shortName(entry.name, entry.number),
        newCost: shares[index + 1] ?? 0,
        oldCost: entry.item.purchasePrice,
      })),
    ]
    applyLot = () => {
      collection.updateItem(editingId, { ...main, purchasePrice: shares[0] ?? 0, lotId })
      collection.patchItems(
        Object.fromEntries(
          companions.map((entry, index) => [
            entry.item.id,
            { purchasePrice: shares[index + 1] ?? 0, addedAt: main.addedAt, lotId },
          ]),
        ),
      )
    }
    return
  }

  const companionIds = lot.selected.filter((cardId) => cardId !== form.cardId)
  const drafts: CollectionItemDraft[] = [
    main,
    ...companionIds.map((cardId) => ({ cardId, purchasePrice: 0, addedAt: main.addedAt })),
  ]
  const shares = splitLot(totalUsd, drafts.map(draftValue))
  lotPreview.value = drafts.map((draft, index) => ({ name: draftName(draft), newCost: shares[index] ?? 0 }))
  applyLot = () => collection.addItems(drafts.map((draft, index) => ({ ...draft, purchasePrice: shares[index] ?? 0, lotId })))
}

function confirmLot(): void {
  const count = lotPreview.value?.length ?? 0
  applyLot?.()
  close()
  toast.success(`${t('toast.lotSaved')}: ${count} ${t('collection.cardMany')}`)
}

function submit(): void {
  errors.value = validate()
  if (Object.keys(errors.value).length > 0) {
    dialog.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  if (source.value === 'photos') {
    const drafts = photoImport.value?.collect(form.date)
    if (!drafts) return
    collection.addItems(drafts)
    close()
    toast.success(drafts.length === 1 ? t('toast.added') : `${t('toast.addedMany')}: ${drafts.length}`)
    return
  }

  if (lot.enabled) {
    prepareLot()
    return
  }

  if (editing.value) {
    collection.updateItem(editing.value.id, toDraft())
    close()
    toast.success(t('toast.saved'))
  } else {
    collection.addItem(toDraft())
    close()
    toast.success(t('toast.added'))
  }
}

function errorId(field: Field): string | undefined {
  return errors.value[field] ? `item-${field}-error` : undefined
}

const fieldClass =
  'w-full rounded-sm border bg-canvas px-3 py-2.5 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'
const labelClass = 'flex flex-col gap-2 text-sm font-semibold text-ink-heading'
const segmentBase =
  'flex-1 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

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
          {{ lotPreview ? t('collection.lotPreviewTitle') : editing ? t('collection.editTitle') : t('collection.addTitle') }}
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

      <template v-if="lotPreview">
        <CollectionLotPreview :rows="lotPreview" />
        <footer class="flex justify-end gap-2">
          <BaseButton variant="secondary" size="sm" @click="lotPreview = null">{{ t('collection.back') }}</BaseButton>
          <BaseButton variant="primary" size="sm" @click="confirmLot">{{ t('collection.lotConfirm') }}</BaseButton>
        </footer>
      </template>

      <template v-else>
        <fieldset v-if="!editing" class="flex flex-col gap-2">
          <legend class="mb-2 text-sm font-semibold text-ink-heading">{{ t('collection.source') }}</legend>
          <div class="flex gap-2">
            <button
              v-for="option in SOURCES"
              :key="option.value"
              type="button"
              :aria-pressed="source === option.value"
              :class="[segmentBase, segmentClass(source === option.value)]"
              @click="source = option.value"
            >
              {{ t(option.label) }}
            </button>
          </div>
          <p v-if="source === 'market'" class="text-xs text-ink-muted">{{ t('collection.marketHint') }}</p>
        </fieldset>

        <CollectionPhotoImport v-if="source === 'photos'" ref="photoImport" />

        <template v-else-if="source === 'market'">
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
                :class="[segmentBase, segmentClass(form.format === option)]"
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

          <div class="flex flex-col gap-2">
            <label :class="labelClass">
              {{ t('collection.currentValueField') }} ({{ currency }})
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
        </template>

        <div v-if="source !== 'photos' && !lot.enabled" class="flex flex-col gap-2">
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

        <PurchaseDateField :key="openCount" v-model="form.date" :error="errors.date" />

        <CollectionLotFields
          v-if="canBeLot"
          v-model:enabled="lot.enabled"
          v-model:selected="lot.selected"
          v-model:total="lot.total"
          :options="lotOptions"
          :total-error="errors.lotTotal"
          :selection-error="errors.lotCards"
        />

        <footer class="flex justify-end gap-2">
          <BaseButton variant="secondary" size="sm" @click="close">{{ t('actions.cancel') }}</BaseButton>
          <!-- BaseButton siempre es type="button"; el envío del formulario necesita un submit nativo. -->
          <button
            type="submit"
            class="inline-flex items-center justify-center rounded-sm border border-transparent bg-brand px-3 py-1.5 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {{ source === 'photos' ? t('collection.saveAll') : lot.enabled ? t('collection.lotReview') : t('actions.save') }}
          </button>
        </footer>
      </template>
    </form>
  </dialog>
</template>
