import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Sin credenciales: supabase = null y la app funciona en modo demo (localStorage).
export const supabase = url && key ? createClient(url, key) : null
export const isDemo = !supabase
