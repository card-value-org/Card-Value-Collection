// Cada página declara en definePageMeta la clave i18n de su título (titleKey).
import type { MessageKey } from '@/types'

declare module '#app' {
  interface PageMeta {
    titleKey?: MessageKey
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: MessageKey
  }
}

export {}
