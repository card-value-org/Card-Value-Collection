<script setup lang="ts">
import { setResponseStatus, useRequestEvent } from '#app'
import { NuxtLinkLocale } from '#components'
import { computed, ref, watch } from 'vue'
import { ArrowLeft, Plus, Radar } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import BasePanelCarousel from '@/components/base/BasePanelCarousel.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import CardBoxChecklist from '@/components/cards/CardBoxChecklist.vue'
import CardGradeReport from '@/components/cards/CardGradeReport.vue'
import CardImageViewer from '@/components/cards/CardImageViewer.vue'
import CardRecentSales from '@/components/cards/CardRecentSales.vue'
import PriceHistoryChart from '@/components/cards/PriceHistoryChart.vue'
import CollectionItemModal from '@/components/collection/CollectionItemModal.vue'
import RadarAlertForm from '@/components/radar/RadarAlertForm.vue'
import { cardTitle, formatChange, formatGrade, formatPopulation } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { usePageSeo } from '@/composables/usePageSeo'
import { cards } from '@/data/cards'
import { useAuthStore } from '@/stores/useAuthStore'
import type { CarouselPanel } from '@/types'

definePageMeta({ name: 'card-detail', props: true, titleKey: 'nav.cardDetail' })

const props = defineProps<{ id: string }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const card = computed(() => cards.find((item) => item.id === props.id))

usePageSeo({
  title: () => (card.value ? `${cardTitle(card.value)} · ${card.value.set} · ${formatGrade(card.value.grade)}` : t('nav.cardDetail')),
  description: () => (card.value ? `${cardTitle(card.value)} (${card.value.set}). ${t('seo.cardDescription')}` : t('seo.cardDescription')),
  noindex: !card.value,
})
// Carta inexistente: se sigue mostrando el aviso de siempre, pero el servidor responde 404 para los buscadores.
const requestEvent = useRequestEvent()
if (requestEvent && !card.value) setResponseStatus(requestEvent, 404)

const kpis = computed(() => {
  if (!card.value) return []
  const { lastSold, monthlyChange, population, grade, liquidity } = card.value
  return [
    { label: t('cardDetail.lastSold'), value: formatMoney(lastSold), tone: 'text-ink-heading' },
    {
      label: t('cardDetail.change1m'),
      value: formatChange(monthlyChange, 1),
      tone: monthlyChange >= 0 ? 'text-positive' : 'text-negative',
    },
    {
      label: `${t('cardDetail.pop')} ${formatGrade(grade)}`,
      value: population === null ? formatPopulation(population) : `${formatPopulation(population)} ${t('cardDetail.copies')}`,
      tone: 'text-ink-heading',
    },
    {
      label: t('cardDetail.liquidity'),
      value: `${liquidity.salesPerMonth} ${t('cardDetail.sales')}`,
      tone: 'text-ink-heading',
    },
  ]
})

// Solo entran al carrusel los paneles con datos para esta carta.
const panels = computed<CarouselPanel[]>(() => {
  if (!card.value) return []
  return [
    { id: 'chart', title: t('cardDetail.chartTitle') },
    { id: 'sales', title: t('cardDetail.recentSales') },
    ...(card.value.gradeReport?.length ? [{ id: 'grades', title: t('cardDetail.gradeReport') }] : []),
    ...(card.value.checklistSetId ? [{ id: 'checklist', title: t('cardDetail.boxChecklist') }] : []),
  ]
})

const itemModal = ref<InstanceType<typeof CollectionItemModal> | null>(null)
const showRadarForm = ref(false)

// Al navegar a otra carta (misma vista, otro id) se cierra el mini-formulario del Radar.
watch(() => props.id, () => (showRadarForm.value = false))

const auth = useAuthStore()

function addToCollection(): void {
  const id = card.value?.id
  if (id) auth.requireAuth(() => itemModal.value?.openNew(id))
}
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-6 md:px-8 lg:pt-8">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <NuxtLinkLocale
        :to="{ name: 'market' }"
        class="inline-flex w-fit items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-bold text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
        {{ t('cardDetail.backToMarket') }}
      </NuxtLinkLocale>

      <div v-if="card" class="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <aside class="flex flex-col gap-4 self-start rounded-2xl border border-line bg-subtle p-6">
          <CardImageViewer :key="card.id" :card="card" />
          <div class="flex flex-col gap-2">
            <BaseButton variant="primary" size="sm" block @click="addToCollection">
              <Plus class="mr-2 h-4 w-4" aria-hidden="true" />
              {{ t('cardDetail.addToCollection') }}
            </BaseButton>
            <BaseButton
              variant="crimson"
              size="sm"
              block
              :aria-expanded="showRadarForm"
              aria-controls="detail-radar-form"
              @click="showRadarForm = !showRadarForm"
            >
              <Radar class="mr-2 h-4 w-4" aria-hidden="true" />
              {{ t('cardDetail.followRadar') }}
            </BaseButton>
          </div>
          <RadarAlertForm
            v-if="showRadarForm"
            id="detail-radar-form"
            :key="card.id"
            :fixed-card-id="card.id"
            @saved="showRadarForm = false"
          />
        </aside>

        <article class="flex min-w-0 flex-col gap-6">
          <header>
            <p class="text-sm font-semibold text-brand-crimson-text">{{ [card.set, card.variant].filter(Boolean).join(' · ') }}</p>
            <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">
              {{ card.name }} <span v-if="card.number" class="font-normal text-ink-muted">#{{ card.number }}</span>
            </h1>
          </header>

          <dl class="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div v-for="kpi in kpis" :key="kpi.label" class="rounded-lg border border-line bg-surface p-4">
              <dt class="text-xs text-ink-muted">{{ kpi.label }}</dt>
              <dd class="mt-1 text-xl font-bold tabular-nums" :class="kpi.tone">{{ kpi.value }}</dd>
            </div>
          </dl>

          <BasePanelCarousel :panels="panels" :label="t('cardDetail.panels')">
            <template #chart><PriceHistoryChart :key="card.id" :card="card" /></template>
            <template #sales><CardRecentSales :card="card" /></template>
            <template #grades>
              <CardGradeReport v-if="card.gradeReport?.length" :entries="card.gradeReport" :current-grade="card.grade" />
            </template>
            <template #checklist>
              <CardBoxChecklist v-if="card.checklistSetId" :set-id="card.checklistSetId" />
            </template>
          </BasePanelCarousel>
        </article>
      </div>

      <BaseEmptyState v-else :message="t('cardDetail.notFound')">
        <template #cta>
          <NuxtLinkLocale
            :to="{ name: 'market' }"
            class="rounded-lg border border-brand px-3 py-1.5 text-sm font-bold text-brand transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {{ t('cardDetail.backToMarket') }}
          </NuxtLinkLocale>
        </template>
      </BaseEmptyState>
    </div>
    <CollectionItemModal ref="itemModal" />
  </main>
</template>
