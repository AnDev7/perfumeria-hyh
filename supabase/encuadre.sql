-- Encuadre de la imagen (movimiento y zoom elegidos en el panel admin).
-- Ejecutar una vez en Supabase > SQL Editor.
alter table public.products
  add column if not exists image_pos jsonb not null default '{"dx":0,"dy":0,"zoom":1}'::jsonb;

-- (Si ya habías ejecutado la versión anterior de este archivo, esto corrige el valor por defecto)
alter table public.products alter column image_pos set default '{"dx":0,"dy":0,"zoom":1}'::jsonb;
