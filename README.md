# Perfumería H&H

Catálogo de perfumes con pedidos por WhatsApp y panel de administración.
**Stack:** React + Vite · Tailwind CSS · React Router · Supabase · Vercel

## Ejecutar en local

```bash
npm install
npm run dev
```

- Tienda: http://localhost:5173
- Panel admin: http://localhost:5173/admin

Sin configurar Supabase, la web corre en **modo demo**: los productos se guardan en el navegador y la contraseña del admin es `admin123`.

## Personalizar la marca

| Qué | Dónde |
|---|---|
| Nombre, eslogan, **número de WhatsApp**, Instagram | `src/config.js` |
| Categorías (Hombre / Mujer / Unisex) | `src/config.js` |
| Colores y tipografías | `src/index.css` (bloque `@theme`) |
| Logo | Reemplaza `public/logo.svg` (o pon un `.png` y cambia `logo` en `src/config.js`) |
| Ícono de la pestaña | `public/favicon.svg` |

## Conectar Supabase (para publicar de verdad)

1. Crea un proyecto gratis en https://supabase.com
2. Ve a **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo.
3. En **Authentication > Providers > Email**, desactiva *Allow new users to sign up*.
4. En **Authentication > Users > Add user**, crea el usuario administrador (correo y contraseña).
5. Copia `.env.example` como `.env` y completa los datos de **Project Settings > API**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
6. Reinicia `npm run dev`. Ahora `/admin` pide correo y contraseña.

## Publicar en Vercel

1. Sube el proyecto a GitHub.
2. En https://vercel.com, elige **Add New > Project** e importa el repositorio.
3. En **Environment Variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Presiona Deploy. Luego puedes conectar tu dominio `.cl` en **Settings > Domains**.
