import { createRouter, createWebHistory } from 'vue-router'
import type { MessageKey } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: MessageKey
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // Al cambiar de sección se arranca arriba de todo; "Atrás"/"Adelante" recupera la posición guardada
  // y si solo cambia la query (ej. cartas del Comparador) no se mueve el scroll.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path === from.path) return false
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/mercado',
      name: 'market',
      component: () => import('@/views/MarketView.vue'),
      meta: { titleKey: 'nav.market' },
    },
    {
      path: '/coleccion',
      name: 'collection',
      component: () => import('@/views/CollectionView.vue'),
      meta: { titleKey: 'nav.collection' },
    },
    {
      path: '/checklists',
      name: 'checklists',
      component: () => import('@/views/ChecklistsView.vue'),
      meta: { titleKey: 'nav.checklists' },
    },
    {
      path: '/radar',
      name: 'radar',
      component: () => import('@/views/RadarView.vue'),
      meta: { titleKey: 'nav.radar' },
    },
    {
      path: '/comparar',
      name: 'compare',
      component: () => import('@/views/CompareView.vue'),
      meta: { titleKey: 'nav.compare' },
    },
    {
      path: '/cards/:id',
      name: 'card-detail',
      component: () => import('@/views/CardDetailView.vue'),
      props: true,
      meta: { titleKey: 'nav.cardDetail' },
    },
  ],
})

export default router
