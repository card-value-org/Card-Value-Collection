<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { liveAuction, marketPulse } from '@/data/marketPulse'

// Cinta "Pulso 24h": la lista se repite dos veces y se desplaza un 50% para que el loop no tenga cortes.
// Se pausa al pasar el mouse o con foco; con "reducir movimiento" queda fija y se puede deslizar.
const { t } = useI18n()
const { formatMoney } = useMoney()

const formatChange = (value: number) => `${value > 0 ? '▲' : '▼'}${Math.abs(value).toFixed(1)}%`
const copies = [0, 1] as const
</script>

<template>
  <section class="flex items-center bg-ticker text-xs text-ticker-ink" :aria-label="t('ticker.label')">
    <p class="z-10 flex shrink-0 items-center gap-2 bg-ticker py-2 pl-4 pr-3 md:pl-8 lg:pl-14">
      <span class="relative flex h-2 w-2" aria-hidden="true">
        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-ticker-live opacity-75 motion-reduce:hidden" />
        <span class="relative inline-flex h-2 w-2 rounded-full bg-ticker-live" />
      </span>
      <span class="font-bold uppercase tracking-widest text-ticker-live">{{ t('ticker.live') }}</span>
      <span class="hidden font-semibold uppercase tracking-widest text-ticker-ink/70 sm:inline">{{ t('ticker.title') }}</span>
    </p>

    <div class="group min-w-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto motion-reduce:[scrollbar-width:none]">
      <div class="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none">
        <ul
          v-for="copy in copies"
          :key="copy"
          class="flex shrink-0 items-center gap-8 whitespace-nowrap py-2 pr-8 tabular-nums"
          :aria-hidden="copy === 1 || undefined"
          :class="copy === 1 && 'motion-reduce:hidden'"
        >
          <li v-for="item in marketPulse" :key="item.id" class="uppercase">
            {{ item.label }}
            <span class="ml-1.5">{{ formatMoney(item.price) }}</span>
            <span class="ml-1.5" :class="item.change >= 0 ? 'text-ticker-up' : 'text-ticker-live'">
              {{ formatChange(item.change) }}
            </span>
          </li>
          <li class="font-bold uppercase tracking-wider text-ticker-accent">
            {{ liveAuction.house }} {{ t('ticker.live') }}: {{ liveAuction.endsIn }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
