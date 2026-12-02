import { supabase, isDemo } from './supabase'
import { SEED_PRODUCTS } from './seed'
import { compressImage, blobToDataUrl } from './image'
import { normalizePos } from './imagePos'

// v2: catálogo real con marcas y tamaños (cambiar la clave recarga los datos de ejemplo)
const LS_KEY = 'hyh_products_v2'
const BUCKET = 'productos'

// ---------- Modo demo (localStorage) ----------
function readLocal() {
  const raw = localStorage.getItem(LS_KEY)
  if (!raw) {
    localStorage.setItem(LS_KEY, JSON.stringify(SEED_PRODUCTS))
    return [...SEED_PRODUCTS]
  }
  return JSON.parse(raw)
}

function writeLocal(list) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list))
  } catch {
    throw new Error('Se llenó el almacenamiento del modo demo. Conecta Supabase para guardar más imágenes.')
  }
}

const sortNewest = (a, b) => (b.created_at || '').localeCompare(a.created_at || '')

// ---------- API ----------
export async function listProducts({ includeHidden = false } = {}) {
  if (isDemo) {
    const list = readLocal().sort(sortNewest)
    return includeHidden ? list : list.filter((p) => p.active)
  }
  let q = supabase.from('products').select('*').order('created_at', { ascending: false })
  if (!includeHidden) q = q.eq('active', true)
  const { data, error } = await q
  if (error) throw error
  return data
}

export async function getProduct(id) {
  if (isDemo) return readLocal().find((p) => p.id === id && p.active) || null
  const { data, error } = await supabase.from('products').select('*').eq('id', id).eq('active', true).maybeSingle()
  if (error) throw error
  return data
}

async function uploadImage(file) {
  const blob = await compressImage(file)
  if (isDemo) return blobToDataUrl(blob)
  const path = `${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Crea (sin id) o actualiza (con id) un producto. imageFile es opcional. */
export async function saveProduct(product, imageFile) {
  const sizes = (product.sizes || [])
    .map((s) => ({ ml: Math.round(Number(s.ml) || 0), price: Math.max(0, Math.round(Number(s.price) || 0)) }))
    .filter((s) => s.ml > 0)
    .sort((a, b) => a.ml - b.ml)
  const data = {
    brand: (product.brand || '').trim(),
    name: product.name.trim(),
    description: product.description.trim(),
    sizes,
    // price = el más barato; se usa para ordenar y como respaldo.
    price: sizes.length ? Math.min(...sizes.map((s) => s.price)) : Math.max(0, Math.round(Number(product.price) || 0)),
    category: product.category,
    featured: !!product.featured,
    active: !!product.active,
    image_url: product.image_url || '',
    image_pos: normalizePos(product.image_pos),
  }
  if (imageFile) data.image_url = await uploadImage(imageFile)

  if (isDemo) {
    const list = readLocal()
    if (product.id) {
      const i = list.findIndex((p) => p.id === product.id)
      if (i >= 0) list[i] = { ...list[i], ...data }
    } else {
      list.push({ ...data, id: crypto.randomUUID(), created_at: new Date().toISOString() })
    }
    writeLocal(list)
    return
  }
  const { error } = product.id
    ? await supabase.from('products').update(data).eq('id', product.id)
    : await supabase.from('products').insert(data)
  if (error?.message?.includes('image_pos'))
    throw new Error('Falta la columna "image_pos" en Supabase. Ejecuta supabase/encuadre.sql en el SQL Editor.')
  if (error) throw error
}

export async function updateProductFields(id, fields) {
  if (isDemo) {
    writeLocal(readLocal().map((p) => (p.id === id ? { ...p, ...fields } : p)))
    return
  }
  const { error } = await supabase.from('products').update(fields).eq('id', id)
  if (error) throw error
}

export async function deleteProduct(id) {
  if (isDemo) {
    writeLocal(readLocal().filter((p) => p.id !== id))
    return
  }
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}
