import { Link } from 'react-router-dom'
import { BRAND, CATEGORIES } from '../config'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './Icons'
import { Logo } from './Header'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-pearl/10 bg-coal">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-pearl/50">
            {BRAND.tagline}. Perfumes de diseñador en 3, 5 y 10 ml, con envíos a todo Chile.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-5">Catálogo</p>
          <ul className="space-y-3 text-sm text-pearl/60">
            <li><Link to="/catalogo" className="transition hover:text-pearl">Todos los perfumes</Link></li>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link to={`/catalogo?categoria=${encodeURIComponent(c)}`} className="transition hover:text-pearl">{c}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-5">Contacto</p>
          <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn-pill bg-wsp text-white hover:brightness-110">
            <WhatsAppIcon /> Escríbenos
          </a>
          <p className="mt-5 text-sm">
            <a href={BRAND.instagram} target="_blank" rel="noreferrer" className="text-pearl/60 transition hover:text-pearl">
              Instagram ↗
            </a>
          </p>
        </div>
      </div>

      <p
        aria-hidden
        className="pointer-events-none -mb-[0.22em] text-center font-serif text-[22vw] leading-none text-pearl/[0.03] select-none"
      >
        H&amp;H
      </p>
      <div className="relative border-t border-pearl/10 py-6 text-center text-xs text-pearl/35">
        © {YEAR} {BRAND.name}. Todos los derechos reservados.
      </div>
    </footer>
  )
}
