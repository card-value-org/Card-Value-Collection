<script setup lang="ts">
import { computed } from 'vue'
import type { BrandLogoVariant } from '@/types'

// tone 'auto': versión Light o Dark según el tema. 'dark': siempre la versión para fondo oscuro (recuadros, carta destacada).
const props = withDefaults(
  defineProps<{ variant: BrandLogoVariant; tone?: 'auto' | 'dark'; decorative?: boolean }>(),
  { tone: 'auto', decorative: false },
)

const alt = computed(() => (props.decorative ? '' : 'KINGS CARDSAPP'))
const darkSrc = computed(() => `/brand/${props.variant}-dark.svg`)
const lightSrc = computed(() => `/brand/${props.variant}-light.svg`)
</script>

<template>
  <img v-if="tone === 'dark'" :src="darkSrc" :alt="alt" class="block h-full w-full object-contain" />
  <span v-else class="block h-full w-full">
    <img :src="lightSrc" :alt="alt" class="block h-full w-full object-contain dark:hidden" />
    <img :src="darkSrc" :alt="alt" class="hidden h-full w-full object-contain dark:block" />
  </span>
</template>
