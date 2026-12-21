-- =============================================================
--  Nutri Entreno · FASE 6 · Ejercicios y series dentro del entreno
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

create table if not exists public.entreno_series (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade default auth.uid(),
  entreno_id       uuid not null references public.entrenos(id) on delete cascade,
  ejercicio_id     uuid references public.ejercicios(id) on delete set null,
  ejercicio_nombre text not null check (char_length(ejercicio_nombre) between 1 and 160),
  orden            int  not null default 0,   -- orden del ejercicio dentro del entreno
  serie            int  not null default 1,   -- número de serie
  kg               numeric(6,2) check (kg >= 0),
  reps             int  check (reps between 0 and 1000),
  rpe              numeric(3,1) check (rpe between 0 and 10),   -- en la app se muestra como RIR
  nota             text check (char_length(nota) <= 300),
  created_at       timestamptz not null default now()
);
create index if not exists entreno_series_entreno_idx on public.entreno_series(entreno_id);
create index if not exists entreno_series_ejercicio_idx on public.entreno_series(user_id, ejercicio_id);

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.entreno_series enable row level security;
revoke all on public.entreno_series from anon;
grant select, insert, update, delete on public.entreno_series to authenticated;

drop policy if exists "series propias" on public.entreno_series;
create policy "series propias" on public.entreno_series for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id
    and exists (select 1 from public.entrenos e where e.id = entreno_id and e.user_id = (select auth.uid())));

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'entreno_series';
