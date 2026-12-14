import type { Component } from 'vue'
import type { Messages } from '@/i18n/es'

export interface NavItem {
  id: string
  labelKey: MessageKey
  to: string
  icon: Component
}

export interface MarketPulseItem {
  id: string
  label: string
  /** Precio en USD. */
  price: number
  /** Variación porcentual en 24 h. */
  change: number
}

export interface LiveAuction {
  house: string
  endsIn: string
}

export type Competition = 'world-cup' | 'champions-league' | 'serie-a' | 'laliga'

export interface Category {
  id: Competition
  label: string
  icon: Component
}

export type Grader = 'PSA' | 'BGS' | 'Raw'

export interface CardGrade {
  grader: Grader
  value?: number
}

export type SaleSource =
  | 'eBay Best Offer'
  | 'eBay Subasta'
  | 'Goldin Auctions'
  | 'Heritage Auctions'
  | 'PWCC Marketplace'
  | 'CardHobby'

export type LiquidityLevel = 'high' | 'medium' | 'low'

export interface Liquidity {
  level: LiquidityLevel
  salesPerMonth: number
}

export interface Sale {
  /** Fecha ISO `AAAA-MM-DD`. */
  date: string
  /** Precio en USD. */
  price: number
  source: SaleSource
  /** Grado vendido; si falta, es el de la carta. */
  grade?: CardGrade
}

/** Valor de referencia y población certificada de un grado (Pop Report, solo informativo). */
export interface GradeReportEntry {
  grade: CardGrade
  /** Precio de referencia en USD. */
  price: number
  /** Copias certificadas; `null` en Raw. */
  population: number | null
}

export interface TradingCard {
  id: string
  set: string
  name: string
  number: string
  variant: string
  grade: CardGrade
  /** Número de certificado del grader (`null` en cartas Raw y producto sellado). */
  cert: string | null
  /** Código de barras del producto sellado (`null` en cartas sueltas). */
  upc: string | null
  image: string
  /** Foto del dorso; si falta, el visor muestra el placeholder. */
  backImage?: string
  population: number | null
  monthlyChange: number
  lastSold: number
  competition: Competition
  /** Fuente de la última venta (`lastSold`). */
  source: SaleSource
  liquidity: Liquidity
  /** Precios de venta de los últimos 30 días, del más antiguo al más reciente. */
  sparkline: number[]
  recentSales: Sale[]
  /** Comparativa por grado; los productos sellados no la tienen. */
  gradeReport?: GradeReportEntry[]
  isSealed: boolean
  /** Solo producto sellado: id del `ChecklistSet` con las cartas que puede traer la caja. */
  checklistSetId?: string
}

export type BadgeTone = 'neutral' | 'psa' | 'bgs' | 'positive' | 'plain'
export type ButtonVariant = 'primary' | 'crimson' | 'outline' | 'secondary'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type PriceSize = 'md' | 'lg'
export type BrandLogoVariant = 'isologo' | 'isotipo' | 'logotipo' | 'imagotipo'

export type Locale = 'es' | 'en' | 'fr' | 'pt' | 'ja' | 'zh'

/** Todos los precios se guardan en USD; esta es solo la moneda en la que se muestran e ingresan. */
export type Currency = 'USD' | 'EUR' | 'ARS' | 'BRL' | 'JPY' | 'CNY'

export type CardSearchMode = 'text' | 'cert'

export type SearchTab = CardSearchMode | 'photo'

export type PhotoSide = 'front' | 'back'

export interface UploadedPhoto {
  name: string
  /** URL temporal (`blob:`) para el preview; se libera al reemplazar o descartar la foto. */
  url: string
}

export interface PhotoMatch {
  card: TradingCard
  /** Porcentaje de coincidencia (0–100). */
  score: number
}

export type CardSide = 'front' | 'back'
export type ChartRange = '1m' | '6m' | '1y' | 'max'

export interface PricePoint {
  /** Fecha ISO `AAAA-MM-DD`. */
  date: string
  /** Precio en USD. */
  price: number
}

export type CardFormat = 'card' | 'sealed'

/** Rangos de precio (USD) del filtro de Mercado: mínimo incluido, máximo excluido. */
export type PriceRange = 'under-500' | '500-2000' | '2000-5000' | 'over-5000'

export type MarketSort = 'price-desc' | 'price-asc' | 'change-desc' | 'liquidity-desc'
export type MarketLayout = 'list' | 'grid'

export interface MarketFilters {
  competition: Competition | 'all'
  grader: Grader | 'all'
  format: CardFormat | 'all'
  range: PriceRange | 'all'
}

