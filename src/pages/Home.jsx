import { Link } from 'react-router-dom'
import { BRAND } from '../config'
import { useProducts } from '../lib/useProducts'
import { formatPrice, getSizes } from '../lib/format'
import ProductGrid from '../components/ProductGrid'
import ProductImage from '../components/ProductImage'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from '../components/Icons'

const SIZE_INFO = {
  3: ['Para probar', 'Descubre una fragancia nueva antes de decidirte.'],
  5: ['Para llevar', 'Ideal para tu bolso o mochila, te acompaña a todas partes.'],
  10: ['Para disfrutar', 'Tu favorito para el día a día, con el mejor precio por ml.'],
}

export default function Home() {
  const { products, loading, error } = useProducts()
  const featured = products.filter((p) => p.featured)
  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))]
  const hero = (featured.length >= 3 ? featured : products).slice(0, 3)
  const topFeatured = featured.slice(0, 4)
  // El catálogo de la portada muestra primero los que no salen en Destacados
  const rest = [...products.filter((p) => !topFeatured.includes(p)), ...topFeatured].slice(0, 8)

  // Precio más bajo por tamaño (para la sección "Elige tu tamaño")
  const minBySize = {}
  products.forEach((p) =>
    getSizes(p).forEach((s) => {
      if (minBySize[s.ml] === undefined || s.price < minBySize[s.ml]) minBySize[s.ml] = s.price
    }),
  )
  const sizeCards = Object.keys(minBySize).map(Number).sort((a, b) => a - b)
  const minPrice = sizeCards.length ? minBySize[sizeCards[0]] : null

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_80%_20%,rgba(142,27,46,0.45),transparent_70%),radial-gradient(ellipse_40%_45%_at_0%_100%,rgba(217,188,140,0.08),transparent_70%)]" />
          <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
        </div>

        <div className="container-x relative grid items-center gap-14 pt-12 pb-20 md:pt-20 lg:min-h-[min(calc(100vh-7rem),52rem)] lg:grid-cols-[1.1fr_1fr] lg:py-16">
          <div className="animate-fade-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-pearl/10 bg-pearl/[0.04] px-4 py-1.5 text-[11px] font-medium tracking-[0.2em] text-pearl/80 uppercase backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-champagne" /> Perfumes de diseñador
            </span>
            <h1 className="mt-6 font-serif text-[2.9rem] leading-[1.02] tracking-tight sm:text-7xl xl:text-8xl">
              Fragancias que <em className="text-gradient pr-2 font-normal">dejan huella</em>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-pearl/60 lg:mx-0">
              Las marcas que te gustan en <b className="font-semibold text-pearl">3, 5 y 10 ml</b>. Prueba más, gasta menos y pide en segundos por WhatsApp.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/catalogo" className="btn-light">
                Ver catálogo <span aria-hidden>→</span>
              </Link>
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn-ghost">
                <WhatsAppIcon /> Escríbenos
              </a>
            </div>

            <dl className="mx-auto mt-12 grid max-w-md grid-cols-3 divide-x divide-pearl/10 border-t border-pearl/10 pt-6 lg:mx-0">
              {[
                [products.length || '—', 'Fragancias'],
                [brands.length || '—', 'Marcas'],
                [minPrice ? formatPrice(minPrice) : '—', 'Desde'],
              ].map(([v, l]) => (
                <div key={l} className="px-3 first:pl-0">
                  <dt className="text-[10px] tracking-[0.25em] text-pearl/40 uppercase">{l}</dt>
                  <dd className="mt-1 font-serif text-xl sm:text-2xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Collage */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-lg sm:block">
            {hero[0] && (
              <Link
                to={`/producto/${hero[0].id}`}
                className="animate-fade-up absolute inset-[8%_14%_8%_14%] overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-pearl/10 [animation-delay:150ms]"
              >
                <ProductImage product={hero[0]} className="transition duration-700 hover:scale-105" />
              </Link>
            )}
            {hero[1] && (
              <Link
                to={`/producto/${hero[1].id}`}
                className="animate-fade-up absolute top-0 left-0 w-[34%] -rotate-6 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-pearl/15 transition hover:rotate-0 [animation-delay:300ms]"
              >
                <div className="aspect-square"><ProductImage product={hero[1]} /></div>
              </Link>
            )}
            {hero[2] && (
              <Link
                to={`/producto/${hero[2].id}`}
                className="animate-fade-up absolute right-0 bottom-[6%] w-[36%] rotate-6 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-pearl/15 transition hover:rotate-0 [animation-delay:450ms]"
              >
                <div className="aspect-square"><ProductImage product={hero[2]} /></div>
              </Link>
            )}
            {hero[0] && (
              <div className="animate-fade-up absolute bottom-0 left-[4%] rounded-2xl border border-pearl/10 bg-night/70 px-5 py-3.5 backdrop-blur-xl [animation-delay:600ms]">
                <p className="text-[10px] tracking-[0.25em] text-champagne uppercase">{hero[0].brand}</p>
                <p className="font-serif text-lg">{hero[0].name}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Marcas (marquee) ---------- */}
      {brands.length > 0 && (
        <div className="relative overflow-hidden border-y border-pearl/10 bg-coal py-6 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="flex w-max animate-marquee gap-14 pr-14 hover:[animation-play-state:paused]">
            {[...brands, ...brands, ...brands, ...brands].map((b, i) => (
              <Link
                key={i}
                to={`/catalogo?q=${encodeURIComponent(b)}`}
                className="font-serif text-xl whitespace-nowrap text-pearl/40 italic transition hover:text-champagne sm:text-2xl"
                aria-hidden={i >= brands.length || undefined}
                tabIndex={i >= brands.length ? -1 : undefined}
              >
                {b}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Destacados ---------- */}
      {(loading || featured.length > 0) && (
        <section className="container-x py-20 md:py-28">
          <SectionTitle eyebrow="Lo más pedido" title="Destacados" link={{ to: '/catalogo', label: 'Ver todo' }} />
          <ProductGrid products={topFeatured} loading={loading} error={error} />
        </section>
      )}

      {/* ---------- Tamaños ---------- */}
      {sizeCards.length > 0 && (
        <section className="relative overflow-hidden bg-coal py-20 md:py-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_55%_at_50%_50%,rgba(142,27,46,0.25),transparent_75%)]" />
          <div className="container-x relative">
            <div className="mx-auto max-w-xl text-center">
              <p className="eyebrow">Tú eliges</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Elige tu tamaño</h2>
              <p className="mt-4 text-pearl/60">Cada fragancia viene en distintos tamaños, para que pruebes sin comprometerte con un frasco completo.</p>
            </div>
            <div className="mt-14 grid gap-4 sm:grid-cols-3">
              {sizeCards.map((ml, i) => {
                const [title, text] = SIZE_INFO[ml] || ['', '']
                return (
                  <div
                    key={ml}
                    className={`group relative overflow-hidden rounded-3xl border p-8 transition duration-500 hover:-translate-y-1 ${
                      i === 1 ? 'border-champagne/40 bg-linear-to-b from-wine/40 to-smoke' : 'border-pearl/10 bg-smoke/80'
                    }`}
                  >
                    <p className="font-serif text-7xl leading-none">
                      {ml}
                      <span className="ml-1 font-sans text-xl text-pearl/50">ml</span>
                    </p>
                    {title && <p className="mt-8 text-xs font-semibold tracking-[0.25em] text-champagne uppercase">{title}</p>}
                    {text && <p className="mt-2 text-sm text-pearl/60">{text}</p>}
                    <p className="mt-6 border-t border-pearl/10 pt-5 text-sm text-pearl/50">
                      Desde <span className="font-serif text-2xl text-pearl">{formatPrice(minBySize[ml])}</span>
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Catálogo ---------- */}
      <section className="container-x py-20 md:py-28">
        <SectionTitle eyebrow="Colección" title="Todo el catálogo" />
        <ProductGrid products={rest} loading={loading} error={error} />
        {products.length > 8 && (
          <div className="mt-12 text-center">
            <Link to="/catalogo" className="btn-ghost">Ver los {products.length} perfumes <span aria-hidden>→</span></Link>
          </div>
        )}
      </section>

      {/* ---------- Cómo comprar ---------- */}
      <section className="container-x pb-20 md:pb-28">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['01', 'Elige tu perfume', 'Explora el catálogo y escoge el tamaño que prefieras.'],
            ['02', 'Pide por WhatsApp', 'Presiona “Pedir” y el mensaje se arma solo con tu perfume.'],
            ['03', 'Recíbelo', 'Coordinamos pago y envío contigo. Despachamos a todo Chile.'],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-3xl border border-pearl/10 bg-pearl/[0.02] p-8">
              <span className="font-serif text-5xl text-pearl/15">{n}</span>
              <h3 className="mt-6 font-serif text-2xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pearl/55">{d}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-4 overflow-hidden rounded-3xl bg-linear-to-br from-wine via-[#5e1020] to-night p-10 text-center md:p-16">
          <div className="grain pointer-events-none absolute inset-0 opacity-10 mix-blend-overlay" />
          <img src={BRAND.logo} alt="" className="relative mx-auto h-16 w-16 rounded-full ring-1 ring-pearl/20" />
          <h2 className="relative mt-6 font-serif text-3xl sm:text-5xl">¿Buscas otra fragancia?</h2>
          <p className="relative mx-auto mt-4 max-w-md text-pearl/70">Escríbenos y te ayudamos a encontrar tu perfume ideal.</p>
          <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn-pill relative mt-8 bg-wsp text-white hover:brightness-110">
            <WhatsAppIcon /> Hablar por WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}

function SectionTitle({ eyebrow, title, link }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-serif text-4xl sm:text-5xl">{title}</h2>
      </div>
      {link && (
        <Link to={link.to} className="shrink-0 border-b border-pearl/30 pb-1 text-xs font-semibold tracking-[0.2em] uppercase transition hover:border-champagne hover:text-champagne">
          {link.label} →
        </Link>
      )}
    </div>
  )
}
