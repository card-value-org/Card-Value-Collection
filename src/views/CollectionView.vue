<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Plus } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import CollectionItemModal from '@/components/collection/CollectionItemModal.vue'
import CollectionItemRow from '@/components/collection/CollectionItemRow.vue'
import CollectionKpis from '@/components/collection/CollectionKpis.vue'
import CollectionTabs from '@/components/collection/CollectionTabs.vue'
import { useI18n } from '@/composables/useI18n'
import { useCollectionStore } from '@/stores/useCollectionStore'
import type { CollectionItem } from '@/types'

const { t } = useI18n()
const { entries, visibleEntries } = storeToRefs(useCollectionStore())

const itemModal = ref<InstanceType<typeof CollectionItemModal> | null>(null)

function openAddDialog(): void {
  itemModal.value?.openNew()
}

function openEditDialog(item: CollectionItem): void {
  itemModal.value?.openEdit(item)
}
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-8 md:px-8 lg:pt-10">
    <div class="flex w-full max-w-6xl flex-col gap-6">
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('collection.overline') }}</p>
          <h1 class="mt-2 font-display text-3xl font-bold text-ink-heading md:text-4xl">{{ t('collection.title') }}</h1>
        </div>
        <BaseButton variant="primary" size="sm" @click="openAddDialog">
          <Plus class="mr-2 h-4 w-4" aria-hidden="true" />
          {{ t('collection.addItem') }}
        </BaseButton>
      </header>

      <template v-if="entries.length > 0">
        <CollectionKpis />
        <CollectionTabs />

        <section aria-labelledby="collection-items-title">
          <h2 id="collection-items-title" class="sr-only">{{ t('collection.items') }}</h2>
          <ul v-if="visibleEntries.length > 0" class="rounded-sm border border-line bg-surface">
            <li v-for="entry in visibleEntries" :key="entry.item.id" class="border-b border-line last:border-b-0">
              <CollectionItemRow :entry="entry" @edit="openEditDialog" />
            </li>
          </ul>
          <p v-else class="rounded-sm border border-line bg-surface p-6 text-center text-sm text-ink-muted">
            {{ t('collection.emptyTab') }}
          </p>
        </section>
      </template>

      <BaseEmptyState v-else :message="t('empty.emptyCollection')">
        <template #cta>
          <BaseButton variant="outline" size="sm" @click="openAddDialog">
            <Plus class="mr-2 h-4 w-4" aria-hidden="true" />
            {{ t('collection.addItem') }}
          </BaseButton>
        </template>
      </BaseEmptyState>
    </div>

    <CollectionItemModal ref="itemModal" />
  </main>
</template>
