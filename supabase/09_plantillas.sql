-- =============================================================
--  Nutri Entreno · Entrenos base (plantillas) para el calendario
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
-- =============================================================

-- Entreno base: un nombre, su deporte y la lista de ejercicios con la pauta
-- ejercicios = [{ nombre, ejercicio_id, series, reps, rir, descanso, nota, ss }]
create table if not exists public.plantillas (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nombre     text not null check (char_length(nombre) between 1 and 60),
  deporte_id uuid references public.deportes(id) on delete set null,
  ejercicios jsonb not null default '[]'::jsonb check (jsonb_typeof(ejercicios) = 'array'),
  notas      text check (char_length(notas) <= 2000),
  activo     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plantillas_user_idx on public.plantillas(user_id);

drop trigger if exists plantillas_updated_at on public.plantillas;
create trigger plantillas_updated_at before update on public.plantillas
  for each row execute function public.set_updated_at();

-- Cada entreno del calendario puede usar (o no) un entreno base
alter table public.entrenos add column if not exists plantilla_id uuid references public.plantillas(id) on delete set null;

-- Seguridad: RLS activado. Solo el usuario conectado ve y cambia SUS filas.
alter table public.plantillas enable row level security;
revoke all on public.plantillas from anon;
grant select, insert, update, delete on public.plantillas to authenticated;

drop policy if exists "plantillas propias" on public.plantillas;
create policy "plantillas propias" on public.plantillas for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id
    and (deporte_id is null or exists (select 1 from public.deportes d where d.id = deporte_id and d.user_id = (select auth.uid()))));

-- Empuje 1 y Tracción 1 (hipertrofia, ~60 min) en el deporte Gym de cada usuario, solo si aún no existen
insert into public.plantillas (user_id, nombre, deporte_id, notas, ejercicios)
select d.user_id, v.nombre, d.id, v.notas, v.ejercicios::jsonb
from public.deportes d
cross join (values
  ('Empuje 1', 'Hipertrofia tren superior, ~60 min. Calentamiento 5 min: movilidad de hombro y 2-3 series de aproximación. Progresión: cuando todas las series lleguen al tope de reps con el RIR indicado, sube peso.',
   '[{"nombre":"Press banca con barra","series":4,"reps":"6-8","rir":"2","descanso":"2:30-3''"},
     {"nombre":"Press inclinado con mancuernas (banco 30°)","series":3,"reps":"8-10","rir":"1-2","descanso":"2''"},
     {"nombre":"Press hombro en máquina PL090","series":3,"reps":"8-12","rir":"1","descanso":"2''"},
     {"nombre":"Fondos en paralelas","series":3,"reps":"8-12","rir":"1-2","descanso":"2''","nota":"Con lastre si pasas de 12"},
     {"nombre":"Elevación lateral en polea a una mano","series":3,"reps":"12-15","rir":"0-1","descanso":"","ss":true},
     {"nombre":"Extensión de tríceps sobre la cabeza en polea con cuerda","series":3,"reps":"10-15","rir":"0-1","descanso":"1:15''"},
     {"nombre":"Cruce de poleas de alto a bajo","series":2,"reps":"12-15","rir":"0-1","descanso":"1''"}]'),
  ('Tracción 1', 'Hipertrofia tren superior, ~60 min. Calentamiento 5 min: movilidad de hombro y 2-3 series de aproximación. Progresión: cuando todas las series lleguen al tope de reps con el RIR indicado, sube peso.',
   '[{"nombre":"Dominadas pronas","series":4,"reps":"6-10","rir":"1-2","descanso":"2:30''","nota":"Con lastre si pasas de 10; con banda si no llegas a 6"},
     {"nombre":"Remo en T con apoyo de pecho PL290","series":3,"reps":"8-10","rir":"1-2","descanso":"2''"},
     {"nombre":"Jalón a una mano en polea alta, de rodillas","series":3,"reps":"10-12","rir":"1","descanso":"1:30''","nota":"Por brazo"},
     {"nombre":"Remo sentado iso-lateral PL300","series":3,"reps":"10-12","rir":"1","descanso":"1:30''"},
     {"nombre":"Face pull en polea con cuerda","series":3,"reps":"12-15","rir":"1","descanso":"","ss":true},
     {"nombre":"Curl inclinado con mancuernas","series":3,"reps":"10-12","rir":"0-1","descanso":"1:15''"},
     {"nombre":"Curl en banco Scott con barra Z","series":2,"reps":"8-12","rir":"0-1","descanso":"1:30''"}]')
) as v(nombre, notas, ejercicios)
where lower(d.nombre) = 'gym'
  and not exists (select 1 from public.plantillas p where p.user_id = d.user_id and p.nombre = v.nombre);

-- Comprobación: tabla con rowsecurity = true y los entrenos base creados
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'plantillas';
select nombre, jsonb_array_length(ejercicios) as ejercicios from public.plantillas order by nombre;
