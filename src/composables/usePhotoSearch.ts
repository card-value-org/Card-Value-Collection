import { onScopeDispose, ref } from 'vue'
import { cards } from '@/data/cards'
import { photoMatches } from '@/data/photoMatches'
import type { PhotoMatch, PhotoSide, UploadedPhoto } from '@/types'

// Búsqueda visual simulada: valida la imagen, genera el preview y, tras el "escaneo" del frente, devuelve el Top 3.
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ACCEPTED_IMAGE_TYPES = ACCEPTED_TYPES.join(',')
export const isAcceptedImage = (file: File): boolean => ACCEPTED_TYPES.includes(file.type)
const SCAN_DURATION_MS = 1600

function findMatches(): PhotoMatch[] {
  return photoMatches
    .map(({ cardId, score }) => {
      const card = cards.find((item) => item.id === cardId)
      if (!card) throw new Error(`photoMatches: no existe la carta mock "${cardId}"`)
      return { card, score }
    })
    .sort((a, b) => b.score - a.score)
}

export function usePhotoSearch() {
  const photos = ref<Record<PhotoSide, UploadedPhoto | null>>({ front: null, back: null })
  const invalid = ref<Record<PhotoSide, boolean>>({ front: false, back: false })
  const isScanning = ref(false)
  const matches = ref<PhotoMatch[]>([])
  let scanTimer: ReturnType<typeof setTimeout> | undefined

  function scan() {
    clearTimeout(scanTimer)
    matches.value = []
    isScanning.value = true
    scanTimer = setTimeout(() => {
      matches.value = findMatches()
      isScanning.value = false
    }, SCAN_DURATION_MS)
  }

  function setPhoto(side: PhotoSide, file: File) {
    invalid.value[side] = !isAcceptedImage(file)
    if (invalid.value[side]) return

    const previous = photos.value[side]
    if (previous) URL.revokeObjectURL(previous.url)
    photos.value[side] = { name: file.name, url: URL.createObjectURL(file) }

    if (side === 'front') scan()
  }

  onScopeDispose(() => {
    clearTimeout(scanTimer)
    Object.values(photos.value).forEach((photo) => photo && URL.revokeObjectURL(photo.url))
  })

  return { photos, invalid, isScanning, matches, setPhoto }
}
