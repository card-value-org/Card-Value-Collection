<script setup lang="ts">
import { computed, ref } from 'vue'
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
    <figure class="relative flex aspect-[3/4] items-center justify-center rounded-sm border-2 border-brand-crimson bg-canvas p-6">
      <img :src="imageSrc" :alt="imageAlt" class="h-full w-full object-contain" :class="{ 'opacity-40': missingBack }" />
      <figcaption
        v-if="missingBack"
        class="absolute inset-x-6 bottom-6 rounded-sm bg-surface px-3 py-2 text-center text-xs font-bold text-ink-muted"
      >
        {{ t('cardDetail.noBack') }}
      </figcaption>
    </figure>

    <div role="group" :aria-label="t('cardDetail.side')" class="flex gap-2">
      <button
        v-for="option in sides"
        :key="option.value"
        type="button"
        :aria-pressed="side === option.value"
        class="flex-1 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :class="side === option.value ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-surface'"
        @click="side = option.value"
      >
        {{ t(option.labelKey) }}
      </button>
    </div>
  </div>
</template>
