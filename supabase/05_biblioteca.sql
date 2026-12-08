-- =============================================================
--  Nutri Entreno · FASE 5 · Biblioteca de ejercicios
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
--  (La lista de ejercicios NO está en el repositorio: se importa
--   desde la app con el archivo JSON, y solo vive en tu base de datos.)
-- =============================================================

create table if not exists public.ejercicios (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nombre      text not null check (char_length(nombre) between 1 and 160),
  categorias  text[] not null default '{}',
  tags        text[] not null default '{}',
  video       text check (video is null or video ~ '^https://'),
  mono        boolean not null default false,
  fuente      text,
  fase        text,
  nivel       int check (nivel between 1 and 3),
  series      text,
  descripcion text,
  tips        text,
  ejecucion   text,
  favorito    boolean not null default false,
  notas       text check (char_length(notas) <= 2000),
  created_at  timestamptz not null default now(),
  unique (user_id, nombre)
);
create index if not exists ejercicios_tags_idx on public.ejercicios using gin (tags);

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.ejercicios enable row level security;
revoke all on public.ejercicios from anon;
grant select, insert, update, delete on public.ejercicios to authenticated;

drop policy if exists "ejercicios propios" on public.ejercicios;
create policy "ejercicios propios" on public.ejercicios for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'ejercicios';
