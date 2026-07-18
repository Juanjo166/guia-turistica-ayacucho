create table public.trip_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  days smallint not null check (days in (1, 2, 3)),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
declare
  destination_id_type text;
begin
  if to_regclass('public.destinations') is null then
    raise exception 'public.destinations must exist before creating trip_plan_items';
  end if;

  select format_type(attribute.atttypid, attribute.atttypmod)
  into destination_id_type
  from pg_attribute as attribute
  where attribute.attrelid = 'public.destinations'::regclass
    and attribute.attname = 'id'
    and attribute.attnum > 0
    and not attribute.attisdropped;

  if destination_id_type is null then
    raise exception 'public.destinations.id must exist before creating trip_plan_items';
  end if;

  execute format(
    'create table public.trip_plan_items (
      id uuid primary key default gen_random_uuid(),
      trip_plan_id uuid not null references public.trip_plans(id) on delete cascade,
      destination_id %s not null references public.destinations(id) on delete cascade,
      day_number smallint not null check (day_number between 1 and 3),
      position integer not null check (position >= 0),
      created_at timestamptz not null default timezone(''utc'', now()),
      constraint trip_plan_items_plan_destination_key unique (trip_plan_id, destination_id),
      constraint trip_plan_items_plan_day_position_key unique (trip_plan_id, day_number, position) deferrable initially immediate
    )',
    destination_id_type
  );
end;
$$;

comment on table public.trip_plans is 'Itinerarios privados de uno a tres días.';
comment on table public.trip_plan_items is 'Destinos ordenados y asignados a los días de un itinerario.';

create index trip_plans_user_updated_idx on public.trip_plans (user_id, updated_at desc);
create index trip_plan_items_plan_order_idx on public.trip_plan_items (trip_plan_id, day_number, position);
create index trip_plan_items_destination_idx on public.trip_plan_items (destination_id);

create function public.touch_trip_plan_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

create trigger trip_plans_touch_updated_at
before update of name, days on public.trip_plans
for each row execute function public.touch_trip_plan_updated_at();

create function public.validate_trip_plan_item_day()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  plan_days smallint;
begin
  select days into plan_days from public.trip_plans where id = new.trip_plan_id;
  if plan_days is null or new.day_number > plan_days then
    raise exception using errcode = '23514', message = 'TRIP_DAY_OUT_OF_RANGE';
  end if;
  return new;
end;
$$;

create trigger trip_plan_items_validate_day
before insert or update of trip_plan_id, day_number on public.trip_plan_items
for each row execute function public.validate_trip_plan_item_day();

create function public.prevent_invalid_trip_duration()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.days < old.days and exists (
    select 1 from public.trip_plan_items
    where trip_plan_id = old.id and day_number > new.days
  ) then
    raise exception using errcode = '23514', message = 'TRIP_DAYS_HAVE_ITEMS';
  end if;
  return new;
end;
$$;

create trigger trip_plans_validate_duration
before update of days on public.trip_plans
for each row execute function public.prevent_invalid_trip_duration();

create function public.trip_plan_add_item(p_trip_plan_id uuid, p_destination_id text, p_day_number smallint)
returns public.trip_plan_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  owned_plan public.trip_plans;
  result public.trip_plan_items;
  next_position integer;
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'TRIP_AUTH_REQUIRED'; end if;
  select * into owned_plan from public.trip_plans where id = p_trip_plan_id for update;
  if owned_plan.id is null or owned_plan.user_id <> auth.uid() then
    raise exception using errcode = '42501', message = 'TRIP_FORBIDDEN';
  end if;
  if p_day_number < 1 or p_day_number > owned_plan.days then
    raise exception using errcode = '23514', message = 'TRIP_DAY_OUT_OF_RANGE';
  end if;
  select * into result from public.trip_plan_items
  where trip_plan_id = p_trip_plan_id and destination_id = p_destination_id;
  if result.id is not null then return result; end if;
  select coalesce(max(position) + 1, 0) into next_position from public.trip_plan_items
  where trip_plan_id = p_trip_plan_id and day_number = p_day_number;
  insert into public.trip_plan_items (trip_plan_id, destination_id, day_number, position)
  values (p_trip_plan_id, p_destination_id, p_day_number, next_position)
  returning * into result;
  update public.trip_plans set updated_at = timezone('utc', now()) where id = p_trip_plan_id;
  return result;
end;
$$;

