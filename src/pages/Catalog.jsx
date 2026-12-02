import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORIES } from '../config'
import { useProducts } from '../lib/useProducts'
import ProductGrid from '../components/ProductGrid'
import { SearchIcon } from '../components/Icons'

const SORTS = {
  nuevos: { label: 'Más nuevos', fn: () => 0 },
  'precio-asc': { label: 'Precio: menor a mayor', fn: (a, b) => a.price - b.price },
  'precio-desc': { label: 'Precio: mayor a menor', fn: (a, b) => b.price - a.price },
  nombre: { label: 'Nombre A-Z', fn: (a, b) => a.name.localeCompare(b.name) },
}

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function Catalog() {
  const { products, loading, error } = useProducts()
  const [params, setParams] = useSearchParams()
  const category = params.get('categoria') || ''
  const q = params.get('q') || ''
  const sort = SORTS[params.get('orden')] ? params.get('orden') : 'nuevos'

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const term = normalize(q.trim())
    return products
      .filter((p) => !category || p.category === category)
      .filter((p) => !term || normalize(`${p.brand || ''} ${p.name} ${p.description}`).includes(term))
      .sort(SORTS[sort].fn)
  }, [products, category, q, sort])

  return (
    <div className="container-x relative py-12 md:py-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_45%_70%_at_50%_0%,rgba(142,27,46,0.3),transparent_75%)]" />
      <div className="relative text-center">
        <p className="eyebrow">Colección</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-6xl">{category || 'Catálogo'}</h1>
        {!loading && (
          <p className="mt-3 text-sm text-pearl/50">
            {filtered.length} {filtered.length === 1 ? 'fragancia' : 'fragancias'}
          </p>
        )}
      </div>

      {/* Filtros */}
      <div className="relative mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
          {['', ...CATEGORIES].map((c) => (
            <button
              key={c || 'all'}
              onClick={() => setParam('categoria', c)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition ${
                category === c ? 'border-pearl bg-pearl text-night' : 'border-pearl/15 text-pearl/70 hover:border-pearl/50 hover:text-pearl'
              }`}
            >
              {c || 'Todos'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1 sm:w-64">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-pearl/40" />
            <input
              type="search"
              value={q}
              onChange={(e) => setParam('q', e.target.value)}
              placeholder="Buscar perfume…"
              className="field pl-11"
            />
          </label>
          <select value={sort} onChange={(e) => setParam('orden', e.target.value)} className="field appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23f3eee7%22%20stroke-opacity=%22.5%22%20stroke-width=%222%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:16px] bg-[right_1.1rem_center] bg-no-repeat pr-11 sm:w-60">
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k} className="bg-smoke">{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative mt-8">
        <ProductGrid
          products={filtered}
          loading={loading}
          error={error}
          empty="No encontramos perfumes con esos filtros."
        />
      </div>
    </div>
  )
}
