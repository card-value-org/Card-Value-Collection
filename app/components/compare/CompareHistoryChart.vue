<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseChartFrame from '@/components/base/BaseChartFrame.vue'
import { niceScale, spreadIndexes, toTicks, valueToTop } from '@/composables/useChartScale'
import { formatChange } from '@/composables/useFormatters'
import type { CompareSlot } from '@/composables/useCompareSelection'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { buildPriceHistory, formatAxisDate, formatDate } from '@/composables/usePriceHistory'
import { tooltipAnchor } from '@/composables/useTooltipAnchor'
import type { ChartRange, MessageKey } from '@/types'

// Líneas superpuestas en % de variación desde el inicio del rango: así se comparan cartas de precios muy distintos.
const props = defineProps<{ items: CompareSlot[] }>()
const { t, locale } = useI18n()
const { formatMoney } = useMoney()

const ranges: { value: ChartRange; labelKey: MessageKey }[] = [
  { value: '1m', labelKey: 'cardDetail.range1m' },
  { value: '6m', labelKey: 'cardDetail.range6m' },
  { value: '1y', labelKey: 'cardDetail.range1y' },
  { value: 'max', labelKey: 'cardDetail.rangeMax' },
]

// El color sigue a la posición de la carta (Carta 1/2/3), no a su orden en la lista.
const STROKES = ['stroke-series-1', 'stroke-series-2', 'stroke-series-3']
const DOTS = ['bg-series-1', 'bg-series-2', 'bg-series-3']

const range = ref<ChartRange>('1m')
const activeIndex = ref<number | null>(null)

const series = computed(() =>
  props.items.map(({ slot, card }) => {
    const points = buildPriceHistory(card, range.value)
    const base = points[0]?.price ?? 0
    const values = points.map((point) => (base === 0 ? 0 : ((point.price - base) / base) * 100))
    return { slot, card, points, values, change: values[values.length - 1] ?? 0 }
  }),
)
watch(series, () => (activeIndex.value = null))

const pointCount = computed(() => series.value[0]?.points.length ?? 0)

// El dominio siempre incluye 0% para que la línea base del inicio del rango quede visible.
const domain = computed(() => {
  const all = series.value.flatMap((item) => item.values)
  return niceScale(Math.min(0, ...all), Math.max(0, ...all))
})

function xPercent(index: number): number {
  return pointCount.value <= 1 ? 0 : (index / (pointCount.value - 1)) * 100
}

function yPercent(value: number): number {
  return valueToTop(value, domain.value)
}

const yTicks = computed(() =>
  toTicks(domain.value.ticks, domain.value.ticks.map(yPercent), (value) => (value === 0 ? '0%' : formatChange(value, 0))),
)
const xTicks = computed(() => {
  const points = series.value[0]?.points ?? []
  const monthly = range.value === '1y' || range.value === 'max'
  return spreadIndexes(points.length).map((index) => ({
    label: formatAxisDate(points[index]?.date ?? '', locale.value, monthly),
    percent: xPercent(index),
  }))
})

const paths = computed(() =>
  series.value.map((item) => ({
    slot: item.slot,
    d: item.values.map((value, index) => `${index === 0 ? 'M' : 'L'}${xPercent(index)},${yPercent(value)}`).join(' '),
  })),
)

const baselineY = computed(() => yPercent(0))
const axisDates = computed(() => {
  const points = series.value[0]?.points ?? []
  const firstPoint = points[0]
  const lastPoint = points.at(-1)
  return {
    first: firstPoint ? formatDate(firstPoint.date, locale.value) : '',
    last: lastPoint ? formatDate(lastPoint.date, locale.value) : '',
  }
})

const activeDate = computed(() => {
  if (activeIndex.value === null) return ''
  const point = series.value[0]?.points[activeIndex.value]
  return point ? formatDate(point.date, locale.value) : ''
})

const activeRows = computed(() =>
  activeIndex.value === null
    ? []
    : series.value.map((item) => ({
        slot: item.slot,
        name: item.card.name,
        value: item.values[activeIndex.value ?? 0] ?? 0,
        price: item.points[activeIndex.value ?? 0]?.price ?? 0,
      })),
)

const activeLabel = computed(() =>
  activeRows.value.length === 0
    ? ''
    : `${activeDate.value}: ${activeRows.value.map((row) => `${row.name} ${formatChange(row.value, 1)} (${formatMoney(row.price)})`).join(', ')}`,
)

const tooltipStyle = computed(() => tooltipAnchor(activeIndex.value === null ? 50 : xPercent(activeIndex.value)))