/** Datos de un ítem cargado a mano (no está en el catálogo). */
export interface ManualItemDetails {
  name: string
  set: string
  /** Puede quedar vacío (ej. cajas selladas). */
  number: string
  format: CardFormat
  /** En cajas selladas es siempre `Raw`. */
  grade: CardGrade
  /** Valor actual estimado en USD; si falta, se usa el costo. */
  currentValue?: number
}

/**
 * Una copia comprada; la misma carta puede aparecer varias veces con distinto costo.
 * Viene del catálogo (`cardId`) o se carga a mano (`manual`).
 */
export interface CollectionItem {
  id: string
  cardId?: string
  manual?: ManualItemDetails
  /** Precio de compra en USD. */
  purchasePrice: number
  /** Fecha de compra ISO `AAAA-MM-DD`. */
  addedAt: string
  /** Ítems comprados juntos comparten el mismo id de lote. */
  lotId?: string
}

export type CollectionItemDraft = Omit<CollectionItem, 'id'>

/** Pestañas del modal "Agregar": Guía de Mercado (catálogo), Por Fotos (IA) o Manual. */
export type CollectionAddSource = 'market' | 'photos' | 'manual'

/** Fila del resumen de un lote: costo nuevo y, al editar, el anterior. */
export interface LotPreviewRow {
  name: string
  newCost: number
  oldCost?: number
}

/** Opción seleccionable de una lista con checkboxes (ej. cartas que vinieron en el lote). */
export interface CheckOption {
  value: string
  label: string
}

export type CollectionTab = 'all' | 'graded' | 'raw' | 'sealed'

/** Ítem listo para mostrar: une catálogo y datos manuales en una misma forma. */
export interface CollectionEntry {
  item: CollectionItem
  name: string
  number: string
  set: string
  /** Variante del catálogo; vacía en ítems manuales. */
  variant: string
  grade: CardGrade
  isSealed: boolean
  image: string
  /** Valor actual en USD. */
  currentValue: number
  /** Variación de 30 días; 0 en ítems manuales (no hay historial). */
  monthlyChange: number
  /** Solo los ítems del catálogo tienen ficha. */
  cardId?: string
}

export interface SelectOption<T extends string> {
  value: T
  label: string
  /** Texto secundario debajo de la opción (ej. progreso de una checklist). */
  hint?: string
}
/** Alerta de compra: se activa cuando la última venta baja hasta `targetPrice` (USD) o menos. */
export interface PriceAlert {
  id: string
  cardId: string
  targetPrice: number
}

export interface PriceAlertEntry {
  alert: PriceAlert
  card: TradingCard
  isTriggered: boolean
}

/** Proveedores de acceso simulados en FE; en F2.B1 se conectan a OAuth / JWT reales. */
export type AuthProvider = 'google' | 'microsoft' | 'email'

export interface AuthUser {
  name: string
  email: string
  provider: AuthProvider
}

export type AuthTab = 'login' | 'signup'

export type DashboardWidget = 'alerts' | 'auctions' | 'watchlist' | 'collection'

export type AuctionHouse = 'eBay' | 'Goldin' | 'CardHobby'

export interface RadarAuction {
  id: string
  cardId: string
  house: AuctionHouse
  /** Puja actual en USD. */
  currentBid: number
  bids: number
  /** Cierre en milisegundos desde epoch (`Date.now()`). */
  endsAt: number
}
/** `special` agrupa paralelas y autógrafos (todo lo que no es base). */
export type ChecklistRarity = 'base' | 'parallel' | 'autograph'
export type ChecklistFilter = 'all' | 'owned' | 'missing' | 'special'

export interface ChecklistCard {
  /** Único entre todos los sets, ej. 'vamos-campeones-08'. */
  id: string
  number: string
  player: string
  subset: string
  variant: string
  rarity: ChecklistRarity
}

export interface ChecklistSet {
  id: string
  brand: string
  name: string
  /** Nombre del set en el catálogo de Mercado (`TradingCard.set`), para enlazar cada cromo con su ficha. */
  marketSet?: string
  cards: ChecklistCard[]
}

export interface CarouselPanel {
  id: string
  title: string
}

/** Marca de un eje de gráfico: `percent` desde arriba (eje Y) o desde la izquierda (eje X). */
export interface ChartTick {
  label: string
  percent: number
}

export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

/** Rutas con punto hacia cada texto del diccionario, ej. 'nav.market'. */
type LeafPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${LeafPaths<T[K]>}`
}[keyof T & string]

export type MessageKey = LeafPaths<Messages>
