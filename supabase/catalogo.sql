-- =============================================================
--  Perfumería H&H — catálogo (ejecutar en Supabase > SQL Editor)
--  Ejecuta primero schema.sql. Este archivo se puede ejecutar aunque
--  schema.sql ya se haya corrido antes: agrega las columnas que falten.
-- =============================================================

-- 1) Columnas nuevas: marca y tamaños (3ml / 5ml / 10ml)
alter table public.products add column if not exists brand text not null default '';
alter table public.products add column if not exists sizes jsonb not null default '[]'::jsonb;

-- 2) Carga los perfumes del catálogo de Canva.
--    Las imágenes están en /public/products del proyecto (se publican junto a la web).
--    Para no duplicar, se saltan los que ya existen con la misma marca y nombre.
insert into public.products (brand, name, price, sizes, category, image_url, featured, created_at)
select v.* from (values
  ('Christian Dior', 'Sauvage EDT', 4990, '[{"ml":3,"price":4990},{"ml":5,"price":7990},{"ml":10,"price":14990}]'::jsonb, 'Hombre', '/products/dior-sauvage-edt.jpg', true, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('Prada', 'Paradigme EDP', 5990, '[{"ml":3,"price":5990},{"ml":5,"price":8990},{"ml":10,"price":17990}]'::jsonb, 'Hombre', '/products/prada-paradigme-edp.jpg', true, '2025-12-31T23:59:59.000Z'::timestamptz),
  ('Paco Rabanne', 'Invictus Victory Elixir Parfum Intense', 4990, '[{"ml":3,"price":4990},{"ml":5,"price":7990},{"ml":10,"price":14990}]'::jsonb, 'Hombre', '/products/paco-rabanne-invictus-victory-elixir.jpg', true, '2025-12-31T23:59:58.000Z'::timestamptz),
  ('Ralph Lauren', 'Polo Red EDP Extreme', 4990, '[{"ml":3,"price":4990},{"ml":5,"price":7990},{"ml":10,"price":14990}]'::jsonb, 'Hombre', '/products/ralph-lauren-polo-red-extreme.jpg', false, '2025-12-31T23:59:57.000Z'::timestamptz),
  ('Jean Paul Gaultier', 'Le Male Le Parfum', 3990, '[{"ml":3,"price":3990},{"ml":5,"price":5990},{"ml":10,"price":11990}]'::jsonb, 'Hombre', '/products/jpg-le-male-le-parfum.jpg', true, '2025-12-31T23:59:56.000Z'::timestamptz),
  ('Jean Paul Gaultier', 'Le Beau EDT', 3990, '[{"ml":3,"price":3990},{"ml":5,"price":5990},{"ml":10,"price":11990}]'::jsonb, 'Hombre', '/products/jpg-le-beau-edt.jpg', false, '2025-12-31T23:59:55.000Z'::timestamptz),
  ('Yves Saint Laurent', 'La Nuit de L''Homme EDP', 3990, '[{"ml":3,"price":3990},{"ml":5,"price":5990},{"ml":10,"price":11990}]'::jsonb, 'Hombre', '/products/ysl-la-nuit-de-lhomme-edp.jpg', false, '2025-12-31T23:59:54.000Z'::timestamptz),
  ('Viktor & Rolf', 'Spicebomb Infrared EDT', 3990, '[{"ml":3,"price":3990},{"ml":5,"price":5990},{"ml":10,"price":11990}]'::jsonb, 'Hombre', '/products/viktor-rolf-spicebomb-infrared.jpg', false, '2025-12-31T23:59:53.000Z'::timestamptz),
  ('Azzaro', 'The Most Wanted EDP Intense', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/azzaro-most-wanted-edp-intense.jpg', false, '2025-12-31T23:59:52.000Z'::timestamptz),
  ('Azzaro', 'The Most Wanted Parfum', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/azzaro-most-wanted-parfum.jpg', false, '2025-12-31T23:59:51.000Z'::timestamptz),
  ('Carolina Herrera', '212 VIP Black EDP', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/ch-212-vip-black-edp.jpg', false, '2025-12-31T23:59:50.000Z'::timestamptz),
  ('Carolina Herrera', 'Bad Boy EDT', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/ch-bad-boy-edt.jpg', false, '2025-12-31T23:59:49.000Z'::timestamptz),
  ('Ralph Lauren', 'Polo Deep Blue Parfum', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/ralph-lauren-polo-deep-blue.jpg', false, '2025-12-31T23:59:48.000Z'::timestamptz),
  ('Giorgio Armani', 'Code EDT', 2990, '[{"ml":3,"price":2990},{"ml":5,"price":4990},{"ml":10,"price":9990}]'::jsonb, 'Hombre', '/products/armani-code-edt.jpg', false, '2025-12-31T23:59:47.000Z'::timestamptz)
) as v(brand, name, price, sizes, category, image_url, featured, created_at)
where not exists (
  select 1 from public.products p where p.brand = v.brand and p.name = v.name
);
