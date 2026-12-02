// Diccionario base: define las claves que en.ts y fr.ts deben traducir completas.
export const es = {
  nav: {
    home: 'Inicio',
    market: 'Mercado',
    collection: 'Mi colección',
    checklists: 'Checklists',
    radar: 'Radar',
    compare: 'Comparar',
    cardDetail: 'Detalle de carta',
  },
  actions: {
    login: 'Iniciar sesión',
    goPro: 'Hazte Pro',
    search: 'Buscar',
    viewMore: 'Ver más',
    back: 'Volver',
    save: 'Guardar',
    cancel: 'Cancelar',
    retry: 'Reintentar',
    searchPhoto: 'Buscar · Foto',
  },
  topNav: {
    mainNav: 'Navegación principal',
    language: 'Idioma',
    currency: 'Moneda',
  },
  theme: {
    dark: 'Oscuro',
    light: 'Claro',
    toDark: 'Activar modo oscuro',
    toLight: 'Activar modo claro',
  },
  ticker: {
    title: 'Pulso 24h',
    label: 'Pulso del mercado en las últimas 24 horas',
    live: 'en vivo',
  },
  search: {
    title: 'Buscador universal · Card Value',
    modes: 'Tipo de búsqueda',
    photo: 'Subir foto / imagen',
    text: 'Texto / nombre',
    cert: 'Certificado / UPC',
    comingSoon: 'Próximamente',
    textLabel: 'Buscar por jugador, set o número',
    textPlaceholder: 'Ej: Messi, Prizm, #12…',
    certLabel: 'Buscar por certificado o UPC',
    certPlaceholder: 'Ej: PSA 48291037 o 887521118446',
    hint: 'Escribí un jugador, set o certificado para ver coincidencias.',
    results: 'Coincidencias',
    viewCard: 'Ver ficha',
    close: 'Cerrar buscador',
  },
  empty: {
    comingSoon: 'Esta sección estará disponible próximamente.',
    noResults: 'No encontramos cartas con esa búsqueda.',
    emptyCollection: 'Tu colección todavía está vacía.',
  },
  card: {
    label: 'Carta',
  },
}

export type Messages = typeof es
