<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import { useI18n } from '@/composables/useI18n'
import { useSearchStore } from '@/stores/useSearchStore'

// Buscador de portada: abre el Buscador Universal con el texto escrito o directo en la pestaña de foto.
const searchStore = useSearchStore()
const { t } = useI18n()

const query = ref('')

function search() {
  searchStore.open(query.value.trim())
  query.value = ''
}
</script>

<template>
  <!-- pb-7 conserva el espacio que antes ocupaba el aviso de "próximamente". -->
  <div class="pb-7">
    <form
      role="search"
      class="flex flex-col gap-2 rounded-lg border-2 border-brand bg-surface p-2 focus-within:ring-2 focus-within:ring-brand/30 sm:flex-row sm:items-center"
      @submit.prevent="search"
    >
      <label class="min-w-0 flex-1">
        <span class="sr-only">{{ t('home.searchLabel') }}</span>
        <input
          v-model="query"
          type="search"
          :placeholder="t('home.searchPlaceholder')"
          class="w-full bg-transparent px-3 py-2 text-base text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </label>

      <div class="flex flex-wrap gap-2">
        <BaseButton
          variant="crimson"
          size="sm"
          class="flex-auto whitespace-nowrap uppercase tracking-wider sm:flex-none"
          @click="searchStore.open('', 'photo')"
        >
          {{ t('home.uploadPhoto') }}
        </BaseButton>
        <BaseButton type="submit" size="sm" class="flex-auto gap-1.5 whitespace-nowrap uppercase tracking-wider sm:flex-none">
          {{ t('actions.search') }}
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </BaseButton>
      </div>
    </form>
  </div>
</template>
