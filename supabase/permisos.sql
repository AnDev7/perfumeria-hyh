-- =============================================================
--  Perfumería H&H — permisos de acceso (ejecutar en Supabase > SQL Editor)
--  Los proyectos nuevos de Supabase no dan acceso automático a las tablas
--  creadas por SQL. Sin esto la web muestra "permission denied".
--  Las políticas RLS de schema.sql siguen decidiendo QUÉ filas se ven/editan.
-- =============================================================
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
