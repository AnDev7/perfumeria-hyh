import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from '../config'
import { saveProduct } from '../lib/products'
import { CloseIcon, BottleIcon } from './Icons'
import { DEFAULT_POS, normalizePos, imagePosStyle } from '../lib/imagePos'

const DEFAULT_SIZES = [{ ml: 3, price: '' }, { ml: 5, price: '' }, { ml: 10, price: '' }]
const EMPTY = { brand: '', name: '', description: '', price: '', sizes: DEFAULT_SIZES, category: CATEGORIES[0], featured: false, active: true, image_url: '', image_pos: DEFAULT_POS }

export default function ProductForm({ product, onClose, onSaved }) {
  const [form, setForm] = useState(() => {
    const f = { ...EMPTY, ...product }
    f.image_pos = normalizePos(product.image_pos)
    // Productos antiguos con un solo precio: se convierten en un tamaño editable.
    if (!f.sizes?.length) f.sizes = product.id ? [{ ml: '', price: f.price }] : DEFAULT_SIZES
    return f
  })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(product.image_url || '')
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const frameRef = useRef(null)
  const dragRef = useRef(null)
  const isNew = !product.id
  const pos = form.image_pos
  const setPos = (p) => setForm((f) => ({ ...f, image_pos: normalizePos({ ...f.image_pos, ...p }) }))

  // Arrastrar la imagen para encuadrarla (mouse y táctil).
  const startPan = (e) => {
    if (!preview || e.button > 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const box = frameRef.current.getBoundingClientRect()
    dragRef.current = { sx: e.clientX, sy: e.clientY, dx: pos.dx, dy: pos.dy, w: box.width, h: box.height }
  }
  const movePan = (e) => {
    const d = dragRef.current
    if (!d) return
    // La imagen sigue al cursor 1:1 (desplazamiento en % del cuadro).
    setPos({
      dx: d.dx + ((e.clientX - d.sx) / d.w) * 100,
      dy: d.dy + ((e.clientY - d.sy) / d.h) * 100,
    })
  }
  const endPan = () => { dragRef.current = null }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [busy, onClose])

  useEffect(() => () => preview.startsWith('blob:') && URL.revokeObjectURL(preview), [preview])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const pickFile = (f) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return setError('El archivo debe ser una imagen (JPG, PNG, WEBP).')
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setForm((prev) => ({ ...prev, image_pos: DEFAULT_POS }))
  }

  const setSize = (i, key) => (e) =>
    setForm((f) => ({ ...f, sizes: f.sizes.map((s, j) => (j === i ? { ...s, [key]: e.target.value } : s)) }))
  const addSize = () => setForm((f) => ({ ...f, sizes: [...f.sizes, { ml: '', price: '' }] }))
  const removeSize = (i) => setForm((f) => ({ ...f, sizes: f.sizes.filter((_, j) => j !== i) }))

  const removeImage = () => {
    setFile(null)
    setPreview('')
    setForm((f) => ({ ...f, image_url: '', image_pos: DEFAULT_POS }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('El nombre es obligatorio.')
    const filled = form.sizes.filter((s) => s.ml !== '' || s.price !== '')
    if (!filled.length) return setError('Agrega al menos un tamaño con su precio.')
    if (filled.some((s) => !(Number(s.ml) > 0) || s.price === '' || Number(s.price) < 0))
      return setError('Cada tamaño necesita ml (mayor a 0) y un precio válido.')
    if (new Set(filled.map((s) => Number(s.ml))).size !== filled.length) return setError('Hay tamaños repetidos.')
    setBusy(true)
    setError('')
    try {
      await saveProduct({ ...form, sizes: filled }, file)
      onSaved()
    } catch (err) {
      setError(err.message || 'No se pudo guardar.')
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-night/60 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form onSubmit={submit} className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <h2 className="font-serif text-xl">{isNew ? 'Agregar perfume' : 'Editar perfume'}</h2>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Cerrar" className="-mr-2 rounded-full p-2 text-ink/50 transition hover:bg-cream hover:text-ink"><CloseIcon className="h-5 w-5" /></button>
        </div>

        <div className="grid gap-6 overflow-y-auto p-6 sm:grid-cols-[220px_1fr]">
          {/* Imagen */}
          <div>
            <span className="label">Imagen</span>
            <div
              ref={frameRef}
              onClick={() => !preview && inputRef.current.click()}
              onPointerDown={startPan}
              onPointerMove={movePan}
              onPointerUp={endPan}
              onPointerCancel={endPan}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]) }}
              className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition select-none ${
                preview ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer'
              } ${dragging ? 'border-gold bg-gold/5' : 'border-ink/20 hover:border-gold'}`}
            >
              {preview ? (
                <>
                  <img src={preview} alt="" draggable={false} style={imagePosStyle(pos)} className="pointer-events-none h-full w-full object-cover" />
                  <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 bg-ink/60 px-2 py-1 text-[10px] whitespace-nowrap text-white">
                    Arrastra para mover
                  </span>
                </>
              ) : (
                <div className="p-4 text-center text-ink/40">
                  <BottleIcon className="mx-auto h-10 w-10" />
                  <p className="mt-2 text-xs">Arrastra una imagen o haz clic para subir</p>
                </div>
              )}
            </div>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickFile(e.target.files[0])} />
            {preview && (
              <div className="mt-3 flex items-center gap-2 text-xs">
                <label htmlFor="zoom" className="text-ink/60">Zoom</label>
                <input
                  id="zoom" type="range" min="1" max="3" step="0.05"
                  value={pos.zoom}
                  onChange={(e) => setPos({ zoom: e.target.value })}
                  className="flex-1 accent-gold"
                />
                <button type="button" onClick={() => setPos(DEFAULT_POS)} className="hover:text-gold">Centrar</button>
              </div>
            )}
            {preview && (
              <div className="mt-2 flex justify-between text-xs">
                <button type="button" onClick={() => inputRef.current.click()} className="hover:text-gold">Cambiar</button>
                <button type="button" onClick={removeImage} className="text-red-700">Quitar</button>
              </div>
            )}
          </div>

          {/* Datos */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="brand">Marca</label>
                <input id="brand" className="input" value={form.brand} onChange={set('brand')} placeholder="Ej: Christian Dior" autoFocus />
              </div>
              <div>
                <label className="label" htmlFor="category">Categoría</label>
                <select id="category" className="input" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="name">Nombre *</label>
              <input id="name" className="input" value={form.name} onChange={set('name')} placeholder="Ej: Sauvage EDT" />
            </div>
            <div>
              <span className="label">Tamaños y precios (CLP) *</span>
              <div className="space-y-2">
                {form.sizes.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="relative w-24">
                      <input type="number" min="1" step="1" inputMode="numeric" className="input pr-9" value={s.ml} onChange={setSize(i, 'ml')} placeholder="3" aria-label="Mililitros" />
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-ink/40">ml</span>
                    </div>
                    <input type="number" min="0" step="1" inputMode="numeric" className="input flex-1" value={s.price} onChange={setSize(i, 'price')} placeholder="4990" aria-label="Precio" />
                    <button type="button" onClick={() => removeSize(i)} className="px-2 text-ink/40 hover:text-red-700" aria-label="Quitar tamaño"><CloseIcon /></button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addSize} className="mt-2 text-xs text-gold hover:underline">+ Agregar tamaño</button>
            </div>
            <div>
              <label className="label" htmlFor="desc">Descripción</label>
              <textarea id="desc" rows="5" className="input resize-y" value={form.description} onChange={set('description')} placeholder="Notas olfativas, duración, ocasión de uso…" />
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.active} onChange={set('active')} className="h-4 w-4 accent-ink" />
                Visible en la tienda
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4 w-4 accent-gold" />
                Destacado
              </label>
            </div>
          </div>
        </div>

        {error && <p className="px-6 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-ink/10 px-6 py-4">
          <button type="button" onClick={onClose} disabled={busy} className="btn-outline rounded-full border-ink/20">Cancelar</button>
          <button disabled={busy} className="btn-dark rounded-full px-7">{busy ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </div>
  )
}
