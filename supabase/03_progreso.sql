-- =============================================================
--  Nutri Entreno · FASE 3 · Peso, % de grasa y medidas
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Una fila por día (si registras dos veces el mismo día, se actualiza)
create table if not exists public.medidas (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  fecha      date not null,
  peso_kg    numeric(5,2) check (peso_kg between 20 and 300),
  grasa_pct  numeric(4,1) check (grasa_pct between 2 and 70),
  cintura_cm numeric(5,1) check (cintura_cm between 30 and 250),
  cadera_cm  numeric(5,1) check (cadera_cm between 30 and 250),
  pecho_cm   numeric(5,1) check (pecho_cm between 30 and 250),
  brazo_cm   numeric(5,1) check (brazo_cm between 10 and 100),
  muslo_cm   numeric(5,1) check (muslo_cm between 20 and 150),
  nota       text check (char_length(nota) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, fecha)
);

drop trigger if exists medidas_updated_at on public.medidas;
create trigger medidas_updated_at before update on public.medidas
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.medidas enable row level security;
revoke all on public.medidas from anon;
grant select, insert, update, delete on public.medidas to authenticated;

drop policy if exists "medidas propias" on public.medidas;
create policy "medidas propias" on public.medidas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Comprobación: debe salir 1 fila con rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'medidas';
