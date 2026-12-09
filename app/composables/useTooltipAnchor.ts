/**
 * Posición de un tooltip sobre un gráfico según el % horizontal del punto activo.
 * Cerca de los bordes se alinea por su lado izquierdo o derecho para no salirse (clave en 390px).
 */
export function tooltipAnchor(percent: number): { left: string; transform: string } {
  const shift = percent < 30 ? '0%' : percent > 70 ? '-100%' : '-50%'
  return { left: `${percent}%`, transform: `translateX(${shift})` }
}
