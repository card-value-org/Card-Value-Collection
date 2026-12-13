<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseCrownIcon from '@/components/base/BaseCrownIcon.vue'
import { ACCEPTED_IMAGE_TYPES } from '@/composables/usePhotoSearch'
import { useI18n } from '@/composables/useI18n'
import type { UploadedPhoto } from '@/types'

// Recuadro de subida: click (input file) o arrastrar y soltar. La validación del archivo la hace el padre.
// Con `multiple` emite un `select` por cada archivo elegido.
const props = defineProps<{
  inputId: string
  label: string
  photo: UploadedPhoto | null
  invalid: boolean
  scanning?: boolean
  compact?: boolean
  multiple?: boolean
}>()
const emit = defineEmits<{ select: [file: File] }>()

const { t } = useI18n()
const errorId = computed(() => `${props.inputId}-error`)

// Contador: dragleave también se dispara al pasar sobre los hijos del recuadro.
const dragDepth = ref(0)
const isDragging = computed(() => dragDepth.value > 0)

function emitFiles(files: FileList | null | undefined) {
  const list = Array.from(files ?? [])
  ;(props.multiple ? list : list.slice(0, 1)).forEach((file) => emit('select', file))
}

function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  emitFiles(input.files)
  input.value = ''
}

function onDrop(event: DragEvent) {
  dragDepth.value = 0
  emitFiles(event.dataTransfer?.files)
}

const borderClass = computed(() => {
  if (isDragging.value) return 'border-dashed border-gold bg-subtle'
  if (props.invalid) return 'border-dashed border-brand-crimson-text'
  if (props.photo) return 'border-brand'
  return 'border-dashed border-line hover:border-brand'
})
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2">
    <span class="truncate text-xs font-bold uppercase tracking-[0.15em] text-ink-heading md:tracking-[0.2em]">{{ label }}</span>

    <label
      :for="inputId"
      class="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 bg-surface p-3 text-center md:gap-3 md:p-4 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand"
      :class="[borderClass, compact ? 'min-h-32 md:min-h-28' : 'min-h-32 md:min-h-72']"
      @dragenter.prevent="dragDepth++"
      @dragover.prevent
      @dragleave.prevent="dragDepth--"
      @drop.prevent="onDrop"
    >
      <input
        :id="inputId"
        type="file"
        :accept="ACCEPTED_IMAGE_TYPES"
        :multiple="multiple"
        class="sr-only"
        :aria-label="`${label}: ${photo ? t('search.changePhoto') : t('search.choosePhoto')}`"
        :aria-invalid="invalid"
        :aria-describedby="invalid ? errorId : undefined"
        @change="onChange"
      />

      <template v-if="photo">
        <span class="relative block w-full overflow-hidden">
          <img
            :src="photo.url"
            :alt="`${t('search.previewAlt')}: ${photo.name}`"
            class="mx-auto w-full object-contain"
            :class="compact ? 'max-h-20 md:max-h-24' : 'max-h-20 md:max-h-48'"
          />
          <span
            v-if="scanning"
            class="absolute inset-x-0 top-0 h-0.5 animate-scan bg-gold motion-reduce:animate-none"
            aria-hidden="true"
          />
        </span>
        <span class="flex w-full flex-col items-center gap-1">
          <span v-if="!compact" class="hidden text-xs font-bold uppercase tracking-[0.2em] text-ink-heading md:block">
            {{ t('search.uploaded') }}
          </span>
          <span class="max-w-full truncate text-xs text-ink-muted md:text-sm">{{ photo.name }}</span>
        </span>
        <span class="hidden h-0.5 w-3/4 bg-gold md:block" aria-hidden="true" />
        <span
          class="max-w-full truncate rounded-lg border border-line bg-canvas px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-heading md:px-3 md:py-2 md:text-xs md:tracking-wider"
          aria-hidden="true"
        >
          + {{ t('search.changePhoto') }}
        </span>
      </template>

      <template v-else>
        <span class="block h-7 w-7 text-brand-crimson-text dark:text-brand" aria-hidden="true">
          <BaseCrownIcon />
        </span>
        <span class="text-xs font-semibold text-ink-heading md:text-sm">{{ t('search.dropHint') }}</span>
        <span class="text-xs text-ink-muted">{{ t('search.formats') }}</span>
      </template>
    </label>

    <p v-if="invalid" :id="errorId" role="alert" class="text-sm font-semibold text-brand-crimson-text">
      {{ t('search.invalidFile') }}
    </p>
  </div>
</template>
