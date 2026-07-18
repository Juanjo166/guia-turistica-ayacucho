-- Ejecutar después de aplicar 202607150001_create_favorites.sql.
-- Requiere dos usuarios y un destino existentes:
-- psql ... -v user_a='uuid-a' -v user_b='uuid-b' -v destination_id='id-real' -f supabase/tests/favorites_rls_verification.sql

begin;

set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', :'user_a', 'role', 'authenticated')::text,
  true
);

insert into public.favorites (user_id, destination_id)
values (:'user_a'::uuid, :'destination_id')
on conflict do nothing;

-- La PK compuesta debe mantener exactamente una fila aunque se repita el alta.
insert into public.favorites (user_id, destination_id)
values (:'user_a'::uuid, :'destination_id')
on conflict do nothing;

do $$
begin
  if (
    select count(*)
    from public.favorites
    where user_id = current_setting('request.jwt.claims', true)::json ->> 'sub'
  ) <> 1 then
    raise exception 'duplicate prevention verification failed';
  end if;
end;
$$;

-- RLS debe ocultar las filas del usuario B.
do $$
begin
  if exists (
    select 1
    from public.favorites
    where user_id = :'user_b'::uuid
  ) then
    raise exception 'cross-user SELECT verification failed';
  end if;
end;
$$;

-- RLS debe rechazar una inserción en nombre del usuario B.
do $$
begin
  begin
    insert into public.favorites (user_id, destination_id)
    values (:'user_b'::uuid, :'destination_id');
    raise exception 'cross-user INSERT unexpectedly succeeded';
  exception
    when insufficient_privilege then null;
  end;
end;
$$;

-- El DELETE cruzado debe afectar cero filas.
do $$
declare
  affected_rows integer;
begin
  delete from public.favorites where user_id = :'user_b'::uuid;
  get diagnostics affected_rows = row_count;
  if affected_rows <> 0 then
    raise exception 'cross-user DELETE verification failed';
  end if;
end;
$$;

rollback;
