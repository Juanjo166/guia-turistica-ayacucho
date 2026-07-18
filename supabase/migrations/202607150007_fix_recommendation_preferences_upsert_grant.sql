-- Corrige instalaciones que ya aplicaron 202607150006.
-- PostgREST usa user_id como clave de conflicto y requiere UPDATE sobre esa
-- columna al ejecutar upsert, aunque su valor no cambie.
grant update (user_id)
on table public.user_recommendation_preferences
to authenticated;

-- Las políticas existentes mantienen el aislamiento:
-- USING impide actualizar filas ajenas y WITH CHECK impide cambiar user_id.
