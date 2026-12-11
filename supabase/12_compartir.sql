-- =============================================================
--  Nutri Entreno · 12 · Dos usuarios y entrenos compartidos
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
--
--  · perfil.tema: color de la app de cada uno ('lila' o 'verde').
--  · perfil.nutricion: si se ven la pestaña Nutrición y las Evaluaciones.
--  · compartir: «owner» deja ver SUS entrenos a «viewer» (solo lectura).
--    Todo lo demás (medidas, fotos, retos, nutrición, series…) sigue siendo privado.
-- =============================================================

alter table public.perfil add column if not exists tema text not null default 'lila';
alter table public.perfil add column if not exists nutricion boolean not null default false;
alter table public.perfil drop constraint if exists perfil_tema_check;
alter table public.perfil add constraint perfil_tema_check check (tema in ('lila', 'verde'));

-- El usuario que ya existía antes de hoy (Álex) conserva Nutrición y Evaluaciones.
-- Los usuarios nuevos empiezan sin ellas.
insert into public.perfil (user_id, nutricion)
select id, true from auth.users where created_at < '2026-12-11'
on conflict (user_id) do update set nutricion = true;

-- ---------------------------------------------------------------- Compartir entrenos
create table if not exists public.compartir (
  owner      uuid not null references auth.users(id) on delete cascade default auth.uid(),
  viewer     uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner, viewer),
  check (owner <> viewer)
);
create index if not exists compartir_viewer_idx on public.compartir(viewer);

alter table public.compartir enable row level security;
revoke all on public.compartir from anon;
grant select, delete on public.compartir to authenticated;

-- Cada uno ve con quién comparte y quién comparte con él; solo el dueño puede dejar de compartir.
drop policy if exists "compartir: ver" on public.compartir;
create policy "compartir: ver" on public.compartir for select to authenticated
  using ((select auth.uid()) in (owner, viewer));
drop policy if exists "compartir: borrar" on public.compartir;
create policy "compartir: borrar" on public.compartir for delete to authenticated
  using ((select auth.uid()) = owner);

-- Lectura de los entrenos y deportes de quien te los comparte (solo SELECT; editar sigue siendo solo lo tuyo)
drop policy if exists "entrenos compartidos: leer" on public.entrenos;
create policy "entrenos compartidos: leer" on public.entrenos for select to authenticated
  using (exists (select 1 from public.compartir c where c.owner = entrenos.user_id and c.viewer = (select auth.uid())));
drop policy if exists "deportes compartidos: leer" on public.deportes;
create policy "deportes compartidos: leer" on public.deportes for select to authenticated
  using (exists (select 1 from public.compartir c where c.owner = deportes.user_id and c.viewer = (select auth.uid())));

-- Compartir tus entrenos con alguien por su email (tiene que tener usuario en la app)
create or replace function public.compartir_con(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'Sin sesión'; end if;
  select id into v from auth.users where lower(email) = lower(trim(p_email));
  if v is null then raise exception 'No hay ningún usuario con ese email'; end if;
  if v = auth.uid() then raise exception 'Ese email es el tuyo'; end if;
  insert into public.compartir (owner, viewer) values (auth.uid(), v) on conflict do nothing;
end $$;
revoke all on function public.compartir_con(text) from public, anon;
grant execute on function public.compartir_con(text) to authenticated;

-- Personas enlazadas contigo (en cualquier sentido), con su nombre y su color
create or replace function public.companeros()
returns table (user_id uuid, nombre text, tema text, yo_comparto boolean, me_comparte boolean)
language sql stable security definer set search_path = '' as $$
  with ids as (
    select viewer as uid from public.compartir where owner = auth.uid()
    union select owner from public.compartir where viewer = auth.uid()
  )
  select i.uid,
         coalesce(nullif(trim(p.nombre), ''), split_part(u.email, '@', 1)),
         coalesce(p.tema, 'lila'),
         exists (select 1 from public.compartir c where c.owner = auth.uid() and c.viewer = i.uid),
         exists (select 1 from public.compartir c where c.owner = i.uid and c.viewer = auth.uid())
  from ids i join auth.users u on u.id = i.uid left join public.perfil p on p.user_id = i.uid;
$$;
revoke all on function public.companeros() from public, anon;
grant execute on function public.companeros() to authenticated;

-- Comprobación: 'compartir' con rowsecurity = true y las columnas nuevas del perfil
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'compartir';
select column_name from information_schema.columns where table_schema = 'public' and table_name = 'perfil' and column_name in ('tema', 'nutricion');
