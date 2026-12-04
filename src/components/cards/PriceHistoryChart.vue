<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatAmount, formatChange } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { buildPriceHistory, formatDate } from '@/composables/usePriceHistory'
import type { ChartRange, MessageKey, TradingCard } from '@/types'

const props = defineProps<{ card: TradingCard }>()
const { t, locale } = useI18n()

const ranges: { value: ChartRange; labelKey: MessageKey }[] = [
  { value: '1m', labelKey: 'cardDetail.range1m' },
  { value: '6m', labelKey: 'cardDetail.range6m' },
  { value: '1y', labelKey: 'cardDetail.range1y' },
  { value: 'max', labelKey: 'cardDetail.rangeMax' },
]

const BAR_SLOT = 10
const BAR_WIDTH = 7
const MIN_BAR_RATIO = 0.12

const range = ref<ChartRange>('1m')
const activeIndex = ref<number | null>(null)

const points = computed(() => buildPriceHistory(props.card, range.value))
watch(points, () => (activeIndex.value = null))

const bars = computed(() => {
  const prices = points.value.map((point) => point.price)
  const min = Math.min(...prices)
  const spread = Math.max(...prices) - min || 1
  return prices.map((price, index) => {
    const height = 100 * (MIN_BAR_RATIO + (1 - MIN_BAR_RATIO) * ((price - min) / spread))
    return { x: index * BAR_SLOT + (BAR_SLOT - BAR_WIDTH) / 2, y: 100 - height, height }
  })
})

const periodChange = computed(() => {
  const first = points.value[0]?.price ?? 0
  const last = points.value[points.value.length - 1]?.price ?? 0
  return first === 0 ? 0 : ((last - first) / first) * 100
})

const activePoint = computed(() =>
  activeIndex.value === null ? null : (points.value[activeIndex.value] ?? null),
)

// El tooltip se ancla a la barra activa, sin salirse de los bordes del gráfico.
const tooltipLeft = computed(() => {
  if (activeIndex.value === null) return '50%'
  const percent = ((activeIndex.value + 0.5) / points.value.length) * 100
  return `${Math.min(Math.max(percent, 12), 88)}%`
})

const firstDate = computed(() => formatPointDate(points.value[0]?.date))
const lastDate = computed(() => formatPointDate(points.value[points.value.length - 1]?.date))

function formatPointDate(date: string | undefined): string {
  return date ? formatDate(date, locale.value) : ''
}

const activeLabel = computed(() =>
  activePoint.value
    ? `${formatPointDate(activePoint.value.date)}: $${formatAmount(activePoint.value.price)}`
    : '',
)

function onFocus(): void {
  if (activeIndex.value === null) activeIndex.value = points.value.length - 1
}

function moveActive(step: number): void {
  const lastIndex = points.value.length - 1
  const current = activeIndex.value ?? lastIndex
  activeIndex.value = Math.min(Math.max(current + step, 0), lastIndex)
}

function jumpTo(index: number): void {
  activeIndex.value = index
}
</script>

<template>
  <section class="flex flex-col gap-4 rounded-sm border border-line bg-surface p-5">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-display text-lg font-bold text-ink-heading">{{ t('cardDetail.chartTitle') }}</h2>
        <p class="text-sm text-ink-muted">
          <span class="font-bold tabular-nums" :class="periodChange >= 0 ? 'text-positive' : 'text-negative'">
            {{ formatChange(periodChange, 1) }}
          </span>
          {{ t('cardDetail.inPeriod') }}
        </p>
      </div>
      <div role="group" :aria-label="t('cardDetail.range')" class="flex gap-1">
        <button
          v-for="option in ranges"
          :key="option.value"
          type="button"
          :aria-pressed="range === option.value"
          class="min-w-[3rem] rounded-sm border px-3 py-1.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="range === option.value ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle'"
          @click="range = option.value"
        >
          {{ t(option.labelKey) }}
        </button>
      </div>
    </header>

    <div
      class="relative rounded-sm bg-subtle px-3 pb-3 pt-14 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      tabindex="0"
      role="group"
      :aria-label="t('cardDetail.chartLabel')"
      @keydown.left.prevent="moveActive(-1)"
      @keydown.right.prevent="moveActive(1)"
      @keydown.home.prevent="jumpTo(0)"
      @keydown.end.prevent="jumpTo(points.length - 1)"
      @focus="onFocus"
      @blur="activeIndex = null"
      @mouseleave="activeIndex = null"
    >
      <p
        v-if="activePoint"
        class="pointer-events-none absolute top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded-sm bg-ink-heading px-3 py-1.5 text-xs text-canvas"
        :style="{ left: tooltipLeft }"
        aria-hidden="true"
      >
        {{ formatPointDate(activePoint.date) }} ·
        <span class="font-bold tabular-nums">${{ formatAmount(activePoint.price) }}</span>
      </p>
      <!-- Región siempre presente: los lectores de pantalla anuncian cada punto al moverse con flechas. -->
      <p class="sr-only" aria-live="polite">{{ activeLabel }}</p>

      <svg
        class="h-40 w-full"
        :viewBox="`0 0 ${points.length * BAR_SLOT} 100`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect
          v-for="(bar, index) in bars"
          :key="`${range}-${index}`"
          :x="bar.x"
          :y="bar.y"
          :width="BAR_WIDTH"
          :height="bar.height"
          class="transition-colors"
          :class="index === activeIndex ? 'fill-brand-crimson' : 'fill-brand'"
          @mouseenter="jumpTo(index)"
        />
      </svg>

      <div class="mt-2 flex justify-between text-xs text-ink-muted tabular-nums" aria-hidden="true">
        <span>{{ firstDate }}</span>
        <span>{{ lastDate }}</span>
      </div>
    </div>
  </section>
</template>
