<script setup lang="ts">
import { NuxtLinkLocale } from '#components'
import { ArrowRight } from 'lucide-vue-next'
import HomeSearchBar from '@/components/home/HomeSearchBar.vue'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
</script>

<template>
  <section aria-labelledby="home-title" class="max-w-3xl">
    <p
      class="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text dark:text-brand"
    >
      <span class="h-0.5 w-7 bg-current" aria-hidden="true" />
      {{ t('home.eyebrow') }}
    </p>

    <h1
      id="home-title"
      class="mt-4 max-w-2xl short:mt-2 font-display text-4xl font-bold leading-tight text-ink-heading md:text-5xl lg:text-[clamp(2rem,6dvh,3.25rem)] lg:leading-[1.1]"
    >
      {{ t('home.title') }}
    </h1>

    <p class="mt-4 max-w-xl text-base text-ink-muted short:mt-2 short:text-sm tiny:hidden">{{ t('home.lead') }}</p>

    <HomeSearchBar class="mt-5 max-w-2xl short:mt-3" />

    <NuxtLinkLocale
      :to="{ name: 'market' }"
      class="mt-4 inline-flex items-center gap-1 text-sm font-bold short:mt-2 text-brand underline-offset-4 hover:underline"
    >
      {{ t('home.exploreMarket') }}
      <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
    </NuxtLinkLocale>
  </section>
</template>
