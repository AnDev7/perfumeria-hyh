import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BRAND, CATEGORIES } from '../config'
import { whatsappLink } from '../lib/whatsapp'
import { CloseIcon, MenuIcon, SearchIcon, WhatsAppIcon } from './Icons'

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Catálogo' },
  ...CATEGORIES.map((c) => ({ to: `/catalogo?categoria=${encodeURIComponent(c)}`, label: c })),
]

export function Logo({ className = '' }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <img src={BRAND.logo} alt="" className="h-10 w-10 rounded-full object-cover ring-1 ring-champagne/30 md:h-11 md:w-11" />
      <span className="leading-none">
        <span className="block font-serif text-lg tracking-wide md:text-xl">H&amp;H</span>
        <span className="block text-[9px] font-semibold tracking-[0.4em] text-champagne uppercase">Perfumería</span>
      </span>
    </span>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (to) => {
    const [path, query] = to.split('?')
    if (location.pathname !== path) return false
    return (query || '') === location.search.replace(/^\?/, '')
  }

  return (
    <>
      <div className="bg-wine py-2 text-center text-[10px] font-semibold tracking-[0.3em] text-pearl uppercase sm:text-[11px]">
        {BRAND.announcement}
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? 'border-b border-pearl/10 bg-night/75 backdrop-blur-xl' : 'border-b border-transparent bg-night'
        }`}
      >
        <div className="container-x flex h-18 items-center justify-between gap-4 md:h-20">
          <button className="-ml-1 p-1 md:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <MenuIcon />
          </button>

          <Link to="/" aria-label={BRAND.name}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-pearl/10 bg-pearl/[0.03] p-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={`rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition ${
                  isActive(l.to) ? 'bg-pearl text-night' : 'text-pearl/70 hover:text-pearl'
                }`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/catalogo" className="rounded-full p-2.5 text-pearl/80 transition hover:bg-pearl/10 hover:text-pearl" aria-label="Buscar">
              <SearchIcon />
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full bg-wsp px-4 py-2.5 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition hover:brightness-110 lg:flex"
            >
              <WhatsAppIcon /> Pedir
            </a>
          </div>
        </div>
      </header>

      {/* Menú móvil */}
      <div
        className={`fixed inset-0 z-50 bg-night/60 backdrop-blur-sm transition-opacity md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setOpen(false)}
      />
      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-r border-pearl/10 bg-coal p-6 text-pearl transition-transform duration-300 md:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <Logo />
          <button onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <CloseIcon />
          </button>
        </div>
        <nav className="flex flex-col">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`border-b border-pearl/10 py-4 font-serif text-2xl transition ${isActive(l.to) ? 'text-champagne' : 'hover:text-champagne'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn-pill mt-auto bg-wsp text-white">
          <WhatsAppIcon /> Pedir por WhatsApp
        </a>
      </aside>
    </>
  )
}
