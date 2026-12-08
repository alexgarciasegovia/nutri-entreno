-- =============================================================
--  Nutri Entreno · FASE 7 · Fotos de progreso (Supabase Storage)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- 1) Bucket PRIVADO "fotos" (máx. 10 MB por foto, solo imágenes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 2) Cada usuario solo puede tocar su carpeta: fotos/<su id>/...
drop policy if exists "fotos propias leer"   on storage.objects;
drop policy if exists "fotos propias subir"  on storage.objects;
drop policy if exists "fotos propias editar" on storage.objects;
drop policy if exists "fotos propias borrar" on storage.objects;
create policy "fotos propias leer" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos propias subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos propias editar" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos propias borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3) Tabla con los datos de cada foto
create table if not exists public.fotos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  fecha      date not null default current_date,
  tipo       text not null default 'progreso' check (tipo in ('progreso', 'comida', 'otro')),
  path       text not null unique check (char_length(path) <= 300),
  nota       text check (char_length(nota) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists fotos_user_fecha_idx on public.fotos(user_id, fecha desc);

alter table public.fotos enable row level security;
revoke all on public.fotos from anon;
grant select, insert, update, delete on public.fotos to authenticated;
drop policy if exists "fotos propias" on public.fotos;
create policy "fotos propias" on public.fotos for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and split_part(path, '/', 1) = (select auth.uid())::text);

-- Comprobación: bucket privado + tabla con RLS
select 'bucket' as que, id as nombre, (not public)::text as ok from storage.buckets where id = 'fotos'
union all
select 'tabla', tablename, rowsecurity::text from pg_tables where schemaname = 'public' and tablename = 'fotos';
