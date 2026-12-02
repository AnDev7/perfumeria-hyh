import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct } from '../lib/products'
import { formatPrice, fullName, getSizes } from '../lib/format'
import { whatsappLink } from '../lib/whatsapp'
import { BRAND } from '../config'
import ProductImage from '../components/ProductImage'
import { WhatsAppIcon } from '../components/Icons'

export default function ProductDetail() {
  const { id } = useParams()
  const [result, setResult] = useState({ id: null, product: undefined })
  // undefined = cargando, null = no existe
  const product = result.id === id ? result.product : undefined
  const [picked, setPicked] = useState({ id: null, ml: null })
  const sizes = product ? getSizes(product) : []
  const size = sizes.find((s) => picked.id === id && s.ml === picked.ml) || sizes[0]

  useEffect(() => {
    let alive = true
    getProduct(id)
      .then((p) => alive && setResult({ id, product: p }))
      .catch(() => alive && setResult({ id, product: null }))
    return () => {
      alive = false
    }
  }, [id])

  useEffect(() => {
    if (product) document.title = `${fullName(product)} | ${BRAND.name}`
    return () => {
      document.title = BRAND.name
    }
  }, [product])

  if (product === undefined) {
    return (
      <div className="container-x grid gap-10 py-10 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-smoke" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded-full bg-smoke" />
          <div className="h-5 w-1/3 animate-pulse rounded-full bg-smoke" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-x py-20 text-center">
        <p className="font-serif text-4xl">Perfume no encontrado</p>
        <Link to="/catalogo" className="btn-ghost mt-8">Volver al catálogo</Link>
      </div>
    )
  }

  return (
    <div className="container-x relative py-8 md:py-14">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_50%_at_20%_30%,rgba(142,27,46,0.3),transparent_75%)]" />
      <nav className="relative mb-8 text-xs tracking-wide text-pearl/45">
        <Link to="/" className="hover:text-champagne">Inicio</Link> <span className="mx-1.5">/</span>
        <Link to={`/catalogo?categoria=${encodeURIComponent(product.category)}`} className="hover:text-champagne">
          {product.category}
        </Link>
        <span className="mx-1.5">/</span> <span className="text-pearl/80">{product.name}</span>
      </nav>

      <div className="relative grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="aspect-square self-start overflow-hidden rounded-3xl ring-1 ring-pearl/10 md:sticky md:top-28">
          <ProductImage product={product} />
        </div>

        <div className="flex flex-col md:py-6">
          <p className="eyebrow">{product.brand || product.category}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <div className="mt-5 flex items-center gap-3">
            <p className="font-serif text-3xl">{formatPrice(size ? size.price : product.price)}</p>
            {size && <span className="rounded-full bg-pearl/10 px-3 py-1 text-xs text-pearl/70">{size.ml} ml</span>}
          </div>

          {sizes.length > 0 && (
            <div className="mt-8">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.25em] text-pearl/50 uppercase">Elige el tamaño</p>
              <div className="grid grid-cols-3 gap-2 sm:max-w-md">
                {sizes.map((s) => (
                  <button
                    key={s.ml}
                    type="button"
                    onClick={() => setPicked({ id, ml: s.ml })}
                    aria-pressed={s.ml === size.ml}
                    className={`relative rounded-2xl border px-4 py-3.5 text-left transition ${
                      s.ml === size.ml
                        ? 'border-wine-light bg-linear-to-br from-wine/70 to-wine/20 shadow-[0_8px_30px_-8px_rgba(184,50,74,0.7)]'
                        : 'border-pearl/15 hover:border-wine-light/60 hover:bg-wine/10'
                    }`}
                  >
                    {s.ml === size.ml && (
                      <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-pearl text-wine">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3 w-3" aria-hidden="true">
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                      </span>
                    )}
                    <span className="block font-serif text-2xl">{s.ml}<span className={`ml-0.5 font-sans text-xs ${s.ml === size.ml ? 'text-pearl/80' : 'text-pearl/50'}`}>ml</span></span>
                    <span className={`mt-0.5 block text-xs ${s.ml === size.ml ? 'font-semibold text-pearl' : 'text-pearl/50'}`}>{formatPrice(s.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {product.description && (
            <>
              <div className="my-8 h-px bg-pearl/10" />
              <p className="text-sm leading-relaxed whitespace-pre-line text-pearl/70">{product.description}</p>
            </>
          )}

          <a
            href={whatsappLink(product, size)}
            target="_blank"
            rel="noreferrer"
            className="btn-pill mt-10 w-full bg-wsp py-4 text-sm text-white shadow-[0_10px_40px_-10px_rgba(31,168,85,0.6)] hover:brightness-110 sm:max-w-md"
          >
            <WhatsAppIcon className="h-5 w-5" /> Pedir por WhatsApp
          </a>
          <p className="mt-3 text-xs text-pearl/45">Te responderemos para coordinar pago y envío.</p>

          <ul className="mt-10 grid gap-3 border-t border-pearl/10 pt-8 text-sm text-pearl/65 sm:grid-cols-3">
            {['Envíos a todo Chile', 'Atención directa', 'Pago coordinado'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-champagne" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
