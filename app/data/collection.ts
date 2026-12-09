import type { CollectionItem } from '@/types'

// Colección inicial de demo (Figma 04 · Mi Portfolio): se carga solo si no hay nada guardado.
export const demoCollection: CollectionItem[] = [
  { id: 'demo-messi-prizm', cardId: 'messi-2014-prizm-world-cup-12', purchasePrice: 3200, addedAt: '2026-06-14' },
  { id: 'demo-yamal-chrome', cardId: 'yamal-2023-topps-chrome-uefa-104', purchasePrice: 2100, addedAt: '2026-08-02' },
  { id: 'demo-hobby-box', cardId: 'topps-chrome-uefa-2023-hobby-box', purchasePrice: 280, addedAt: '2026-09-20' },
]