create function public.trip_plan_remove_item(p_trip_plan_id uuid, p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  owned_plan public.trip_plans;
  removed_day smallint;
  removed_position integer;
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'TRIP_AUTH_REQUIRED'; end if;
  select * into owned_plan from public.trip_plans where id = p_trip_plan_id for update;
  if owned_plan.id is null or owned_plan.user_id <> auth.uid() then
    raise exception using errcode = '42501', message = 'TRIP_FORBIDDEN';
  end if;
  select day_number, position into removed_day, removed_position from public.trip_plan_items
  where id = p_item_id and trip_plan_id = p_trip_plan_id;
  if removed_day is null then return; end if;
  delete from public.trip_plan_items where id = p_item_id and trip_plan_id = p_trip_plan_id;
  set constraints trip_plan_items_plan_day_position_key deferred;
  update public.trip_plan_items set position = position - 1
  where trip_plan_id = p_trip_plan_id and day_number = removed_day and position > removed_position;
  update public.trip_plans set updated_at = timezone('utc', now()) where id = p_trip_plan_id;
end;
$$;

create function public.trip_plan_reorder_items(p_trip_plan_id uuid, p_items jsonb)
returns setof public.trip_plan_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  owned_plan public.trip_plans;
  expected_count integer;
  supplied_count integer;
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'TRIP_AUTH_REQUIRED'; end if;
  select * into owned_plan from public.trip_plans where id = p_trip_plan_id for update;
  if owned_plan.id is null or owned_plan.user_id <> auth.uid() then
    raise exception using errcode = '42501', message = 'TRIP_FORBIDDEN';
  end if;
  if jsonb_typeof(p_items) <> 'array' then
    raise exception using errcode = '22023', message = 'TRIP_ORDER_INVALID';
  end if;
  select count(*) into expected_count from public.trip_plan_items where trip_plan_id = p_trip_plan_id;
  select count(*) into supplied_count from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer);
  if supplied_count <> expected_count
    or exists (select 1 from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer)
      where item.day_number < 1 or item.day_number > owned_plan.days or item.position < 0)
    or (select count(distinct item.id) from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer)) <> supplied_count
    or (select count(*) from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer)
        join public.trip_plan_items existing on existing.id = item.id and existing.trip_plan_id = p_trip_plan_id) <> supplied_count
    or exists (select 1 from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer)
      group by item.day_number, item.position having count(*) > 1) then
    raise exception using errcode = '22023', message = 'TRIP_ORDER_INVALID';
  end if;
  set constraints trip_plan_items_plan_day_position_key deferred;
  update public.trip_plan_items existing
  set day_number = item.day_number, position = item.position
  from jsonb_to_recordset(p_items) as item(id uuid, day_number smallint, position integer)
  where existing.id = item.id and existing.trip_plan_id = p_trip_plan_id;
  update public.trip_plans set updated_at = timezone('utc', now()) where id = p_trip_plan_id;
  return query select * from public.trip_plan_items where trip_plan_id = p_trip_plan_id order by day_number, position;
end;
$$;

alter table public.trip_plans enable row level security;
alter table public.trip_plan_items enable row level security;
revoke all on public.trip_plans, public.trip_plan_items from anon, authenticated;
grant select, insert, update, delete on public.trip_plans to authenticated;
grant select, insert, update, delete on public.trip_plan_items to authenticated;

create policy "Users read their own trip plans" on public.trip_plans for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create their own trip plans" on public.trip_plans for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own trip plans" on public.trip_plans for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own trip plans" on public.trip_plans for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users read items from their own trip plans" on public.trip_plan_items for select to authenticated
using (exists (select 1 from public.trip_plans where trip_plans.id = trip_plan_id and trip_plans.user_id = (select auth.uid())));
create policy "Users create items in their own trip plans" on public.trip_plan_items for insert to authenticated
with check (exists (select 1 from public.trip_plans where trip_plans.id = trip_plan_id and trip_plans.user_id = (select auth.uid())));
create policy "Users update items in their own trip plans" on public.trip_plan_items for update to authenticated
using (exists (select 1 from public.trip_plans where trip_plans.id = trip_plan_id and trip_plans.user_id = (select auth.uid())))
with check (exists (select 1 from public.trip_plans where trip_plans.id = trip_plan_id and trip_plans.user_id = (select auth.uid())));
create policy "Users delete items from their own trip plans" on public.trip_plan_items for delete to authenticated
using (exists (select 1 from public.trip_plans where trip_plans.id = trip_plan_id and trip_plans.user_id = (select auth.uid())));

revoke all on function public.trip_plan_add_item(uuid, text, smallint) from public, anon;
revoke all on function public.trip_plan_remove_item(uuid, uuid) from public, anon;
revoke all on function public.trip_plan_reorder_items(uuid, jsonb) from public, anon;
grant execute on function public.trip_plan_add_item(uuid, text, smallint) to authenticated;
grant execute on function public.trip_plan_remove_item(uuid, uuid) to authenticated;
grant execute on function public.trip_plan_reorder_items(uuid, jsonb) to authenticated;
