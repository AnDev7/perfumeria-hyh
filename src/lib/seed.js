// Catálogo inicial (copiado del sitio en Canva). Se usa en modo demo y como
// referencia para supabase/catalogo.sql. Se puede editar desde /admin.

// Precios por tamaño (3ml / 5ml / 10ml)
const P = {
  a: [2990, 4990, 9990],
  b: [3990, 5990, 11990],
  c: [4990, 7990, 14990],
  d: [5990, 8990, 17990],
}
const sizes = ([p3, p5, p10]) => [
  { ml: 3, price: p3 },
  { ml: 5, price: p5 },
  { ml: 10, price: p10 },
]

const CATALOG = [
  ['Christian Dior', 'Sauvage EDT', 'dior-sauvage-edt', P.c, true],
  ['Prada', 'Paradigme EDP', 'prada-paradigme-edp', P.d, true],
  ['Paco Rabanne', 'Invictus Victory Elixir Parfum Intense', 'paco-rabanne-invictus-victory-elixir', P.c, true],
  ['Ralph Lauren', 'Polo Red EDP Extreme', 'ralph-lauren-polo-red-extreme', P.c, false],
  ['Jean Paul Gaultier', 'Le Male Le Parfum', 'jpg-le-male-le-parfum', P.b, true],
  ['Jean Paul Gaultier', 'Le Beau EDT', 'jpg-le-beau-edt', P.b, false],
  ['Yves Saint Laurent', "La Nuit de L'Homme EDP", 'ysl-la-nuit-de-lhomme-edp', P.b, false],
  ['Viktor & Rolf', 'Spicebomb Infrared EDT', 'viktor-rolf-spicebomb-infrared', P.b, false],
  ['Azzaro', 'The Most Wanted EDP Intense', 'azzaro-most-wanted-edp-intense', P.a, false],
  ['Azzaro', 'The Most Wanted Parfum', 'azzaro-most-wanted-parfum', P.a, false],
  ['Carolina Herrera', '212 VIP Black EDP', 'ch-212-vip-black-edp', P.a, false],
  ['Carolina Herrera', 'Bad Boy EDT', 'ch-bad-boy-edt', P.a, false],
  ['Ralph Lauren', 'Polo Deep Blue Parfum', 'ralph-lauren-polo-deep-blue', P.a, false],
  ['Giorgio Armani', 'Code EDT', 'armani-code-edt', P.a, false],
]

export const SEED_PRODUCTS = CATALOG.map(([brand, name, slug, prices, featured], i) => ({
  id: `demo-${i + 1}`,
  brand,
  name,
  description: '',
  sizes: sizes(prices),
  price: prices[0],
  category: 'Hombre',
  image_url: `/products/${slug}.jpg`,
  featured,
  active: true,
  // El primero del catálogo queda como el "más nuevo" para respetar el orden de Canva.
  created_at: new Date(Date.UTC(2026, 0, 1) - i * 1000).toISOString(),
}))
