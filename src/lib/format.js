const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export const formatPrice = (n) => clp.format(Number(n) || 0)

/** Tamaños válidos del producto, ordenados de menor a mayor. */
export const getSizes = (p) =>
  (Array.isArray(p?.sizes) ? p.sizes : [])
    .filter((s) => Number(s.ml) > 0 && Number(s.price) >= 0)
    .sort((a, b) => a.ml - b.ml)

/** Precio para mostrar en tarjetas: "Desde $X" si tiene varios tamaños. */
export function priceLabel(p) {
  const s = getSizes(p)
  if (s.length > 1) return `Desde ${formatPrice(Math.min(...s.map((x) => x.price)))}`
  return formatPrice(s.length ? s[0].price : p.price)
}

export const fullName = (p) => (p.brand ? `${p.brand} ${p.name}` : p.name)
