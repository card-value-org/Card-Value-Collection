import { onMounted, onUnmounted, ref, type Ref } from 'vue'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * Hora actual que se refresca cada `intervalMs`; el intervalo se limpia al desmontar el componente.
 * Se vuelve a leer al montar, así la cuenta regresiva usa la hora del navegador y no la del servidor.
 */
export function useNow(intervalMs = MINUTE): Ref<number> {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    now.value = Date.now()
    timer = setInterval(() => (now.value = Date.now()), intervalMs)
  })
  onUnmounted(() => clearInterval(timer))
  return now
}

/** Tiempo restante corto ('1d 2h', '4h 12m', '8m'); `null` si ya terminó. */
export function formatRemaining(ms: number): string | null {
  if (ms <= 0) return null
  const days = Math.floor(ms / DAY)
  const hours = Math.floor((ms % DAY) / HOUR)
  const minutes = Math.max(1, Math.floor((ms % HOUR) / MINUTE))
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}
