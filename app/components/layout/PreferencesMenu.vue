<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { Check, ChevronDown, Settings } from 'lucide-vue-next'
import { useI18n } from '@/composables/useI18n'
import { useLocaleSwitch } from '@/composables/useLocaleSwitch'
import { CURRENCIES } from '@/data/exchangeRates'
import { LOCALE_NAMES, LOCALES } from '@/i18n/locales'
import { usePreferencesStore } from '@/stores/usePreferencesStore'

// Tablet y móvil (< lg): moneda e idioma juntos en un panel. En tablet el botón dice "USD · ES"; en móvil es un ⚙.
const { t } = useI18n()
const { currency } = storeToRefs(usePreferencesStore())
const locale = useLocaleSwitch()

const id = useId()
const root = ref<HTMLElement | null>(null)
const open = ref(false)

function onOutside(event: PointerEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') open.value = false
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('keydown', onEscape)
  } else {
    document.removeEventListener('pointerdown', onOutside)
    document.removeEventListener('keydown', onEscape)
  }
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('keydown', onEscape)
})

function optionClass(active: boolean): string {
  return active
    ? 'border-brand bg-brand text-canvas'
    : 'border-line bg-canvas text-ink-heading hover:bg-subtle'
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="inline-flex h-9 items-center gap-1.5 w-9 shrink-0 justify-center rounded-full border border-line bg-surface text-xs font-semibold text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto md:justify-start md:px-3"
      :aria-label="t('topNav.preferences')"
      aria-haspopup="true"
      :aria-expanded="open"
      :aria-controls="id"
      @click="open = !open"
    >
      <Settings class="h-4 w-4 md:hidden" aria-hidden="true" />
      <span class="hidden tabular-nums md:inline">{{ currency }} · {{ locale.toUpperCase() }}</span>
      <ChevronDown class="hidden h-3.5 w-3.5 md:inline" aria-hidden="true" />
    </button>

    <div
      v-show="open"
      :id="id"
      class="absolute right-0 top-full z-50 mt-2 flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-4 rounded-2xl border border-line bg-canvas p-4 shadow-xl"
    >
      <p class="font-display text-lg font-bold text-ink-heading">{{ t('topNav.preferences') }}</p>
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-xs font-bold uppercase tracking-widest text-ink-muted">{{ t('topNav.currency') }}</legend>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="code in CURRENCIES"
            :key="code"
            type="button"
            :aria-pressed="currency === code"
            class="inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-bold transition-colors"
            :class="optionClass(currency === code)"
            @click="currency = code"
          >
            <Check v-if="currency === code" class="h-3 w-3" aria-hidden="true" />
            {{ code }}
          </button>
        </div>
      </fieldset>
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-xs font-bold uppercase tracking-widest text-ink-muted">{{ t('topNav.language') }}</legend>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="code in LOCALES"
            :key="code"
            type="button"
            :lang="code"
            :aria-pressed="locale === code"
            class="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-colors"
            :class="optionClass(locale === code)"
            @click="locale = code"
          >
            <span class="tabular-nums">{{ code.toUpperCase() }}</span>
            <span class="truncate font-normal">{{ LOCALE_NAMES[code] }}</span>
          </button>
        </div>
      </fieldset>
    </div>
  </div>
</template>
