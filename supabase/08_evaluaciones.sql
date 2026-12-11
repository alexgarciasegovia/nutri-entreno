-- =============================================================
--  Nutri Entreno · FASE 9b · Evaluaciones antropométricas del nutricionista
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Una evaluación por fecha. Los valores (pliegues, perímetros, composición…) van en "datos".
create table if not exists public.evaluaciones (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade default auth.uid(),
  fecha       date not null,
  numero      int check (numero between 1 and 999),
  profesional text check (char_length(profesional) <= 120),
  datos       jsonb not null default '{}'::jsonb check (pg_column_size(datos) < 20000),
  nota        text check (char_length(nota) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, fecha)
);

drop trigger if exists evaluaciones_updated_at on public.evaluaciones;
create trigger evaluaciones_updated_at before update on public.evaluaciones
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.evaluaciones enable row level security;
revoke all on public.evaluaciones from anon;
grant select, insert, update, delete on public.evaluaciones to authenticated;

drop policy if exists "evaluaciones propias" on public.evaluaciones;
create policy "evaluaciones propias" on public.evaluaciones for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'evaluaciones';
