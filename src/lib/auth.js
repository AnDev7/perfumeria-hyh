import { supabase, isDemo } from './supabase'
import { DEMO_ADMIN_PASSWORD } from '../config'

const DEMO_KEY = 'hyh_admin'

export async function getSession() {
  if (isDemo) return sessionStorage.getItem(DEMO_KEY) ? { demo: true } : null
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function login(email, password) {
  if (isDemo) {
    if (password !== DEMO_ADMIN_PASSWORD) throw new Error('Contraseña incorrecta')
    sessionStorage.setItem(DEMO_KEY, '1')
    return
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error('Correo o contraseña incorrectos')
}

export async function logout() {
  if (isDemo) sessionStorage.removeItem(DEMO_KEY)
  else await supabase.auth.signOut()
}
