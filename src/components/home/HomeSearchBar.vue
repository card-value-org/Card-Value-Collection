<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import { useI18n } from '@/composables/useI18n'
import { useSearchStore } from '@/stores/useSearchStore'

// Buscador de portada: abre el Buscador Universal con el texto escrito. La búsqueda por foto llega en otro ticket.
const searchStore = useSearchStore()
const { t } = useI18n()

const query = ref('')
const showPhotoNotice = ref(false)

function search() {
  searchStore.open(query.value.trim())
  query.value = ''
}
</script>

<template>
  <div>
    <form
      role="search"
      class="flex flex-col gap-2 rounded-sm border-2 border-brand bg-surface p-2 focus-within:ring-2 focus-within:ring-brand/30 sm:flex-row sm:items-center"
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

      <div class="flex gap-2">
        <BaseButton
          variant="crimson"
          size="sm"
          class="flex-1 uppercase tracking-wider sm:flex-none"
          @click="showPhotoNotice = true"
        >
          {{ t('home.uploadPhoto') }}
        </BaseButton>
        <BaseButton type="submit" size="sm" class="flex-1 gap-1.5 uppercase tracking-wider sm:flex-none">
          {{ t('actions.search') }}
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </BaseButton>
      </div>
    </form>

    <p role="status" class="mt-2 min-h-5 text-sm text-ink-muted">
      {{ showPhotoNotice ? t('home.photoComingSoon') : '' }}
    </p>
  </div>
</template>