function onPointerMove(event: PointerEvent): void {
  const target = event.currentTarget as HTMLElement
  const ratio = (event.clientX - target.getBoundingClientRect().left) / target.clientWidth
  activeIndex.value = Math.min(Math.max(Math.round(ratio * (pointCount.value - 1)), 0), pointCount.value - 1)
}

function moveActive(step: number): void {
  const lastIndex = pointCount.value - 1
  const current = activeIndex.value ?? lastIndex
  activeIndex.value = Math.min(Math.max(current + step, 0), lastIndex)
}

function onFocus(): void {
  if (activeIndex.value === null) activeIndex.value = pointCount.value - 1
}
</script>

<template>
  <section aria-labelledby="compare-chart-title" class="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="compare-chart-title" class="font-display text-lg font-bold text-ink-heading">{{ t('compare.chartTitle') }}</h2>
        <p class="text-sm text-ink-muted">{{ t('compare.chartHint') }}</p>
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

    <!-- Leyenda con la variación del período: identifica cada línea sin depender solo del color. -->
    <ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm" :aria-label="t('compare.legend')">
      <li v-for="item in series" :key="item.slot" class="flex items-center gap-2">
        <span class="h-0.5 w-4 rounded-full" :class="DOTS[item.slot]" aria-hidden="true" />
        <span class="text-ink">{{ item.card.name }}</span>
        <span class="font-bold tabular-nums" :class="item.change >= 0 ? 'text-positive' : 'text-negative'">
          {{ formatChange(item.change, 1) }}
        </span>
      </li>
    </ul>

    <div
      class="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      tabindex="0"
      role="group"
      :aria-label="t('compare.chartLabel')"
      @keydown.left.prevent="moveActive(-1)"
      @keydown.right.prevent="moveActive(1)"
      @keydown.home.prevent="activeIndex = 0"
      @keydown.end.prevent="activeIndex = pointCount - 1"
      @focus="onFocus"
      @blur="activeIndex = null"
    >
      <p class="sr-only" aria-live="polite">{{ activeLabel }}</p>

      <BaseChartFrame :y-ticks="yTicks" :x-ticks="xTicks" class="h-56 md:h-64">
      <div class="absolute inset-0 touch-pan-y" @pointermove="onPointerMove" @pointerleave="activeIndex = null">
        <svg class="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line
            x1="0"
            x2="100"
            :y1="baselineY"
            :y2="baselineY"
            class="stroke-ink-muted"
            vector-effect="non-scaling-stroke"
          />
          <path
            v-for="path in paths"
            :key="`${range}-${path.slot}`"
            :d="path.d"
            fill="none"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
            vector-effect="non-scaling-stroke"
            :class="STROKES[path.slot]"
          />
        </svg>

        <template v-if="activeIndex !== null">
          <span
            class="pointer-events-none absolute inset-y-0 w-px bg-ink-muted/40"
            :style="{ left: `${xPercent(activeIndex)}%` }"
            aria-hidden="true"
          />
          <span
            v-for="row in activeRows"
            :key="row.slot"
            class="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-canvas"
            :class="DOTS[row.slot]"
            :style="{ left: `${xPercent(activeIndex)}%`, top: `${yPercent(row.value)}%` }"
            aria-hidden="true"
          />
          <div
            class="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-lg border border-brand bg-canvas px-3 py-2 text-xs shadow-lg"
            :style="tooltipStyle"
            aria-hidden="true"
          >
            <p class="mb-1 text-ink-muted">{{ activeDate }}</p>
            <p v-for="row in activeRows" :key="row.slot" class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-full" :class="DOTS[row.slot]" />
              <span class="text-ink">{{ row.name }}</span>
              <span class="ml-auto font-bold tabular-nums" :class="row.value >= 0 ? 'text-positive' : 'text-negative'">
                {{ formatChange(row.value, 1) }}
              </span>
              <span class="tabular-nums text-ink-muted">({{ formatMoney(row.price) }})</span>
            </p>
          </div>
        </template>
      </div>
      </BaseChartFrame>
    </div>

    <!-- Vista de tabla para lectores de pantalla. El div la oculta: una <table> ignora el ancho de 1px de sr-only y desbordaba en móvil. -->
    <div class="sr-only">
      <table>
        <caption>{{ t('compare.chartTitle') }}</caption>
        <thead>
          <tr>
            <th scope="col">{{ t('compare.card') }}</th>
            <th scope="col">{{ axisDates.first }}</th>
            <th scope="col">{{ axisDates.last }}</th>
            <th scope="col">{{ t('compare.change') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in series" :key="item.slot">
            <th scope="row">{{ item.card.name }}</th>
            <td>{{ formatMoney(item.points[0]?.price ?? 0) }}</td>
            <td>{{ formatMoney(item.points[item.points.length - 1]?.price ?? 0) }}</td>
            <td>{{ formatChange(item.change, 1) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
