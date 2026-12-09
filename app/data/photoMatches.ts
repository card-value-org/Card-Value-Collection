// Respuesta simulada del reconocimiento visual (Figma · Modal Buscador Universal & Visual).
// Se reemplaza por el endpoint de búsqueda por foto en la fase Backend (CVC-29).
export const photoMatches: { cardId: string; score: number }[] = [
  { cardId: 'messi-2014-prizm-world-cup-12', score: 98 },
  { cardId: 'messi-2014-prizm-world-cup-12-base', score: 84 },
  { cardId: 'messi-2014-prizm-world-cup-12-red-blue', score: 71 },
]

// Carga por fotos en Mi Colección: cada foto "se reconoce" como la siguiente carta de esta lista (1 ítem por foto).
export const collectionPhotoRecognition: string[] = [
  'messi-2014-prizm-world-cup-12',
  'yamal-2023-topps-chrome-uefa-104',
  'maradona-1986-panini-foot-191',
  'bellingham-2023-topps-chrome-uefa-50',
  'zidane-1998-panini-france-98-5',
  'lautaro-2022-obsidian-77',
]
