<script setup lang="ts" generic="T extends string">
import { ChevronDown } from 'lucide-vue-next'
import type { SelectOption } from '@/types'

// <select> nativo con estilo de chip ("Etiqueta: valor ▾"): accesible por teclado y lector de pantalla.
defineProps<{ label: string; options: SelectOption<T>[]; active?: boolean }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <label
    class="relative inline-flex items-center gap-1 rounded-sm border px-3 py-2 text-xs font-bold tracking-wide transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand"
    :class="active ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle'"
  >
    <span>{{ label }}:</span>
    <select
      v-model="model"
      class="cursor-pointer appearance-none bg-transparent pr-4 font-bold focus:outline-none"
    >
      <option v-for="option in options" :key="option.value" :value="option.value" class="bg-canvas text-ink">
        {{ option.label }}
      </option>
    </select>
    <ChevronDown class="pointer-events-none absolute right-2 h-3 w-3" aria-hidden="true" />
  </label>
</template>
