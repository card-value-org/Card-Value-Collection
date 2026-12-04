<script setup lang="ts">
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
      class="mt-6 max-w-xl font-display text-4xl font-bold leading-tight text-ink-heading md:text-6xl md:leading-[1.15]"
    >
      {{ t('home.title') }}
    </h1>

    <p class="mt-6 max-w-xl text-base text-ink-muted md:text-lg">{{ t('home.lead') }}</p>

    <HomeSearchBar class="mt-5" />

    <RouterLink
      :to="{ name: 'market' }"
      class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.15em] text-brand hover:underline"
    >
      {{ t('home.exploreMarket') }}
      <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
    </RouterLink>
  </section>
</template>
