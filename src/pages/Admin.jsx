import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, CATEGORIES, DEMO_ADMIN_PASSWORD } from '../config'
import { getSession, login, logout } from '../lib/auth'
import { isDemo } from '../lib/supabase'
import { useProducts } from '../lib/useProducts'
import { deleteProduct, updateProductFields } from '../lib/products'
import { priceLabel } from '../lib/format'
import ProductImage from '../components/ProductImage'
import ProductForm from '../components/ProductForm'
import {
  SearchIcon, PlusIcon, PencilIcon, TrashIcon, LogoutIcon, ExternalIcon,
  EyeIcon, EyeOffIcon, StarIcon, BoxIcon,
} from '../components/Icons'

export default function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    getSession().then(setSession)
  }, [])

  if (session === undefined) return <div className="min-h-screen bg-night" />
  if (!session) return <LoginForm onLogin={() => getSession().then(setSession)} />
  return <Dashboard onLogout={async () => { await logout(); setSession(null) }} />
}

/* ------------------------------------------------------------------ */
/*  Login — mismo estilo oscuro de la tienda                           */
/* ------------------------------------------------------------------ */
function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      onLogin()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night px-4 text-pearl">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-wine/30 blur-[120px]" />
      <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-[0.04]" />

      <form onSubmit={submit} className="animate-fade-up relative w-full max-w-sm rounded-3xl border border-pearl/10 bg-smoke/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <img src={BRAND.logo} alt={BRAND.name} className="mx-auto h-20 w-20 rounded-full object-cover ring-1 ring-champagne/40 ring-offset-4 ring-offset-smoke" />
        <p className="eyebrow mt-7 text-center">Panel privado</p>
        <h1 className="mt-2 text-center font-serif text-3xl">{BRAND.name}</h1>

        {isDemo && (
          <p className="mt-6 rounded-xl border border-champagne/20 bg-champagne/10 p-3 text-center text-xs text-champagne">
            Modo demo · contraseña <b>{DEMO_ADMIN_PASSWORD}</b>
          </p>
        )}

        <div className="mt-8 space-y-3">
          {!isDemo && (
            <input
              type="email" required autoComplete="email" placeholder="Correo"
              aria-label="Correo" className="field" value={email} onChange={(e) => setEmail(e.target.value)}
            />
          )}
          <input
            type="password" required autoComplete="current-password" placeholder="Contraseña"
            aria-label="Contraseña" className="field" value={password} onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="mt-4 text-center text-sm text-wine-light">{error}</p>}

        <button disabled={busy} className="btn-light mt-6 w-full">{busy ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="mt-6 block text-center text-xs text-pearl/40 transition hover:text-champagne">
          ← Volver a la tienda
        </Link>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Panel                                                              */
/* ------------------------------------------------------------------ */
const STATUS_FILTERS = [
  { id: '', label: 'Todos', Icon: BoxIcon, test: () => true },
  { id: 'visible', label: 'Visibles', Icon: EyeIcon, test: (p) => p.active },
  { id: 'hidden', label: 'Ocultos', Icon: EyeOffIcon, test: (p) => !p.active },
  { id: 'featured', label: 'Destacados', Icon: StarIcon, test: (p) => p.featured },
]

function Dashboard({ onLogout }) {
  const { products, loading, error, reload } = useProducts({ includeHidden: true })
  const [editing, setEditing] = useState(null) // null = cerrado, {} = nuevo, producto = editar
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState({}) // { [id-campo]: true } mientras se guarda un interruptor
  const [toast, setToast] = useState('')

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const counts = useMemo(
    () => Object.fromEntries(STATUS_FILTERS.map((f) => [f.id, products.filter(f.test).length])),
    [products],
  )

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    const test = STATUS_FILTERS.find((f) => f.id === status).test
    return products
      .filter(test)
      .filter((p) => !category || p.category === category)
      .filter((p) => !term || `${p.brand || ''} ${p.name}`.toLowerCase().includes(term))
  }, [products, q, category, status])

  const remove = async (p) => {
    if (!confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) return
    try {
      await deleteProduct(p.id)
      await reload()
      notify('Perfume eliminado')
    } catch (e) {
      alert(e.message)
    }
  }

  const toggle = async (p, field) => {
    const key = `${p.id}-${field}`
    setPending((s) => ({ ...s, [key]: true }))
    try {
      await updateProductFields(p.id, { [field]: !p[field] })
      await reload()
    } catch (e) {
      alert(e.message)
    } finally {
      setPending((s) => ({ ...s, [key]: false }))
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 bg-night text-pearl shadow-lg shadow-night/10">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={BRAND.logo} alt="" className="h-9 w-9 rounded-full object-cover ring-1 ring-champagne/40" />
            <div className="leading-tight">
              <p className="font-serif text-base">{BRAND.name}</p>
              <p className="text-[10px] tracking-[0.25em] text-champagne uppercase">Administración</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <Link to="/" target="_blank" className="flex items-center gap-2 rounded-full px-3 py-2 text-pearl/70 transition hover:bg-pearl/10 hover:text-pearl">
              <ExternalIcon /> <span className="hidden sm:inline">Ver tienda</span>
            </Link>
            <button onClick={onLogout} className="flex items-center gap-2 rounded-full px-3 py-2 text-pearl/70 transition hover:bg-pearl/10 hover:text-pearl">
              <LogoutIcon /> <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-x py-8 sm:py-10">
        {isDemo && (
          <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Modo demo: los cambios se guardan solo en este navegador. Conecta Supabase (ver README) para publicarlos.
          </p>
        )}

        {/* Título */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-gold uppercase">Catálogo</p>
            <h1 className="mt-1 font-serif text-4xl">Perfumes</h1>
          </div>
          <button onClick={() => setEditing({})} className="btn-dark rounded-full px-6 shadow-lg shadow-ink/10">
            <PlusIcon /> Agregar perfume
          </button>
        </div>

        {/* Resumen / filtros por estado */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATUS_FILTERS.map(({ id, label, Icon }) => {
            const on = status === id
            return (
              <button
                key={id || 'all'}
                onClick={() => setStatus(id)}
                aria-pressed={on}
                className={`group flex items-center justify-between rounded-2xl p-4 text-left transition sm:p-5 ${
                  on ? 'bg-ink text-cream shadow-xl shadow-ink/15' : 'bg-white ring-1 ring-ink/5 hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div>
                  <p className={`text-xs ${on ? 'text-cream/60' : 'text-ink/50'}`}>{label}</p>
                  <p className="mt-1 font-serif text-3xl">{loading ? '—' : counts[id]}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${on ? 'bg-gold text-ink' : 'bg-sand/70 text-gold'}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </button>
            )
          })}
        </div>

        {/* Búsqueda y categorías */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-ink/5 md:flex-row md:items-center">
          <label className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por marca o nombre…"
              className="w-full rounded-full bg-cream py-2.5 pr-4 pl-10 text-sm outline-none transition focus:ring-2 focus:ring-gold/40"
            />
          </label>
          <div className="flex gap-1 overflow-x-auto">
            {['', ...CATEGORIES].map((c) => (
              <button
                key={c || 'all'}
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                  category === c ? 'bg-ink text-cream' : 'text-ink/60 hover:bg-cream hover:text-ink'
                }`}
              >
                {c || 'Todas'}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {/* Lista */}
        <ul className="mt-6 space-y-3">
          {loading && [0, 1, 2].map((i) => (
            <li key={i} className="h-24 animate-pulse rounded-2xl bg-white ring-1 ring-ink/5" />
          ))}

          {!loading && filtered.map((p) => (
            <li
              key={p.id}
              className={`flex flex-col gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/5 transition hover:shadow-md sm:flex-row sm:items-center sm:pr-5 ${
                p.active ? '' : 'opacity-70'
              }`}
            >
              <button onClick={() => setEditing(p)} className="flex min-w-0 flex-1 items-center gap-4 text-left" title="Editar">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand/50">
                  <ProductImage product={p} className="[&_svg]:h-8 [&_svg]:w-8" />
                  {p.featured && (
                    <span className="absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-white shadow">
                      <StarIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  {p.brand && <p className="truncate text-[11px] font-semibold tracking-[0.15em] text-gold uppercase">{p.brand}</p>}
                  <p className="truncate font-serif text-lg leading-snug">{p.name}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink/50">
                    <span className="rounded-full bg-cream px-2.5 py-0.5 text-ink/70">{p.category}</span>
                    <span>{priceLabel(p)}</span>
                    {!p.active && <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-ink/70">Oculto</span>}
                  </div>
                </div>
              </button>

              <div className="flex items-center justify-between gap-5 border-t border-ink/5 pt-3 sm:border-0 sm:pt-0">
                <div className="flex gap-5">
                  <Switch label="Visible" checked={p.active} busy={pending[`${p.id}-active`]} onChange={() => toggle(p, 'active')} />
                  <Switch label="Destacado" checked={p.featured} busy={pending[`${p.id}-featured`]} onChange={() => toggle(p, 'featured')} />
                </div>
                <div className="flex gap-1">
                  <IconButton label="Editar" onClick={() => setEditing(p)} className="hover:bg-ink hover:text-cream">
                    <PencilIcon />
                  </IconButton>
                  <IconButton label="Eliminar" onClick={() => remove(p)} className="hover:bg-red-50 hover:text-red-700">
                    <TrashIcon />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}

          {!loading && !filtered.length && (
            <li className="rounded-2xl border-2 border-dashed border-ink/10 p-12 text-center">
              <p className="font-serif text-xl">{products.length ? 'Sin resultados' : 'Aún no hay perfumes'}</p>
              <p className="mt-1 text-sm text-ink/50">
                {products.length ? 'Prueba con otra búsqueda o filtro.' : 'Agrega el primero para que aparezca en la tienda.'}
              </p>
              {!products.length && (
                <button onClick={() => setEditing({})} className="btn-dark mt-5 rounded-full px-6"><PlusIcon /> Agregar perfume</button>
              )}
            </li>
          )}
        </ul>
      </main>

      {editing && (
        <ProductForm
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            const isNew = !editing.id
            setEditing(null)
            await reload()
            notify(isNew ? 'Perfume agregado' : 'Cambios guardados')
          }}
        />
      )}

      {toast && (
        <div role="status" className="animate-fade-up fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-cream shadow-xl">
          <span className="h-2 w-2 rounded-full bg-gold" /> {toast}
        </div>
      )}
    </div>
  )
}

function Switch({ label, checked, busy, onChange }) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} disabled={busy} onClick={onChange}
      className="flex items-center gap-2 text-xs text-ink/60 disabled:opacity-50"
    >
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-gold' : 'bg-ink/15'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

function IconButton({ label, onClick, className = '', children }) {
  return (
    <button
      type="button" onClick={onClick} aria-label={label} title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full text-ink/50 transition ${className}`}
    >
      {children}
    </button>
  )
}
