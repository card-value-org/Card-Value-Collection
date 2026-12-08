<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { catalogCardLabel } from '@/composables/useCollectionInputs'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { cards } from '@/data/cards'
import { useRadarStore } from '@/stores/useRadarStore'
import { useToastStore } from '@/stores/useToastStore'

// Con `fixedCardId` (Detalle de Carta) se oculta el selector y la alerta es para esa carta.
const props = defineProps<{ fixedCardId?: string }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const radar = useRadarStore()
const toast = useToastStore()
const { currency, inputStep, toUsd } = useMoney()

const cardId = ref(props.fixedCardId ?? cards[0]?.id ?? '')
// Un input number vacío devuelve '' en v-model, por eso se acepta string o number.
const target = ref<string | number>('')
const showError = ref(false)

// El monto escrito está en la moneda anterior: al cambiarla se limpia para no guardar un valor equivocado.
watch(currency, () => (target.value = ''))

const options = computed(() => cards.map((card) => ({ value: card.id, label: catalogCardLabel(card) })))

const hasAlert = computed(() => radar.alerts.some((alert) => alert.cardId === cardId.value))

function submit(): void {
  const price = Number(target.value)
  if (String(target.value).trim() === '' || !Number.isFinite(price) || price <= 0) {
    showError.value = true
    return
  }
  const updating = hasAlert.value
  radar.saveAlert(cardId.value, toUsd(price))
  target.value = ''
  toast.success(updating ? t('toast.alertUpdated') : t('toast.alertSaved'))
  emit('saved')
}
</script>

<template>
  <form class="flex flex-col gap-3 rounded-sm border border-line bg-canvas p-4" novalidate @submit.prevent="submit">
    <p class="text-sm font-bold text-ink-heading">{{ t('radar.newAlert') }}</p>
    <div class="flex flex-col gap-3" :class="!fixedCardId && 'md:flex-row md:items-end'">
      <label v-if="!fixedCardId" class="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-semibold text-ink-muted">
        {{ t('radar.cardField') }}
        <select
          v-model="cardId"
          class="w-full truncate rounded-sm border border-line bg-canvas px-3 py-2 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
        >
          <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
      <label
        class="flex flex-col gap-1.5 text-xs font-semibold text-ink-muted"
        :class="fixedCardId ? 'min-w-0 flex-1' : 'md:w-36'"
      >
        {{ t('radar.targetField') }} ({{ currency }})
        <input
          v-model="target"
          type="number"
          min="1"
          :step="inputStep"
          inputmode="decimal"
          :aria-invalid="showError"
          :aria-describedby="showError ? 'radar-target-error' : undefined"
          class="w-full rounded-sm border border-line bg-canvas px-3 py-2 text-sm font-normal tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          @input="showError = false"
        />
      </label>
      <button
        type="submit"
        class="inline-flex items-center justify-center rounded-sm border border-transparent bg-brand px-4 py-2 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {{ hasAlert ? t('radar.updateAlert') : t('radar.addAlert') }}
      </button>
    </div>
    <p v-if="showError" id="radar-target-error" role="alert" class="text-xs font-bold text-negative">
      {{ t('radar.invalidTarget') }}
    </p>
  </form>
</template>
