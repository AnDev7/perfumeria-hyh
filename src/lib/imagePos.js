// Encuadre de la imagen de un producto:
//   dx, dy = desplazamiento en % del tamaño del cuadro (-100 a 100, 0 = centrada)
//   zoom   = acercamiento (1 a 3)
export const DEFAULT_POS = { dx: 0, dy: 0, zoom: 1 }

/** Normaliza el encuadre guardado (puede venir vacío en productos antiguos). */
export function normalizePos(pos) {
  const p = { ...DEFAULT_POS, ...(pos || {}) }
  const clamp = (v, min, max, def) => (Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : def)
  return { dx: clamp(p.dx, -100, 100, 0), dy: clamp(p.dy, -100, 100, 0), zoom: clamp(p.zoom, 1, 3, 1) }
}

/** Estilo que aplica el encuadre elegido en el panel (movimiento + zoom). */
export function imagePosStyle(pos) {
  const { dx, dy, zoom } = normalizePos(pos)
  if (!dx && !dy && zoom === 1) return undefined
  return { transform: `translate(${dx}%, ${dy}%) scale(${zoom})` }
}
