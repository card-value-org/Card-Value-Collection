<script setup lang="ts">
import PhotoDropzone from '@/components/search/PhotoDropzone.vue'
import SearchResultItem from '@/components/search/SearchResultItem.vue'
import { useI18n } from '@/composables/useI18n'
import { usePhotoSearch } from '@/composables/usePhotoSearch'

const emit = defineEmits<{ select: [] }>()

const { t } = useI18n()
const { photos, invalid, isScanning, matches, setPhoto } = usePhotoSearch()
</script>

<template>
  <!-- Móvil: frente y dorso lado a lado y más bajos, para no tener que desplazarse; desde md, columna a la izquierda. -->
  <div class="grid min-w-0 gap-5 md:grid-cols-[230px_minmax(0,1fr)] md:gap-6">
    <div class="grid min-w-0 grid-cols-2 gap-3 md:flex md:flex-col md:gap-4">
      <PhotoDropzone
        input-id="photo-front"
        :label="t('search.front')"
        :photo="photos.front"
        :invalid="invalid.front"
        :scanning="isScanning"
        @select="setPhoto('front', $event)"
      />
      <PhotoDropzone
        input-id="photo-back"
        :label="t('search.back')"
        :photo="photos.back"
        :invalid="invalid.back"
        compact
        @select="setPhoto('back', $event)"
      />
    </div>

    <section aria-labelledby="photo-results-title" class="min-w-0">
      <h3 id="photo-results-title" class="text-xs font-bold uppercase tracking-[0.2em] text-positive">
        {{ t('search.topMatches') }}
      </h3>
      <div class="mt-3" aria-live="polite">
        <p v-if="!photos.front" class="py-6 text-sm text-ink-muted">{{ t('search.photoHint') }}</p>
        <p v-else-if="isScanning" class="py-6 text-sm font-semibold text-ink-heading">{{ t('search.scanning') }}</p>
        <ol v-else class="flex flex-col gap-2">
          <li v-for="match in matches" :key="match.card.id">
            <SearchResultItem :card="match.card" :score="match.score" @select="emit('select')" />
          </li>
        </ol>
      </div>
    </section>
  </div>
</template>
