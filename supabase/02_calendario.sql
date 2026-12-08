-- =============================================================
--  Nutri Entreno · FASE 2 · Calendario de entrenos
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Deportes (editables desde Ajustes). La app crea los de serie la primera vez.
create table if not exists public.deportes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nombre     text not null check (char_length(nombre) between 1 and 40),
  color      text not null default '#8b3dff' check (color ~ '^#[0-9a-fA-F]{6}$'),
  orden      int  not null default 0,
  activo     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists deportes_user_idx on public.deportes(user_id);

-- Entrenos del calendario
create table if not exists public.entrenos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade default auth.uid(),
  fecha        date not null,
  hora         time,
  deporte_id   uuid not null references public.deportes(id) on delete restrict,
  duracion_min int  check (duracion_min between 1 and 1440),
  intensidad   int  check (intensidad between 1 and 10),
  distancia_km numeric(6,2) check (distancia_km >= 0),
  notas        text check (char_length(notas) <= 1000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists entrenos_user_fecha_idx on public.entrenos(user_id, fecha);

drop trigger if exists entrenos_updated_at on public.entrenos;
create trigger entrenos_updated_at before update on public.entrenos
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.deportes enable row level security;
alter table public.entrenos enable row level security;
revoke all on public.deportes, public.entrenos from anon;
grant select, insert, update, delete on public.deportes, public.entrenos to authenticated;

drop policy if exists "deportes propios" on public.deportes;
create policy "deportes propios" on public.deportes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "entrenos propios" on public.entrenos;
create policy "entrenos propios" on public.entrenos for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id
    and exists (select 1 from public.deportes d where d.id = deporte_id and d.user_id = (select auth.uid())));

-- Comprobación: deben salir 2 filas con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename in ('deportes','entrenos');
