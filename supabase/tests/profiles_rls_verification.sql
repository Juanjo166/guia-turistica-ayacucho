-- Ejecutar después de la migración en un proyecto de prueba con dos usuarios.
-- Reemplazar los UUID por dos identidades reales de auth.users.
-- Las consultas del usuario A deben devolver/modificar solo su propia fila.

begin;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select id, full_name, avatar_url, created_at
from public.profiles
where id in (
  '00000000-0000-0000-0000-00000000000a',
  '00000000-0000-0000-0000-00000000000b'
);

update public.profiles
set full_name = full_name
where id = '00000000-0000-0000-0000-00000000000b';

rollback;

-- Resultado esperado:
-- 1. SELECT: como máximo la fila terminada en 00a.
-- 2. UPDATE de la fila terminada en 00b: UPDATE 0.
