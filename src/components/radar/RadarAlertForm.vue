<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { catalogCardLabel } from '@/composables/useCollectionInputs'
import { useI18n } from '@/composables/useI18n'
import { useMoney } from '@/composables/useMoney'
import { cards } from '@/data/cards'
import { useAuthStore } from '@/stores/useAuthStore'
import { useRadarStore } from '@/stores/useRadarStore'
import { useToastStore } from '@/stores/useToastStore'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import BaseMoneyInput from '@/components/base/BaseMoneyInput.vue'

// Con `fixedCardId` (Detalle de Carta) se oculta el selector y la alerta es para esa carta.
const props = defineProps<{ fixedCardId?: string }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const radar = useRadarStore()
const auth = useAuthStore()
const toast = useToastStore()
const { currency, toUsd } = useMoney()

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
  const id = cardId.value
  const usd = toUsd(price)
  auth.requireAuth(() => {
    const updating = radar.alerts.some((alert) => alert.cardId === id)
    radar.saveAlert(id, usd)
    target.value = ''
    toast.success(updating ? t('toast.alertUpdated') : t('toast.alertSaved'))
    emit('saved')
  })
}
</script>

<template>
  <form class="flex flex-col gap-3 rounded-lg border border-line bg-canvas p-4" novalidate @submit.prevent="submit">
    <p class="text-sm font-bold text-ink-heading">{{ t('radar.newAlert') }}</p>
    <div class="flex flex-col gap-3" :class="!fixedCardId && 'md:flex-row md:items-end'">
      <div v-if="!fixedCardId" class="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-semibold text-ink-muted">
        <span aria-hidden="true">{{ t('radar.cardField') }}</span>
        <BaseDropdown v-model="cardId" variant="field" :label="t('radar.cardField')" :options="options" />
      </div>
      <label
        class="flex flex-col gap-1.5 text-xs font-semibold text-ink-muted"
        :class="fixedCardId ? 'min-w-0 flex-1' : 'md:w-36'"
      >
        {{ t('radar.targetField') }}
        <BaseMoneyInput
          v-model="target"
          min="1"
          :aria-invalid="showError"
          :aria-describedby="showError ? 'radar-target-error' : undefined"
          class="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-normal tabular-nums text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          @input="showError = false"
        />
      </label>
      <button
        type="submit"
        class="inline-flex items-center justify-center rounded-lg border border-transparent bg-brand px-4 py-2 text-sm font-bold text-canvas transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {{ hasAlert ? t('radar.updateAlert') : t('radar.addAlert') }}
      </button>
    </div>
    <p v-if="showError" id="radar-target-error" role="alert" class="text-xs font-bold text-negative">
      {{ t('radar.invalidTarget') }}
    </p>
  </form>
</template>
