<script setup lang="ts">
import { NuxtLink, NuxtLinkLocale } from '#components'
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { Menu, Moon, Search, Sun } from 'lucide-vue-next'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import BrandLogo from '@/components/base/BrandLogo.vue'
import AccountMenu from '@/components/layout/AccountMenu.vue'
import NavDrawer from '@/components/layout/NavDrawer.vue'
import PreferencesMenu from '@/components/layout/PreferencesMenu.vue'
import { useI18n } from '@/composables/useI18n'
import { useLocaleSwitch } from '@/composables/useLocaleSwitch'
import { useSectionLink } from '@/composables/useSectionLink'
import { CURRENCIES } from '@/data/exchangeRates'
import { navItems } from '@/data/navigation'
import { LOCALE_NAMES, LOCALES } from '@/i18n/locales'
import { usePreferencesStore } from '@/stores/usePreferencesStore'
import { useSearchStore } from '@/stores/useSearchStore'

// Navbar en 2 niveles (Figma "Opción A"): nivel 1 marca + acciones, nivel 2 pestañas.
// Desktop (lg): moneda e idioma por separado. Tablet (md): ☰ + "USD · ES". Móvil: solo íconos; las secciones van en la barra inferior.
const { t } = useI18n()
const { isActive, linkTo, onSectionClick } = useSectionLink()
const search = useSearchStore()
const { theme, currency } = storeToRefs(usePreferencesStore())
const locale = useLocaleSwitch()

const drawer = ref<InstanceType<typeof NavDrawer> | null>(null)

const currencyOptions = CURRENCIES.map((code) => ({ value: code, label: code }))
const localeOptions = LOCALES.map((code) => ({ value: code, label: code.toUpperCase(), hint: LOCALE_NAMES[code] }))


function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-canvas">
    <div
      class="h-[3px] bg-gradient-to-r from-brand via-ribbon-mid to-brand-crimson dark:from-gold dark:via-gold/40 dark:to-brand-crimson"
      aria-hidden="true"
    />

    <div class="flex h-14 items-center gap-3 px-4 md:px-8 lg:px-14">
      <button type="button" :class="iconButton" class="hidden md:inline-flex lg:hidden" :aria-label="t('topNav.openMenu')" @click="drawer?.open()">
        <Menu class="h-4 w-4" aria-hidden="true" />
      </button>
      <NuxtLinkLocale
        to="/"
        class="inline-flex shrink-0 items-center gap-2.5 hover:no-underline"
        :aria-label="`KINGS CARDSAPP, ${t('nav.home')}`"
      >
        <span class="flex h-6 w-[30px] shrink-0 items-center justify-center rounded-md bg-logo-tile">
          <span class="block h-[21px] w-[27px]"><BrandLogo variant="isotipo" tone="dark" decorative /></span>
        </span>
        <span class="whitespace-nowrap text-sm font-bold leading-[18px] text-ink-heading">KINGS CARDSAPP</span>
      </NuxtLinkLocale>

      <div class="ml-auto flex items-center gap-1.5 md:gap-2">
        <button
          type="button"
          class="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface text-xs font-semibold text-ink-heading transition-colors hover:bg-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto md:justify-start md:px-3.5"
          :aria-label="t('actions.searchPhoto')"
          aria-haspopup="dialog"
          @click="search.open()"
        >
          <Search class="h-4 w-4" aria-hidden="true" />
          <span class="hidden md:inline">{{ t('actions.search') }}</span>
          <kbd class="hidden font-sans text-ink-muted md:inline" aria-hidden="true">⌘K</kbd>
        </button>

        <span class="mx-1 hidden h-5 w-px bg-line lg:block" aria-hidden="true" />
        <div class="hidden items-center gap-2 lg:flex">
          <BaseDropdown v-model="currency" :label="t('topNav.currency')" :options="currencyOptions" align-end />
          <BaseDropdown v-model="locale" :label="t('topNav.language')" :options="localeOptions" align-end />
        </div>
        <PreferencesMenu class="lg:hidden" />

        <button
          type="button"
          :class="iconButton"
          :aria-label="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" class="h-4 w-4 text-gold" aria-hidden="true" />
          <Moon v-else class="h-4 w-4" aria-hidden="true" />
        </button>

        <span class="mx-1 hidden h-5 w-px bg-line lg:block" aria-hidden="true" />
        <AccountMenu />
      </div>
    </div>

    <nav :aria-label="t('topNav.mainNav')" class="hidden border-t border-line md:block">
      <ul class="flex gap-8 overflow-x-auto whitespace-nowrap px-8 [scrollbar-width:none] lg:px-14">
        <li v-for="item in navItems" :key="item.id">
          <NuxtLink
            :to="linkTo(item.to)"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            class="block border-b-2 py-2.5 text-xs uppercase tracking-widest transition-colors hover:no-underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
            :class="
              isActive(item.to)
                ? 'border-brand-crimson font-bold text-ink-heading dark:border-gold'
                : 'border-transparent text-ink-muted hover:text-ink-heading'
            "
            @click="onSectionClick(item.to)"
          >
            {{ t(item.labelKey) }}
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <NavDrawer ref="drawer" />
  </header>
</template>
