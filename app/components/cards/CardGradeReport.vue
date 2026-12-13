<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import { formatChange, formatGrade, formatPopulation } from '@/composables/useFormatters'
import { GRADE_TONES, isSameGrade } from '@/composables/useGrades'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import type { CardGrade, GradeReportEntry } from '@/types'

const props = defineProps<{ entries: GradeReportEntry[]; currentGrade: CardGrade }>()
const { t } = useI18n()
const { formatMoney } = useMoney()

const rows = computed(() => {
  const maxPrice = Math.max(...props.entries.map((entry) => entry.price))
  const rawPrice = props.entries.find((entry) => entry.grade.grader === 'Raw')?.price
  return props.entries.map((entry) => ({
    ...entry,
    label: formatGrade(entry.grade),
    isCurrent: isSameGrade(entry.grade, props.currentGrade),
    barWidth: `${(entry.price / maxPrice) * 100}%`,
    vsRaw:
      rawPrice === undefined || entry.grade.grader === 'Raw'
        ? null
        : ((entry.price - rawPrice) / rawPrice) * 100,
  }))
})
</script>

<template>
  <section class="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
    <header>
      <h2 class="font-display text-lg font-bold text-ink-heading">{{ t('cardDetail.gradeReport') }}</h2>
      <p class="mt-1 text-xs text-ink-muted">{{ t('cardDetail.gradeReportNote') }}</p>
    </header>

    <ul class="flex flex-col md:hidden">
      <li
        v-for="row in rows"
        :key="row.label"
        class="flex flex-col gap-2 border-b border-line px-2 py-3 last:border-b-0"
        :class="{ 'bg-brand/5': row.isCurrent }"
        :aria-current="row.isCurrent ? 'true' : undefined"
      >
        <div class="flex items-center justify-between gap-3">
          <span class="flex flex-wrap items-center gap-2">
            <BaseBadge :tone="GRADE_TONES[row.grade.grader]">{{ row.label }}</BaseBadge>
            <span v-if="row.isCurrent" class="text-xs font-bold text-brand-crimson-text">{{ t('cardDetail.thisCard') }}</span>
          </span>
          <span class="font-bold tabular-nums text-ink-heading">{{ formatMoney(row.price) }}</span>
        </div>
        <span class="block h-2.5 rounded-lg bg-subtle" aria-hidden="true">
          <span class="block h-full rounded-lg" :class="row.isCurrent ? 'bg-brand-crimson' : 'bg-brand'" :style="{ width: row.barWidth }" />
        </span>
        <p class="flex justify-between gap-3 text-xs tabular-nums text-ink-muted">
          <span>{{ t('cardDetail.pop') }} {{ formatPopulation(row.population) }}</span>
          <span v-if="row.vsRaw !== null" class="font-bold" :class="row.vsRaw >= 0 ? 'text-positive' : 'text-negative'">
            {{ formatChange(row.vsRaw, 0) }} {{ t('cardDetail.vsRaw') }}
          </span>
          <span v-else>{{ t('cardDetail.base') }}</span>
        </p>
      </li>
    </ul>
    <div class="hidden md:block">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b-2 border-brand text-left text-xs font-bold uppercase tracking-wider text-ink-heading">
            <th scope="col" class="py-2 pr-4">{{ t('cardDetail.grade') }}</th>
            <th scope="col" class="py-2 pr-4 text-right">{{ t('cardDetail.pop') }}</th>
            <th scope="col" class="py-2 pr-4 text-right">{{ t('cardDetail.value') }}</th>
            <th scope="col" class="w-2/5 py-2 pr-4"><span class="sr-only">{{ t('cardDetail.value') }}</span></th>
            <th scope="col" class="py-2 text-right">{{ t('cardDetail.vsRaw') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.label"
            class="border-b border-line last:border-b-0"
            :class="{ 'bg-brand/5': row.isCurrent }"
            :aria-current="row.isCurrent ? 'true' : undefined"
          >
            <th scope="row" class="py-2.5 pl-2 pr-4 text-left font-normal">
              <span class="flex flex-wrap items-center gap-2">
                <BaseBadge :tone="GRADE_TONES[row.grade.grader]">{{ row.label }}</BaseBadge>
                <span v-if="row.isCurrent" class="text-xs font-bold text-brand-crimson-text">{{ t('cardDetail.thisCard') }}</span>
              </span>
            </th>
            <td class="py-2.5 pr-4 text-right tabular-nums text-ink">{{ formatPopulation(row.population) }}</td>
            <td class="py-2.5 pr-4 text-right font-bold tabular-nums text-ink-heading">{{ formatMoney(row.price) }}</td>
            <td class="py-2.5 pr-4" aria-hidden="true">
              <span class="block h-2.5 rounded-lg bg-subtle">
                <span
                  class="block h-full rounded-lg"
                  :class="row.isCurrent ? 'bg-brand-crimson' : 'bg-brand'"
                  :style="{ width: row.barWidth }"
                />
              </span>
            </td>
            <td class="py-2.5 pr-2 text-right font-bold tabular-nums">
              <span v-if="row.vsRaw !== null" :class="row.vsRaw >= 0 ? 'text-positive' : 'text-negative'">
                {{ formatChange(row.vsRaw, 0) }}
              </span>
              <span v-else class="text-ink-muted">{{ t('cardDetail.base') }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
