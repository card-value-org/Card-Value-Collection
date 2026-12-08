<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import PhotoDropzone from '@/components/search/PhotoDropzone.vue'
import { catalogCardLabel, isBlank, parseAmount } from '@/composables/useCollectionInputs'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { isAcceptedImage } from '@/composables/usePhotoSearch'
import { cards } from '@/data/cards'
import { collectionPhotoRecognition } from '@/data/photoMatches'
import type { CollectionItemDraft, MessageKey, UploadedPhoto } from '@/types'

// Carga por fotos (IA simulada): 1 ítem por foto, reconocido tras un "escaneo"; la lista queda editable antes de guardar.
interface PhotoRow {
  key: number
  photo: UploadedPhoto
  cardId: string
  cost: string | number
  scanning: boolean
  error?: MessageKey
}

const SCAN_DURATION_MS = 1200

const { t } = useI18n()
const { currency, inputStep, toUsd } = useMoney()

const rows = ref<PhotoRow[]>([])
const invalidFile = ref(false)
const listError = ref<MessageKey | null>(null)
const timers = new Set<ReturnType<typeof setTimeout>>()
let nextKey = 0

const cardOptions = cards.map((card) => ({ value: card.id, label: catalogCardLabel(card) }))

function addPhoto(file: File): void {
  invalidFile.value = !isAcceptedImage(file)
  if (invalidFile.value) return
  listError.value = null
  const key = nextKey++
  const recognizedId = collectionPhotoRecognition[key % collectionPhotoRecognition.length] ?? cards[0]?.id ?? ''
  rows.value.push({ key, photo: { name: file.name, url: URL.createObjectURL(file) }, cardId: '', cost: '', scanning: true })
  const timer = setTimeout(() => {
    timers.delete(timer)
    const row = rows.value.find((candidate) => candidate.key === key)
    if (row) Object.assign(row, { cardId: recognizedId, scanning: false })
  }, SCAN_DURATION_MS)
  timers.add(timer)
}

function removeRow(key: number): void {
  const row = rows.value.find((candidate) => candidate.key === key)
  if (row) URL.revokeObjectURL(row.photo.url)
  rows.value = rows.value.filter((candidate) => candidate.key !== key)
}

function reset(): void {
  timers.forEach(clearTimeout)
  timers.clear()
  rows.value.forEach((row) => URL.revokeObjectURL(row.photo.url))
  rows.value = []
  invalidFile.value = false
  listError.value = null
}

/** Valida la lista y devuelve los ítems a guardar, o `null` si hay errores. */
function collect(addedAt: string): CollectionItemDraft[] | null {
  if (rows.value.length === 0) {
    listError.value = 'collection.photosEmpty'
    return null
  }
  if (rows.value.some((row) => row.scanning)) {
    listError.value = 'collection.photosScanning'
    return null
  }
  listError.value = null
  rows.value.forEach((row) => {
    const cost = parseAmount(row.cost)
    row.error = isBlank(row.cost) ? 'collection.required' : cost === null || cost < 0 ? 'collection.invalidCost' : undefined
  })
  if (rows.value.some((row) => row.error)) return null
  return rows.value.map((row) => ({ cardId: row.cardId, purchasePrice: toUsd(parseAmount(row.cost) ?? 0), addedAt }))
}

onBeforeUnmount(reset)

const fieldClass =
  'w-full rounded-sm border bg-canvas px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30'

defineExpose({ collect, reset })
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="text-xs text-ink-muted">{{ t('collection.photosHint') }}</p>
    <PhotoDropzone
      input-id="collection-photos"
      :label="t('collection.photosLabel')"
      :photo="null"
      :invalid="invalidFile"
      compact
      multiple
      @select="addPhoto"
    />

    <ul v-if="rows.length > 0" class="flex flex-col gap-3" :aria-label="t('collection.photosList')">
      <li
        v-for="(row, index) in rows"
        :key="row.key"
        class="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-start gap-3 rounded-sm border border-line bg-surface p-3"
      >
        <img :src="row.photo.url" :alt="`${t('search.previewAlt')}: ${row.photo.name}`" class="h-16 w-12 rounded-sm object-cover" />
        <div class="flex min-w-0 flex-col gap-2">
          <p v-if="row.scanning" class="animate-pulse text-sm font-semibold text-ink-muted motion-reduce:animate-none" role="status">
            {{ t('collection.photosRecognizing') }}
          </p>
          <template v-else>
            <select
              v-model="row.cardId"
              :aria-label="`${t('collection.cardField')} ${index + 1}`"
              :class="[fieldClass, 'border-line']"
            >
              <option v-for="option in cardOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
            <label class="flex flex-col gap-1 text-xs font-semibold text-ink-heading">
              {{ t('collection.costField') }} ({{ currency }})
              <input
                v-model="row.cost"
                type="number"
                min="0"
                :step="inputStep"
                inputmode="decimal"
                :class="[fieldClass, row.error ? 'border-negative' : 'border-line', 'tabular-nums']"
                :aria-invalid="!!row.error"
                :aria-describedby="row.error ? `photo-row-${row.key}-error` : undefined"
              />
            </label>
            <p v-if="row.error" :id="`photo-row-${row.key}-error`" class="text-xs font-bold text-negative">{{ t(row.error) }}</p>
          </template>
        </div>
        <button
          type="button"
          class="rounded-sm p-2 text-ink-muted hover:bg-subtle hover:text-negative focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          :aria-label="`${t('collection.photosRemove')}: ${row.photo.name}`"
          @click="removeRow(row.key)"
        >
          <Trash2 class="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
    </ul>

    <p v-if="listError" role="alert" class="text-xs font-bold text-negative">{{ t(listError) }}</p>
  </div>
</template>
