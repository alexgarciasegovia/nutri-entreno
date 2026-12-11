-- =============================================================
--  Nutri Entreno · Menús guardados (Crea tu menú de hoy)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Un menú por fecha. "datos" guarda lo elegido y "resumen" el texto legible (alimento, bloques y gramos).
create table if not exists public.menus (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  fecha      date not null,
  datos      jsonb not null default '{}'::jsonb check (pg_column_size(datos) < 20000),
  resumen    text check (char_length(resumen) <= 5000),
  completo   boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, fecha)
);

drop trigger if exists menus_updated_at on public.menus;
create trigger menus_updated_at before update on public.menus
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.menus enable row level security;
revoke all on public.menus from anon;
grant select, insert, update, delete on public.menus to authenticated;

drop policy if exists "menus propios" on public.menus;
create policy "menus propios" on public.menus for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'menus';
