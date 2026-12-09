<script setup lang="ts">
import { useMoney } from '@/composables/useMoney'

// Campo numérico de dinero: muestra la moneda elegida dentro del campo (a la derecha) en lugar de "(ARS)" en el label.
// La moneda queda dentro del <label>, así el lector de pantalla la lee como parte del nombre del campo.
// Los atributos (class, aria-*, id, min) van al <input>; el monto se escribe en la moneda elegida.
defineOptions({ inheritAttrs: false })
const model = defineModel<string | number>({ required: true })

const { currency, inputStep } = useMoney()
</script>

<template>
  <span class="relative block">
    <input
      v-model="model"
      type="number"
      min="0"
      :step="inputStep"
      inputmode="decimal"
      v-bind="$attrs"
      class="pr-14 tabular-nums"
    />
    <span
      class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-bold text-ink-muted"
    >
      {{ currency }}
    </span>
  </span>
</template>
