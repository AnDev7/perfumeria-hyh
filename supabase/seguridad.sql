-- =============================================================
--  Perfumería H&H — solo el administrador puede editar
--  1) Reemplaza TU_CORREO@ejemplo.com por el correo de tu usuario admin
--     (el que aparece en Authentication > Users). Son 2 lugares.
--  2) Ejecuta todo en Supabase > SQL Editor.
-- =============================================================

create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') in ('TU_CORREO@ejemplo.com')
$$;

-- Productos: ver ocultos / crear / editar / borrar solo el admin
drop policy if exists "public read active products" on public.products;
drop policy if exists "admin insert" on public.products;
drop policy if exists "admin update" on public.products;
drop policy if exists "admin delete" on public.products;

create policy "public read active products" on public.products
  for select using (active = true or public.is_admin());
create policy "admin insert" on public.products
  for insert to authenticated with check (public.is_admin());
create policy "admin update" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.products
  for delete to authenticated using (public.is_admin());

-- Imágenes: subir / borrar solo el admin
drop policy if exists "admin upload images" on storage.objects;
drop policy if exists "admin delete images" on storage.objects;

create policy "admin upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and public.is_admin());
create policy "admin delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and public.is_admin());

-- Comprobación: debe devolver tu correo
select 'TU_CORREO@ejemplo.com' as admin_configurado;
