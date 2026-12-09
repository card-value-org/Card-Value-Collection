import { ArrowLeftRight, BriefcaseBusiness, House, ListChecks, Radar, TrendingUp } from 'lucide-vue-next'
import type { NavItem } from '@/types'

export const navItems: NavItem[] = [
  { id: 'home', labelKey: 'nav.home', to: '/', icon: House },
  { id: 'market', labelKey: 'nav.market', to: '/mercado', icon: TrendingUp },
  { id: 'collection', labelKey: 'nav.collection', to: '/coleccion', icon: BriefcaseBusiness },
  { id: 'checklists', labelKey: 'nav.checklists', to: '/checklists', icon: ListChecks },
  { id: 'radar', labelKey: 'nav.radar', to: '/radar', icon: Radar },
  { id: 'compare', labelKey: 'nav.compare', to: '/comparar', icon: ArrowLeftRight },
]

/** Secciones con botón propio en la barra inferior móvil; el resto va dentro de "Más". */
export const mobilePrimaryNavIds = ['home', 'market', 'collection']
