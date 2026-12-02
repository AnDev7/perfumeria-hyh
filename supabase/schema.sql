-- =============================================================
--  Perfumería H&H — ejecutar en Supabase > SQL Editor (una vez)
-- =============================================================

-- 1) Tabla de productos
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  brand       text not null default '',
  name        text not null,
  description text not null default '',
  price       integer not null default 0 check (price >= 0), -- precio más bajo (para ordenar)
  sizes       jsonb not null default '[]'::jsonb,           -- [{"ml":3,"price":4990}, ...]
  category    text not null default 'Unisex',
  image_url   text not null default '',
  image_pos   jsonb not null default '{"dx":0,"dy":0,"zoom":1}'::jsonb, -- encuadre: movimiento (%) y zoom
  featured    boolean not null default false,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.products enable row level security;

-- Acceso a la tabla desde la web (los proyectos nuevos no lo dan por defecto)
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

-- Cualquiera puede VER los productos visibles
create policy "public read active products"
  on public.products for select
  using (active = true or auth.role() = 'authenticated');

-- Solo usuarios con sesión (el administrador) pueden crear/editar/borrar
create policy "admin insert" on public.products for insert to authenticated with check (true);
create policy "admin update" on public.products for update to authenticated using (true) with check (true);
create policy "admin delete" on public.products for delete to authenticated using (true);

-- 2) Bucket público para las imágenes
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

create policy "public read images"
  on storage.objects for select
  using (bucket_id = 'productos');

create policy "admin upload images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'productos');

create policy "admin delete images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'productos');

-- IMPORTANTE: en Authentication > Providers > Email desactiva "Allow new users to sign up"
-- y crea el usuario administrador en Authentication > Users > Add user.
