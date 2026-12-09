<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseChartFrame from '@/components/base/BaseChartFrame.vue'
import { niceScale, spreadIndexes, toTicks, valueToTop } from '@/composables/useChartScale'
import { formatChange } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { buildPriceHistory, formatAxisDate, formatDate } from '@/composables/usePriceHistory'
import { tooltipAnchor } from '@/composables/useTooltipAnchor'
import type { ChartRange, MessageKey, TradingCard } from '@/types'

// Evolución de precio en barras (Figma · Detalle): eje Y en la moneda activa, eje X con fechas y tooltip con el valor exacto.
const props = defineProps<{ card: TradingCard }>()
const { t, locale } = useI18n()
const { formatMoney, fromUsd, formatCompactAmount } = useMoney()

const ranges: { value: ChartRange; labelKey: MessageKey }[] = [
  { value: '1m', labelKey: 'cardDetail.range1m' },
  { value: '6m', labelKey: 'cardDetail.range6m' },
  { value: '1y', labelKey: 'cardDetail.range1y' },
  { value: 'max', labelKey: 'cardDetail.rangeMax' },
]

const BAR_FILL = 0.7

const range = ref<ChartRange>('1m')
const activeIndex = ref<number | null>(null)

const points = computed(() => buildPriceHistory(props.card, range.value))
watch(points, () => (activeIndex.value = null))

// La escala se arma en la moneda elegida para que las marcas del eje sean números redondos en esa moneda.
const values = computed(() => points.value.map((point) => fromUsd(point.price)))
const domain = computed(() => niceScale(Math.min(...values.value), Math.max(...values.value)))
const monthly = computed(() => range.value === '1y' || range.value === 'max')

const yTicks = computed(() =>
  toTicks(domain.value.ticks, domain.value.ticks.map((tick) => valueToTop(tick, domain.value)), formatCompactAmount),
)
const xTicks = computed(() =>
  spreadIndexes(points.value.length).map((index) => ({
    label: formatAxisDate(points.value[index]?.date ?? '', locale.value, monthly.value),
    percent: ((index + 0.5) / points.value.length) * 100,
  })),
)

const slot = computed(() => 100 / Math.max(points.value.length, 1))
const bars = computed(() =>
  values.value.map((value, index) => {
    const top = valueToTop(value, domain.value)
    return { x: index * slot.value + (slot.value * (1 - BAR_FILL)) / 2, y: top, height: 100 - top }
  }),
)

const periodChange = computed(() => {
  const first = points.value[0]?.price ?? 0
  const last = points.value[points.value.length - 1]?.price ?? 0
  return first === 0 ? 0 : ((last - first) / first) * 100
})

const activePoint = computed(() => (activeIndex.value === null ? null : (points.value[activeIndex.value] ?? null)))
const activeChange = computed(() => {
  if (activeIndex.value === null || activeIndex.value === 0) return null
  const previous = points.value[activeIndex.value - 1]?.price ?? 0
  const current = points.value[activeIndex.value]?.price ?? 0
  return previous === 0 ? 0 : ((current - previous) / previous) * 100
})

const tooltipStyle = computed(() =>
  tooltipAnchor(activeIndex.value === null ? 50 : ((activeIndex.value + 0.5) / points.value.length) * 100),
)

const activeLabel = computed(() =>
  activePoint.value ? `${formatDate(activePoint.value.date, locale.value)}: ${formatMoney(activePoint.value.price)}` : '',
)

function onPointerMove(event: PointerEvent): void {
  const target = event.currentTarget as HTMLElement
  const ratio = (event.clientX - target.getBoundingClientRect().left) / target.clientWidth
  activeIndex.value = Math.min(Math.max(Math.floor(ratio * points.value.length), 0), points.value.length - 1)
}

function onFocus(): void {
  if (activeIndex.value === null) activeIndex.value = points.value.length - 1
}

function moveActive(step: number): void {
  const lastIndex = points.value.length - 1
  const current = activeIndex.value ?? lastIndex
  activeIndex.value = Math.min(Math.max(current + step, 0), lastIndex)
}
</script>

<template>
  <section class="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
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
          class="min-w-[2.75rem] rounded-full px-3 py-1.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="range === option.value ? 'bg-brand text-canvas' : 'text-ink-muted hover:bg-subtle hover:text-ink-heading'"
          @click="range = option.value"
        >
          {{ t(option.labelKey) }}
        </button>
      </div>
    </header>

    <div
      class="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      tabindex="0"
      role="group"
      :aria-label="t('cardDetail.chartLabel')"
      @keydown.left.prevent="moveActive(-1)"
      @keydown.right.prevent="moveActive(1)"
      @keydown.home.prevent="activeIndex = 0"
      @keydown.end.prevent="activeIndex = points.length - 1"
      @focus="onFocus"
      @blur="activeIndex = null"
    >
      <!-- Región siempre presente: los lectores de pantalla anuncian cada punto al moverse con flechas. -->
      <p class="sr-only" aria-live="polite">{{ activeLabel }}</p>

      <BaseChartFrame :y-ticks="yTicks" :x-ticks="xTicks" class="h-56 md:h-64">
        <div class="absolute inset-0 touch-pan-y" @pointermove="onPointerMove" @pointerleave="activeIndex = null">
          <svg class="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <rect
              v-for="(bar, index) in bars"
              :key="`${range}-${index}`"
              :x="bar.x"
              :y="bar.y"
              :width="slot * BAR_FILL"
              :height="bar.height"
              rx="0.6"
              class="transition-[fill]"
              :class="index === activeIndex ? 'fill-brand' : activeIndex === null ? 'fill-brand/75' : 'fill-brand/45'"
            />
          </svg>

          <div
            v-if="activePoint"
            class="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-lg border border-brand bg-canvas px-3 py-2 text-xs shadow-lg"
            :style="tooltipStyle"
            aria-hidden="true"
          >
            <p class="text-ink-muted">{{ formatDate(activePoint.date, locale) }}</p>
            <p class="font-bold tabular-nums text-ink-heading">
              {{ formatMoney(activePoint.price) }}
              <span v-if="activeChange !== null" :class="activeChange >= 0 ? 'text-positive' : 'text-negative'">
                {{ formatChange(activeChange, 1) }}
              </span>
            </p>
          </div>
        </div>
      </BaseChartFrame>
    </div>
  </section>
</template>
