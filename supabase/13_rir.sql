-- =============================================================
--  Nutri Entreno · 13 · RIR en las series (permite el 0)
--  Ejecuta este archivo UNA vez en Supabase > SQL Editor > Run.
--  Se puede volver a ejecutar sin romper nada.
--
--  La columna sigue llamándose «rpe» por compatibilidad, pero en la
--  app se muestra y se usa como RIR (repeticiones en reserva): 0 a 10.
-- =============================================================

alter table public.entreno_series drop constraint if exists entreno_series_rpe_check;
alter table public.entreno_series add constraint entreno_series_rpe_check check (rpe between 0 and 10);
