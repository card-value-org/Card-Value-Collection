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
  empty: {
    comingSoon: 'Esta sección estará disponible próximamente.',
    noResults: 'No encontramos cartas con esa búsqueda.',
    emptyCollection: 'Tu colección todavía está vacía.',
  },
  card: {
    label: 'Carta',
  },
  home: {
    eyebrow: 'Guía de precios · Fútbol',
    title: 'El valor real de cada carta en tu colección.',
    lead: 'Identificá cualquier carta por foto, nombre o certificado y consultá ventas reales cerradas en los principales mercados.',
    searchLabel: 'Buscar cartas',
    searchPlaceholder: 'Buscá por jugador, set, ID/certificado o subí una foto…',
    uploadPhoto: 'Subir foto / imagen',
    photoComingSoon: 'La búsqueda por foto estará disponible próximamente.',
    exploreMarket: 'Explorar mercado, cotizaciones y estadísticas',
    featured: 'Carta destacada · Mercado',
    viewCard: 'Ver ficha',
    days30: '30 días',
    pop: 'Pop',
    recentSales: 'Últimas ventas verificadas',
    recentSalesColumns: 'Fuente · Variación · Precio',
  },
}

export type Messages = typeof es
