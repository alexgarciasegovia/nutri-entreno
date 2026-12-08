-- =============================================================
--  Nutri Entreno · FASE 1 · Perfil y seguridad (RLS)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Perfil: una fila por usuario (solo existirá la tuya)
create table if not exists public.perfil (
  user_id          uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  nombre           text check (char_length(nombre) <= 60),
  altura_cm        numeric(5,1) check (altura_cm between 100 and 250),
  fecha_nacimiento date,
  objetivo         text check (objetivo in ('perder','mantener','ganar')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Mantiene updated_at al día
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists perfil_updated_at on public.perfil;
create trigger perfil_updated_at before update on public.perfil
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SU fila.
alter table public.perfil enable row level security;
revoke all on public.perfil from anon;
grant select, insert, update, delete on public.perfil to authenticated;

drop policy if exists "perfil propio: leer" on public.perfil;
drop policy if exists "perfil propio: crear" on public.perfil;
drop policy if exists "perfil propio: editar" on public.perfil;
drop policy if exists "perfil propio: borrar" on public.perfil;
create policy "perfil propio: leer"   on public.perfil for select to authenticated using ((select auth.uid()) = user_id);
create policy "perfil propio: crear"  on public.perfil for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "perfil propio: editar" on public.perfil for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "perfil propio: borrar" on public.perfil for delete to authenticated using ((select auth.uid()) = user_id);

-- Comprobación: debe devolver una fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'perfil';
