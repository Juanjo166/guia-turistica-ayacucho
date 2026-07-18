-- Ejecutar después de aplicar 202607150002_create_reviews.sql.
-- Requiere dos usuarios y un destino existentes:
-- psql ... -v user_a='uuid-a' -v user_b='uuid-b' -v destination_id='id-real' -f supabase/tests/reviews_rls_verification.sql

begin;

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', :'user_a', 'role', 'authenticated')::text, true);

insert into public.reviews (user_id, destination_id, rating, comment)
values (:'user_a'::uuid, :'destination_id', 4, 'Reseña de verificación');

do $$
begin
  begin
    insert into public.reviews (user_id, destination_id, rating, comment)
    values (:'user_a'::uuid, :'destination_id', 5, 'Duplicada');
    raise exception 'duplicate review unexpectedly succeeded';
  exception when unique_violation then null;
  end;

  begin
    insert into public.reviews (user_id, destination_id, rating, comment)
    values (:'user_b'::uuid, :'destination_id', 5, 'Suplantación');
    raise exception 'cross-user insert unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

do $$
declare
  affected_rows integer;
begin
  update public.reviews set comment = 'Cambio ajeno' where user_id = :'user_b'::uuid;
  get diagnostics affected_rows = row_count;
  if affected_rows <> 0 then raise exception 'cross-user update verification failed'; end if;

  delete from public.reviews where user_id = :'user_b'::uuid;
  get diagnostics affected_rows = row_count;
  if affected_rows <> 0 then raise exception 'cross-user delete verification failed'; end if;
end;
$$;

set local role anon;
select id, destination_id, rating, comment, created_at, updated_at
from public.reviews
where destination_id = :'destination_id';

do $$
begin
  begin
    insert into public.reviews (user_id, destination_id, rating, comment)
    values (:'user_a'::uuid, :'destination_id', 3, 'Anónima');
    raise exception 'anonymous insert unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;
