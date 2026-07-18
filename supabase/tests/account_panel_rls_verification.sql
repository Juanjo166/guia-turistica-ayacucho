-- Ejecutar con dos usuarios de prueba después de aplicar las migraciones.
-- Sustituir los UUID antes de usar este script en un proyecto aislado.
begin;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'avatars';

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
  and policyname in (
    'Public avatar images are readable',
    'Users upload avatars to their own folder',
    'Users update avatars in their own folder',
    'Users delete avatars from their own folder'
  )
order by policyname;

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'profiles'
order by policyname;

rollback;
