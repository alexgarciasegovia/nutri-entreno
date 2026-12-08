-- =============================================================
--  Nutri Entreno · FASE 4 · Retos (p. ej. flexiones)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

create table if not exists public.retos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nombre     text not null check (char_length(nombre) between 1 and 60),
  unidad     text not null default 'reps' check (char_length(unidad) between 1 and 15),
  mejor      text not null default 'mas' check (mejor in ('mas','menos')),
  objetivo   numeric(10,2),
  color      text not null default '#b026ff' check (color ~ '^#[0-9a-fA-F]{6}$'),
  activo     boolean not null default true,
  created_at timestamptz not null default now()
);

-- Un registro por reto y día
create table if not exists public.retos_registros (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  reto_id    uuid not null references public.retos(id) on delete cascade,
  fecha      date not null,
  valor      numeric(10,2) not null check (valor >= 0),
  nota       text check (char_length(nota) <= 500),
  created_at timestamptz not null default now(),
  unique (reto_id, fecha)
);
create index if not exists retos_registros_user_fecha_idx on public.retos_registros(user_id, fecha);

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.retos enable row level security;
alter table public.retos_registros enable row level security;
revoke all on public.retos, public.retos_registros from anon;
grant select, insert, update, delete on public.retos, public.retos_registros to authenticated;

drop policy if exists "retos propios" on public.retos;
create policy "retos propios" on public.retos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "registros de retos propios" on public.retos_registros;
create policy "registros de retos propios" on public.retos_registros for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id
    and exists (select 1 from public.retos r where r.id = reto_id and r.user_id = (select auth.uid())));

-- Comprobación: deben salir 2 filas con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename in ('retos','retos_registros');
