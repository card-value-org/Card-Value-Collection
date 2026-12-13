<script setup lang="ts">
import { computed, ref } from 'vue'
import { Maximize2, X } from 'lucide-vue-next'
import { cardTitle } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import type { CardSide, MessageKey, TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t } = useI18n()

const PLACEHOLDER_IMAGE = '/cards/placeholder-card.svg'
const sides: { value: CardSide; labelKey: MessageKey }[] = [
  { value: 'front', labelKey: 'cardDetail.front' },
  { value: 'back', labelKey: 'cardDetail.back' },
]

const side = ref<CardSide>('front')
// Ampliación a pantalla completa en un <dialog> nativo (Esc o click afuera cierra).
const zoomDialog = ref<HTMLDialogElement | null>(null)

function openZoom(): void {
  if (!missingBack.value) zoomDialog.value?.showModal()
}

function onZoomClick(event: MouseEvent): void {
  if (event.target === zoomDialog.value) zoomDialog.value?.close()
}
const missingBack = computed(() => side.value === 'back' && !props.card.backImage)
const imageSrc = computed(() =>
  side.value === 'front' ? props.card.image : (props.card.backImage ?? PLACEHOLDER_IMAGE),
)
const imageAlt = computed(
  () => `${cardTitle(props.card)}, ${props.card.set} (${t(`cardDetail.${side.value}`)})`,
)
</script>

<template>
  <div class="mx-auto flex w-full max-w-xs flex-col gap-3 lg:max-w-none">
    <figure class="relative flex aspect-[3/4] items-center justify-center rounded-lg border-2 border-brand-crimson bg-canvas p-6">
      <button
        type="button"
        class="group/zoom flex h-full w-full items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default"
        :disabled="missingBack"
        :aria-label="`${t('cardDetail.zoom')}: ${imageAlt}`"
        @click="openZoom"
      >
        <img :src="imageSrc" :alt="imageAlt" class="h-full w-full object-contain" :class="{ 'opacity-40': missingBack }" />
        <span
          v-if="!missingBack"
          class="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-canvas/90 p-2 text-ink-heading shadow-md transition-transform group-hover/zoom:scale-110"
          aria-hidden="true"
        >
          <Maximize2 class="h-4 w-4" />
        </span>
      </button>
      <figcaption
        v-if="missingBack"
        class="absolute inset-x-6 bottom-6 rounded-lg bg-surface px-3 py-2 text-center text-xs font-bold text-ink-muted"
      >
        {{ t('cardDetail.noBack') }}
      </figcaption>
    </figure>

    <dialog
      ref="zoomDialog"
      :aria-label="imageAlt"
      class="m-auto max-h-[95dvh] max-w-[95vw] bg-transparent p-0 backdrop:bg-overlay/85"
      @click="onZoomClick"
    >
      <img :src="imageSrc" :alt="imageAlt" class="max-h-[90dvh] max-w-[90vw] rounded-xl object-contain" />
      <button
        type="button"
        class="fixed right-4 top-4 inline-flex items-center justify-center rounded-full bg-canvas p-2.5 text-ink-heading shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        :aria-label="t('cardDetail.closeZoom')"
        @click="zoomDialog?.close()"
      >
        <X class="h-5 w-5" aria-hidden="true" />
      </button>
    </dialog>

    <div role="group" :aria-label="t('cardDetail.side')" class="flex gap-2">
      <button
        v-for="option in sides"
        :key="option.value"
        type="button"
        :aria-pressed="side === option.value"
        class="flex-1 rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :class="side === option.value ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-surface'"
        @click="side = option.value"
      >
        {{ t(option.labelKey) }}
      </button>
    </div>
  </div>
</template>
