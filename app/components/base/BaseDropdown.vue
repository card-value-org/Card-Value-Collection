<script setup lang="ts" generic="T extends string">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { Check, ChevronDown } from 'lucide-vue-next'
import type { SelectOption } from '@/types'

// Dropdown propio (patrón listbox): menú 100% opaco en z-50, ✓ en la opción activa y una sola flecha.
// `chip`: muestra solo el valor (el label queda para lectores de pantalla). `field`: ancho completo con label visible.
const props = withDefaults(
  defineProps<{
    label: string
    options: SelectOption<T>[]
    variant?: 'chip' | 'field'
    active?: boolean
    invalid?: boolean
    /** Alinea el menú al borde derecho (útil en controles pegados al margen derecho). */
    alignEnd?: boolean
  }>(),
  { variant: 'chip', active: false, invalid: false, alignEnd: false },
)
const model = defineModel<T>({ required: true })

const id = useId()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const list = ref<HTMLUListElement | null>(null)
const open = ref(false)
const highlighted = ref(0)

const selected = computed(() => props.options.find((option) => option.value === model.value))
const selectedIndex = computed(() => Math.max(0, props.options.findIndex((option) => option.value === model.value)))

function onOutside(event: PointerEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) close(false)
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', onOutside)
  else document.removeEventListener('pointerdown', onOutside)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside))

async function show(): Promise<void> {
  highlighted.value = selectedIndex.value
  open.value = true
  await nextTick()
  list.value?.focus()
  scrollToHighlighted()
}

function close(returnFocus = true): void {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}

function choose(index: number): void {
  const option = props.options[index]
  if (option) model.value = option.value
  close()
}

function scrollToHighlighted(): void {
  list.value?.querySelector<HTMLElement>(`[data-index="${highlighted.value}"]`)?.scrollIntoView({ block: 'nearest' })
}

function move(delta: number): void {
  const last = props.options.length - 1
  highlighted.value = Math.min(last, Math.max(0, highlighted.value + delta))
  scrollToHighlighted()
}

function onTriggerKey(event: KeyboardEvent): void {
  if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
    event.preventDefault()
    void show()
  }
}

function onListKey(event: KeyboardEvent): void {
  const actions: Record<string, () => void> = {
    ArrowDown: () => move(1),
    ArrowUp: () => move(-1),
    Home: () => move(-props.options.length),
    End: () => move(props.options.length),
    Enter: () => choose(highlighted.value),
    ' ': () => choose(highlighted.value),
    Escape: () => close(),
    Tab: () => close(false),
  }
  const action = actions[event.key]
  if (!action) return
  if (event.key !== 'Tab') event.preventDefault()
  action()
}

const triggerClass = computed(() => {
  const base =
    'inline-flex w-full min-w-0 items-center justify-between gap-2 border text-left font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
  if (props.variant === 'field') {
    return [base, 'rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink', props.invalid ? 'border-negative' : 'border-line hover:border-brand']
  }
  return [
    base,
    'rounded-lg px-3 py-2 text-xs tracking-wide',
    props.active ? 'border-brand bg-brand text-canvas' : 'border-line bg-canvas text-ink-heading hover:bg-subtle',
  ]
})
</script>

<template>
  <div ref="root" class="relative" :class="variant === 'field' ? 'w-full' : 'inline-block max-w-full'">
    <span :id="`${id}-label`" class="sr-only">{{ label }}</span>
    <button
      ref="trigger"
      type="button"
      :class="triggerClass"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      :aria-labelledby="`${id}-label ${id}-value`"
      :aria-invalid="invalid || undefined"
      @click="open ? close() : show()"
      @keydown="onTriggerKey"
    >
      <span :id="`${id}-value`" class="min-w-0 truncate">{{ selected?.label ?? '' }}</span>
      <ChevronDown class="h-3.5 w-3.5 shrink-0 transition-transform" :class="open && 'rotate-180'" aria-hidden="true" />
    </button>

    <ul
      v-show="open"
      :id="`${id}-list`"
      ref="list"
      role="listbox"
      tabindex="-1"
      :aria-labelledby="`${id}-label`"
      :aria-activedescendant="open ? `${id}-option-${highlighted}` : undefined"
      class="absolute top-full z-50 mt-2 max-h-72 min-w-full overflow-y-auto rounded-xl border border-line bg-canvas p-1.5 text-sm text-ink shadow-xl focus:outline-none sm:w-max sm:max-w-[min(28rem,calc(100vw-2rem))]"
      :class="alignEnd ? 'right-0' : 'left-0'"
      @keydown="onListKey"
    >
      <li
        v-for="(option, index) in options"
        :id="`${id}-option-${index}`"
        :key="option.value"
        role="option"
        :data-index="index"
        :aria-selected="option.value === model"
        class="flex items-center justify-between gap-4 rounded-lg px-3 py-2"
        :class="[
          index === highlighted ? 'bg-subtle' : '',
          option.value === model ? 'font-bold text-ink-heading' : 'text-ink',
        ]"
        @pointerenter="highlighted = index"
        @click="choose(index)"
      >
        <span class="min-w-0">
          <span class="block truncate">{{ option.label }}</span>
          <span v-if="option.hint" class="block text-xs font-normal text-ink-muted">{{ option.hint }}</span>
        </span>
        <Check v-if="option.value === model" class="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
      </li>
    </ul>
  </div>
</template>
