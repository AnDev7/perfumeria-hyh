import { Link } from 'react-router-dom'
import { getSizes, priceLabel } from '../lib/format'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './Icons'
import ProductImage from './ProductImage'

export default function ProductCard({ product }) {
  const sizes = getSizes(product)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-pearl/[0.07] bg-smoke transition duration-500 hover:-translate-y-1 hover:border-champagne/30 hover:shadow-[0_20px_60px_-20px_rgba(142,27,46,0.55)]">
      <Link to={`/producto/${product.id}`} className="relative block aspect-square overflow-hidden">
        <ProductImage product={product} className="transition duration-700 group-hover:scale-110" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-smoke to-transparent" />
        {product.featured && (
          <span className="absolute top-3 left-3 rounded-full bg-night/70 px-2.5 py-1 text-[9px] font-semibold tracking-[0.2em] text-champagne uppercase backdrop-blur">
            Top
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-4 pt-1 pb-4 sm:px-5 sm:pb-5">
        <p className="truncate text-[10px] font-semibold tracking-[0.25em] text-champagne/90 uppercase">
          {product.brand || product.category}
        </p>
        <Link to={`/producto/${product.id}`} className="mt-1.5">
          <h3 className="line-clamp-2 font-serif text-base leading-snug transition group-hover:text-champagne sm:text-lg">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2">
            <p className="text-sm font-semibold sm:text-base">{priceLabel(product)}</p>
            {sizes.length > 1 && (
              <div className="hidden gap-1 sm:flex">
                {sizes.map((s) => (
                  <span key={s.ml} className="rounded-full border border-pearl/15 px-2 py-0.5 text-[10px] text-pearl/60">
                    {s.ml}ml
                  </span>
                ))}
              </div>
            )}
          </div>
          <a
            href={whatsappLink(product)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-pearl/15 py-2.5 text-[11px] font-semibold tracking-[0.15em] uppercase transition hover:border-wsp hover:bg-wsp hover:text-white"
          >
            <WhatsAppIcon /> Pedir
          </a>
        </div>
      </div>
    </article>
  )
}
