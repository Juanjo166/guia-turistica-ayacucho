create table public.chat_rate_limits (
  actor_hash text primary key check (length(actor_hash) = 64),
  window_started_at timestamptz not null default clock_timestamp(),
  window_count integer not null default 0 check (window_count >= 0),
  day_started_at date not null default (timezone('utc', clock_timestamp()))::date,
  day_count integer not null default 0 check (day_count >= 0),
  active_request_id uuid,
  active_until timestamptz,
  updated_at timestamptz not null default clock_timestamp()
);

comment on table public.chat_rate_limits is 'Contadores efímeros y anonimizados para limitar el uso de la Edge Function del chat turístico.';
comment on column public.chat_rate_limits.actor_hash is 'Hash SHA-256 con salt de servidor; nunca contiene mensajes, IP o UUID en claro.';

create index chat_rate_limits_updated_at_idx on public.chat_rate_limits (updated_at);

alter table public.chat_rate_limits enable row level security;
revoke all on table public.chat_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.chat_rate_limits to service_role;

create or replace function public.consume_chat_rate_limit(
  p_actor_hash text,
  p_request_id uuid,
  p_window_limit integer default 10,
  p_window_seconds integer default 600,
  p_daily_limit integer default 50,
  p_active_seconds integer default 20
)
returns table (allowed boolean, retry_after_seconds integer, reason text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_time timestamptz := clock_timestamp();
  current_day date := (timezone('utc', current_time))::date;
  limiter public.chat_rate_limits%rowtype;
  retry_seconds integer;
begin
  if p_actor_hash !~ '^[0-9a-f]{64}$'
    or p_window_limit < 1 or p_window_seconds < 1
    or p_daily_limit < 1 or p_active_seconds < 1 then
    raise exception 'invalid chat rate limit arguments';
  end if;

  delete from public.chat_rate_limits
  where updated_at < current_time - interval '2 days';

  insert into public.chat_rate_limits (actor_hash)
  values (p_actor_hash)
  on conflict (actor_hash) do nothing;

  select * into limiter
  from public.chat_rate_limits
  where actor_hash = p_actor_hash
  for update;

  if limiter.active_until is not null
    and limiter.active_until > current_time
    and limiter.active_request_id is distinct from p_request_id then
    retry_seconds := greatest(1, ceil(extract(epoch from limiter.active_until - current_time))::integer);
    return query select false, retry_seconds, 'concurrent';
    return;
  end if;

  if limiter.window_started_at <= current_time - make_interval(secs => p_window_seconds) then
    limiter.window_started_at := current_time;
    limiter.window_count := 0;
  end if;

  if limiter.day_started_at <> current_day then
    limiter.day_started_at := current_day;
    limiter.day_count := 0;
  end if;

  if limiter.window_count >= p_window_limit then
    retry_seconds := greatest(1, ceil(extract(epoch from limiter.window_started_at + make_interval(secs => p_window_seconds) - current_time))::integer);
    return query select false, retry_seconds, 'window';
    return;
  end if;

  if limiter.day_count >= p_daily_limit then
    retry_seconds := greatest(1, ceil(extract(epoch from ((current_day + 1)::timestamp at time zone 'UTC') - current_time))::integer);
    return query select false, retry_seconds, 'daily';
    return;
  end if;

  update public.chat_rate_limits
  set window_started_at = limiter.window_started_at,
      window_count = limiter.window_count + 1,
      day_started_at = limiter.day_started_at,
      day_count = limiter.day_count + 1,
      active_request_id = p_request_id,
      active_until = current_time + make_interval(secs => p_active_seconds),
      updated_at = current_time
  where actor_hash = p_actor_hash;

  return query select true, 0, 'allowed';
end;
$$;

create or replace function public.release_chat_rate_limit(p_actor_hash text, p_request_id uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  update public.chat_rate_limits
  set active_request_id = null,
      active_until = null,
      updated_at = clock_timestamp()
  where actor_hash = p_actor_hash
    and active_request_id = p_request_id;
$$;

revoke all on function public.consume_chat_rate_limit(text, uuid, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.release_chat_rate_limit(text, uuid) from public, anon, authenticated;
grant execute on function public.consume_chat_rate_limit(text, uuid, integer, integer, integer, integer) to service_role;
grant execute on function public.release_chat_rate_limit(text, uuid) to service_role;
