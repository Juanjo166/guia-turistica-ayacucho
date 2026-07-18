-- Ejecutar después de aplicar migraciones en un proyecto de prueba con dos usuarios.
begin;

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'user_recommendation_preferences'
order by ordinal_position;

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'user_recommendation_preferences'
order by policyname;

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'user_recommendation_preferences'
order by grantee, privilege_type;

rollback;
