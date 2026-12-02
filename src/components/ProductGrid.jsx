import ProductCard from './ProductCard'

export default function ProductGrid({ products, loading, error, empty = 'No hay perfumes para mostrar.' }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-smoke" />
        ))}
      </div>
    )
  }
  if (error) return <p className="py-10 text-center text-sm text-wine-light">{error}</p>
  if (!products.length) return <p className="py-10 text-center text-sm text-pearl/50">{empty}</p>

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
