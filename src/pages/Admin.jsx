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
import { SearchIcon } from '../components/Icons'

export default function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    getSession().then(setSession)
  }, [])

  if (session === undefined) return null
  if (!session) return <LoginForm onLogin={() => getSession().then(setSession)} />
  return <Dashboard onLogout={async () => { await logout(); setSession(null) }} />
}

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
    <div className="flex min-h-screen items-center justify-center bg-sand px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white p-8 shadow-sm">
        <img src={BRAND.logo} alt={BRAND.name} className="mx-auto h-16 w-16 rounded-full object-cover" />
        <h1 className="mt-6 text-center font-serif text-2xl">Panel de administración</h1>

        {isDemo && (
          <p className="mt-4 bg-amber-50 p-3 text-xs text-amber-800">
            Modo demo: contraseña <b>{DEMO_ADMIN_PASSWORD}</b>
          </p>
        )}

        <div className="mt-6 space-y-4">
          {!isDemo && (
            <div>
              <label className="label" htmlFor="email">Correo</label>
              <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label" htmlFor="pass">Contraseña</label>
            <input id="pass" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <button disabled={busy} className="btn-dark mt-6 w-full">{busy ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="mt-4 block text-center text-xs text-ink/50 hover:text-gold">← Volver a la tienda</Link>
      </form>
    </div>
  )
}

function Dashboard({ onLogout }) {
  const { products, loading, error, reload } = useProducts({ includeHidden: true })
  const [editing, setEditing] = useState(null) // null = cerrado, {} = nuevo, producto = editar
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [toast, setToast] = useState('')

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return products
      .filter((p) => !category || p.category === category)
      .filter((p) => !term || `${p.brand || ''} ${p.name}`.toLowerCase().includes(term))
  }, [products, q, category])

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
    try {
      await updateProductFields(p.id, { [field]: !p[field] })
      await reload()
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <div className="min-h-screen bg-sand/50">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={BRAND.logo} alt="" className="h-9" />
            <span className="hidden text-xs tracking-[0.2em] text-ink/60 uppercase sm:inline">Administración</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/" target="_blank" className="hover:text-gold">Ver tienda ↗</Link>
            <button onClick={onLogout} className="hover:text-gold">Salir</button>
          </div>
        </div>
      </header>

      <div className="container-x py-8">
        {isDemo && (
          <p className="mb-6 bg-amber-50 p-3 text-xs text-amber-800">
            Modo demo: los cambios se guardan solo en este navegador. Conecta Supabase (ver README) para publicarlos.
          </p>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl">Perfumes</h1>
            <p className="text-sm text-ink/50">{products.length} en total</p>
          </div>
          <button onClick={() => setEditing({})} className="btn-dark">+ Agregar perfume</button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre…" className="input pl-9" />
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input sm:w-48">
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {error && <p className="mt-6 text-sm text-red-700">{error}</p>}
        {loading && <p className="mt-6 text-sm text-ink/50">Cargando…</p>}

        <ul className="mt-6 space-y-3">
          {filtered.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 bg-white p-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden">
                  <ProductImage product={p} className="[&_svg]:h-8 [&_svg]:w-8" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg">{p.name}</p>
                  <p className="text-xs text-ink/50">{[p.brand, p.category].filter(Boolean).join(' · ')} · {priceLabel(p)}</p>
                  <div className="mt-1 flex gap-2">
                    {!p.active && <span className="bg-ink/10 px-2 py-0.5 text-[10px] uppercase">Oculto</span>}
                    {p.featured && <span className="bg-gold/15 px-2 py-0.5 text-[10px] text-gold uppercase">Destacado</span>}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button onClick={() => toggle(p, 'active')} className="border border-ink/20 px-3 py-2 hover:border-ink">
                  {p.active ? 'Ocultar' : 'Mostrar'}
                </button>
                <button onClick={() => toggle(p, 'featured')} className="border border-ink/20 px-3 py-2 hover:border-ink">
                  {p.featured ? 'Quitar destacado' : 'Destacar'}
                </button>
                <button onClick={() => setEditing(p)} className="bg-ink px-4 py-2 text-cream hover:bg-gold">Editar</button>
                <button onClick={() => remove(p)} className="px-3 py-2 text-red-700 hover:bg-red-50">Eliminar</button>
              </div>
            </li>
          ))}
          {!loading && !filtered.length && (
            <li className="bg-white p-10 text-center text-sm text-ink/50">No hay perfumes. Agrega el primero.</li>
          )}
        </ul>
      </div>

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
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-ink px-5 py-3 text-sm text-cream shadow-lg">{toast}</div>
      )}
    </div>
  )
}
