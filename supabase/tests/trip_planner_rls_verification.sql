-- Ejecutar tras la migración con dos UUID reales de auth.users en un entorno de prueba.
-- Sustituir user_a y user_b; cada bloque debe ejecutarse con el JWT indicado.
begin;
select plan(8);
select has_table('public', 'trip_plans');
select has_table('public', 'trip_plan_items');
select row_security_active('public.trip_plans');
select row_security_active('public.trip_plan_items');
select col_is_pk('public', 'trip_plans', 'id');
select col_is_pk('public', 'trip_plan_items', 'id');
select has_function('public', 'trip_plan_add_item', array['uuid', 'text', 'smallint']);
select has_function('public', 'trip_plan_reorder_items', array['uuid', 'jsonb']);
select * from finish();
rollback;
