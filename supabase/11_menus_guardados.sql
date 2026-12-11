-- =============================================================
--  Nutri Entreno · Librería de menús guardados (por comida)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- comida: 0 desayuno, 1 comida, 2 merienda, 3 cena. items: [{g, f, x}] (grupo, alimento, bloques)
create table if not exists public.menus_guardados (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  comida     smallint not null check (comida between 0 and 3),
  nombre     text not null check (char_length(nombre) between 1 and 80),
  items      jsonb not null default '[]'::jsonb check (pg_column_size(items) < 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists menus_guardados_user_comida on public.menus_guardados (user_id, comida);

drop trigger if exists menus_guardados_updated_at on public.menus_guardados;
create trigger menus_guardados_updated_at before update on public.menus_guardados
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.menus_guardados enable row level security;
revoke all on public.menus_guardados from anon;
grant select, insert, update, delete on public.menus_guardados to authenticated;

drop policy if exists "menus guardados propios" on public.menus_guardados;
create policy "menus guardados propios" on public.menus_guardados for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'menus_guardados';
