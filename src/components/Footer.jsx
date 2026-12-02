import { Link } from 'react-router-dom'
import { BRAND, CATEGORIES } from '../config'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon, InstagramIcon, TikTokIcon, FacebookIcon } from './Icons'
import { Logo } from './Header'

const YEAR = new Date().getFullYear()

// Solo se muestran las redes que tengan enlace en src/config.js
const SOCIALS = [
  { name: 'Instagram', url: BRAND.instagram, Icon: InstagramIcon },
  { name: 'TikTok', url: BRAND.tiktok, Icon: TikTokIcon },
  { name: 'Facebook', url: BRAND.facebook, Icon: FacebookIcon },
].filter((s) => s.url)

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
          {SOCIALS.length > 0 && (
            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ name, url, Icon }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${BRAND.name} en ${name}`}
                  title={name}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-pearl/15 text-pearl/70 transition hover:-translate-y-0.5 hover:border-champagne hover:text-champagne"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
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
