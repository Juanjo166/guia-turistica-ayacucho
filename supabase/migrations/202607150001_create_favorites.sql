do $$
declare
  destination_id_type text;
begin
  if to_regclass('public.destinations') is null then
    raise exception 'public.destinations must exist before creating public.favorites';
  end if;

  select format_type(attribute.atttypid, attribute.atttypmod)
  into destination_id_type
  from pg_attribute as attribute
  where attribute.attrelid = 'public.destinations'::regclass
    and attribute.attname = 'id'
    and attribute.attnum > 0
    and not attribute.attisdropped;

  if destination_id_type is null then
    raise exception 'public.destinations.id must exist before creating public.favorites';
  end if;

  execute format(
    'create table public.favorites (
      user_id uuid not null references auth.users(id) on delete cascade,
      destination_id %s not null references public.destinations(id) on delete cascade,
      created_at timestamptz not null default timezone(''utc'', now()),
      primary key (user_id, destination_id)
    )',
    destination_id_type
  );
end;
$$;

comment on table public.favorites is 'Destinos guardados de forma privada por cada usuario autenticado.';
comment on column public.favorites.user_id is 'Propietario autenticado del favorito.';
comment on column public.favorites.destination_id is 'Destino relacionado; usa el tipo exacto de public.destinations.id.';

create index favorites_destination_id_idx on public.favorites (destination_id);

alter table public.favorites enable row level security;

revoke all on table public.favorites from anon;
revoke all on table public.favorites from authenticated;
grant select (user_id, destination_id, created_at) on table public.favorites to authenticated;
grant insert (user_id, destination_id) on table public.favorites to authenticated;
grant delete on table public.favorites to authenticated;

create policy "Users can read their own favorites"
on public.favorites
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own favorites"
on public.favorites
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own favorites"
on public.favorites
for delete
to authenticated
using ((select auth.uid()) = user_id);
