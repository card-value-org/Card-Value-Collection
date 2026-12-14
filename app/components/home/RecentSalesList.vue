<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { ref, useId } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import BasePrice from '@/components/base/BasePrice.vue'
import { cardTitle, formatChange, formatGrade } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import type { TradingCard } from '@/types'

// En tablet y móvil la lista es un acordeón (Ocultar / Mostrar); en desktop siempre está abierta.
defineProps<{ cards: TradingCard[] }>()

const { t } = useI18n()
const id = useId()
const expanded = ref(true)
</script>

<template>
  <section
    aria-labelledby="recent-sales-title"
    class="rounded-2xl border border-line bg-subtle p-4 lg:border-0 lg:bg-transparent lg:p-0"
  >
    <header class="flex items-center justify-between gap-4">
      <h2
        id="recent-sales-title"
        class="text-sm font-bold text-ink-heading lg:text-xs lg:uppercase lg:tracking-[0.2em] lg:text-ink-muted"
      >
        {{ t('home.recentSales') }} <span class="tabular-nums lg:hidden">({{ cards.length }})</span>
      </h2>
      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-canvas hover:text-ink-heading lg:hidden"
        :aria-expanded="expanded"
        :aria-controls="id"
        @click="expanded = !expanded"
      >
        {{ expanded ? t('home.hide') : t('home.show') }}
        <ChevronDown class="h-3.5 w-3.5 transition-transform" :class="expanded && 'rotate-180'" aria-hidden="true" />
      </button>
    </header>

    <ul :id="id" class="mt-3 flex-col gap-2 lg:!flex short:mt-2 short:gap-1.5" :class="expanded ? 'flex' : 'hidden'">
      <li v-for="card in cards" :key="card.id">
        <NuxtLinkLocale
          :to="{ name: 'card-detail', params: { id: card.id } }"
          class="flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-2.5 short:py-1.5 transition-colors hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:bg-subtle"
        >
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-sm font-semibold text-ink-heading">{{ cardTitle(card) }}</span>
            <span class="truncate text-xs text-ink-muted">{{ card.set }} · {{ formatGrade(card.grade) }}</span>
          </span>
          <span class="hidden shrink-0 text-xs text-ink-muted md:inline">{{ card.source }}</span>
          <span
            class="w-14 shrink-0 text-right text-sm font-semibold tabular-nums"
            :class="card.monthlyChange >= 0 ? 'text-positive' : 'text-negative'"
          >
            {{ formatChange(card.monthlyChange, 1) }}
          </span>
          <BasePrice :value="card.lastSold" class="min-w-[5.5rem] shrink-0 justify-end font-bold text-ink-heading" />
        </NuxtLinkLocale>
      </li>
    </ul>
  </section>
</template>
