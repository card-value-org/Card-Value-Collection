<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseConfirmDialog from '@/components/base/BaseConfirmDialog.vue'
import BaseEmptyState from '@/components/base/BaseEmptyState.vue'
import MarketLayoutToggle from '@/components/cards/MarketLayoutToggle.vue'
import CollectionBulkEditModal from '@/components/collection/CollectionBulkEditModal.vue'
import CollectionGridTile from '@/components/collection/CollectionGridTile.vue'
import CollectionItemModal from '@/components/collection/CollectionItemModal.vue'
import CollectionItemRow from '@/components/collection/CollectionItemRow.vue'
import CollectionKpis from '@/components/collection/CollectionKpis.vue'
import CollectionTabs from '@/components/collection/CollectionTabs.vue'
import { cardTitle } from '@/composables/useFormatters'
import { useI18n } from '@/composables/useI18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCollectionStore } from '@/stores/useCollectionStore'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import { useToastStore } from '@/stores/useToastStore'
import type { CollectionEntry, CollectionItem } from '@/types'

definePageMeta({ name: 'collection', titleKey: 'nav.collection' })

const { t } = useI18n()
usePageSeo({ title: () => t('nav.collection'), description: () => t('seo.privateDescription'), noindex: true })
const collection = useCollectionStore()
const toast = useToastStore()
// Invitado ve la colección demo; agregar, editar o borrar pide iniciar sesión.
const auth = useAuthStore()
const { entries, visibleEntries, tab } = storeToRefs(collection)
const { collectionLayout } = storeToRefs(usePreferencesStore())

const itemModal = ref<InstanceType<typeof CollectionItemModal> | null>(null)
const bulkModal = ref<InstanceType<typeof CollectionBulkEditModal> | null>(null)
const deleteDialog = ref<InstanceType<typeof BaseConfirmDialog> | null>(null)

// La selección se limita a lo que se ve: al cambiar de pestaña se vacía.
const selectedIds = ref<string[]>([])
const pendingDelete = ref<CollectionEntry[]>([])

watch(tab, clearSelection)

const selectedEntries = computed(() => visibleEntries.value.filter((entry) => selectedIds.value.includes(entry.item.id)))
const selectedCount = computed(() => selectedEntries.value.length)
const allSelected = computed(() => visibleEntries.value.length > 0 && selectedCount.value === visibleEntries.value.length)
const someSelected = computed(() => selectedCount.value > 0 && !allSelected.value)

function clearSelection(): void {
  selectedIds.value = []
}

function toggle(id: string): void {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((selected) => selected !== id)
    : [...selectedIds.value, id]
}

function toggleAll(): void {
  selectedIds.value = allSelected.value ? [] : visibleEntries.value.map((entry) => entry.item.id)
}

function openAddDialog(): void {
  auth.requireAuth(() => itemModal.value?.openNew())
}

function openEditDialog(item: CollectionItem): void {
  auth.requireAuth(() => itemModal.value?.openEdit(item))
}

function openBulkEdit(): void {
  const targets = selectedEntries.value
  auth.requireAuth(() => bulkModal.value?.open(targets))
}

function askDelete(targets: CollectionEntry[]): void {
  auth.requireAuth(() => {
    pendingDelete.value = targets
    deleteDialog.value?.open()
  })
}

function confirmDelete(): void {
  const ids = pendingDelete.value.map((entry) => entry.item.id)
  collection.removeItems(ids)
  selectedIds.value = selectedIds.value.filter((id) => !ids.includes(id))
  toast.success(ids.length === 1 ? t('toast.deleted') : `${t('toast.deletedMany')}: ${ids.length} ${t('collection.cardMany')}`)
  pendingDelete.value = []
}

const deleteMessage = computed(() => {
  const [first] = pendingDelete.value
  if (pendingDelete.value.length === 1 && first) {
    return `${t('collection.confirmDelete')} (${cardTitle(first)})`
  }
  return `${t('collection.confirmDeleteMany')} (${pendingDelete.value.length})`
})
</script>

