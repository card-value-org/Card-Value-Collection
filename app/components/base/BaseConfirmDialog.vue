<script setup lang="ts">
import { ref, useId } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { useI18n } from '@/composables/useI18n'

// Confirmación genérica con <dialog> nativo. Se cierra antes de emitir para que el toast quede visible.
withDefaults(
  defineProps<{
    title: string
    confirmLabel: string
    danger?: boolean
  }>(),
  { danger: false },
)
const emit = defineEmits<{ confirm: [] }>()

const { t } = useI18n()
const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()

function open(): void {
  dialog.value?.showModal()
}

function close(): void {
  dialog.value?.close()
}

function confirm(): void {
  close()
  emit('confirm')
}

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border-2 bg-canvas p-0 text-ink backdrop:bg-ink-heading/60"
    :class="danger ? 'border-negative' : 'border-brand'"
  >
    <div class="flex max-h-[90dvh] flex-col gap-4 overflow-y-auto p-6">
      <h2 :id="titleId" class="font-display text-xl font-bold text-ink-heading">{{ title }}</h2>
      <div class="flex flex-col gap-3 text-sm text-ink">
        <slot />
      </div>
      <footer class="flex justify-end gap-2">
        <BaseButton variant="secondary" size="sm" @click="close">{{ t('actions.cancel') }}</BaseButton>
        <BaseButton :variant="danger ? 'crimson' : 'primary'" size="sm" @click="confirm">{{ confirmLabel }}</BaseButton>
      </footer>
    </div>
  </dialog>
</template>
