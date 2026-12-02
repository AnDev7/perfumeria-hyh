// ============================================================
//  CONFIGURACIÓN DE LA MARCA — edita aquí nombre, WhatsApp, etc.
//  Los colores se cambian en src/index.css (bloque @theme).
// ============================================================
export const BRAND = {
  name: 'Perfumería H&H',
  tagline: 'Fragancias que dejan huella',
  logo: '/logo-hyh.jpg', // logo circular (reemplaza public/logo-hyh.jpg)
  // Número de WhatsApp con código de país, sin + ni espacios. Ej: 56912345678
  whatsapp: '56957910509',
  // Redes sociales: pega el enlace de tu perfil. Las que queden vacías ('') no se muestran.
  instagram: 'https://www.instagram.com/perfumeria_hyh',
  tiktok: 'https://www.tiktok.com/@perfumeria_hyh',
  facebook: 'https://www.facebook.com/share/1JgxJZwnRR/',
  announcement: 'Pedidos por WhatsApp · Envíos a todo Chile',
}

export const CATEGORIES = ['Hombre', 'Mujer', 'Unisex']

// Solo se usa en MODO DEMO (sin Supabase). No es seguro para producción.
export const DEMO_ADMIN_PASSWORD = 'admin123'
