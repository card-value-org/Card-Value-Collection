<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import BaseCrownIcon from '@/components/base/BaseCrownIcon.vue'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
</script>

<template>
  <NuxtLinkLocale
    to="/"
    class="inline-flex shrink-0 items-center gap-2.5 text-brand hover:no-underline"
    :aria-label="`KINGS CARDSAPP, ${t('nav.home')}`"
  >
    <span class="block h-6 w-7 shrink-0">
      <BaseCrownIcon />
    </span>
    <span class="whitespace-nowrap text-xs font-bold uppercase tracking-[0.12em] sm:text-sm sm:tracking-[0.2em] text-ink-heading">
      KINGS CARDSAPP
    </span>
  </NuxtLinkLocale>
</template>