<template>
  <main class="flex justify-center px-4 pb-16 pt-6 md:px-8 lg:pt-8">
    <div class="flex w-full max-w-6xl flex-col gap-4">
      <header class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-crimson-text">{{ t('collection.overline') }}</p>
          <h1 class="mt-1 font-display text-2xl font-bold text-ink-heading md:text-3xl">{{ t('collection.title') }}</h1>
        </div>
        <BaseButton variant="primary" size="sm" class="w-fit" @click="openAddDialog">
          <Plus class="mr-1.5 h-4 w-4" aria-hidden="true" />
          {{ t('collection.addItem') }}
        </BaseButton>
      </header>

      <template v-if="entries.length > 0">
        <CollectionKpis />
        <div class="flex flex-wrap items-center justify-between gap-3">
          <CollectionTabs />
          <MarketLayoutToggle v-model="collectionLayout" />
        </div>

        <section aria-labelledby="collection-items-title" class="flex flex-col gap-3">
          <h2 id="collection-items-title" class="sr-only">{{ t('collection.items') }}</h2>

          <div
            v-if="visibleEntries.length > 0"
            class="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2"
          >
            <label class="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-heading">
              <input
                type="checkbox"
                class="h-4 w-4 accent-brand"
                :checked="allSelected"
                :indeterminate="someSelected"
                @change="toggleAll"
              />
              {{ t('collection.selectAll') }}
            </label>
            <template v-if="selectedCount > 0">
              <span class="text-xs text-ink-muted" aria-live="polite">{{ selectedCount }} {{ t('collection.selectedCount') }}</span>
              <div class="flex flex-wrap gap-2 md:ml-auto">
                <BaseButton variant="secondary" size="sm" @click="openBulkEdit">
                  <Pencil class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  {{ t('collection.edit') }} ({{ selectedCount }})
                </BaseButton>
                <BaseButton variant="secondary" size="sm" class="hover:border-negative hover:text-negative" @click="askDelete(selectedEntries)">
                  <Trash2 class="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  {{ t('collection.delete') }} ({{ selectedCount }})
                </BaseButton>
                <BaseButton variant="secondary" size="sm" @click="clearSelection">{{ t('collection.clearSelection') }}</BaseButton>
              </div>
            </template>
          </div>

          <ul
            v-if="visibleEntries.length > 0 && collectionLayout === 'grid'"
            class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-3 lg:grid-cols-5 xl:grid-cols-6"
          >
            <li v-for="entry in visibleEntries" :key="entry.item.id">
              <CollectionGridTile
                :entry="entry"
                :selected="selectedIds.includes(entry.item.id)"
                @edit="openEditDialog"
                @delete="askDelete([$event])"
                @toggle="toggle"
              />
            </li>
          </ul>
          <ul v-else-if="visibleEntries.length > 0" class="rounded-xl border border-line bg-surface">
            <li v-for="entry in visibleEntries" :key="entry.item.id" class="border-b border-line last:border-b-0">
              <CollectionItemRow
                :entry="entry"
                :selected="selectedIds.includes(entry.item.id)"
                @edit="openEditDialog"
                @delete="askDelete([$event])"
                @toggle="toggle"
              />
            </li>
          </ul>
          <p v-else class="rounded-lg border border-line bg-surface p-6 text-center text-sm text-ink-muted">
            {{ t('collection.emptyTab') }}
          </p>
        </section>
      </template>

      <BaseEmptyState v-else :message="t('empty.emptyCollection')">
        <template #cta>
          <BaseButton variant="outline" size="sm" @click="openAddDialog">
            <Plus class="mr-1.5 h-4 w-4" aria-hidden="true" />
            {{ t('collection.addItem') }}
          </BaseButton>
        </template>
      </BaseEmptyState>
    </div>

    <CollectionItemModal ref="itemModal" />
    <CollectionBulkEditModal ref="bulkModal" @saved="clearSelection" />
    <BaseConfirmDialog
      ref="deleteDialog"
      :title="t('collection.deleteTitle')"
      :confirm-label="t('collection.confirmDeleteYes')"
      danger
      @confirm="confirmDelete"
    >
      <p>{{ deleteMessage }}</p>
    </BaseConfirmDialog>
  </main>
</template>
