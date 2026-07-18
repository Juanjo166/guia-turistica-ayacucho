create extension if not exists pgcrypto with schema extensions;

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id text not null references public.destinations(id) on delete cascade,
  rating smallint not null constraint reviews_rating_range check (rating between 1 and 5),
  comment text not null constraint reviews_comment_content check (
    char_length(btrim(comment)) between 1 and 1000
    and comment = btrim(comment)
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint reviews_user_destination_unique unique (user_id, destination_id)
);

comment on table public.reviews is 'Reseñas públicas de destinos creadas por usuarios autenticados.';
comment on column public.reviews.user_id is 'Autor y propietario de la reseña; no se expone a visitantes anónimos.';

create index reviews_destination_updated_idx
on public.reviews (destination_id, updated_at desc, id);

create index reviews_user_id_idx on public.reviews (user_id);

create function public.set_review_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger set_review_updated_at
before update of rating, comment on public.reviews
for each row execute function public.set_review_updated_at();

alter table public.reviews enable row level security;

revoke all on table public.reviews from anon;
revoke all on table public.reviews from authenticated;

grant select (id, destination_id, rating, comment, created_at, updated_at)
on table public.reviews to anon;

grant select on table public.reviews to authenticated;
grant insert (user_id, destination_id, rating, comment) on table public.reviews to authenticated;
grant update (rating, comment) on table public.reviews to authenticated;
grant delete on table public.reviews to authenticated;

create policy "Reviews are publicly readable"
on public.reviews
for select
to anon, authenticated
using (true);

create policy "Users can create their own reviews"
on public.reviews
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own reviews"
on public.reviews
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own reviews"
on public.reviews
for delete
to authenticated
using ((select auth.uid()) = user_id);

create view public.destination_review_stats
with (security_invoker = true)
as
select
  destination.id as destination_id,
  round(avg(review.rating)::numeric, 1) as average_rating,
  count(review.id)::integer as reviews_count
from public.destinations as destination
left join public.reviews as review on review.destination_id = destination.id
group by destination.id;

comment on view public.destination_review_stats is 'Promedio y cantidad de reseñas persistidas por destino.';

revoke all on table public.destination_review_stats from anon;
revoke all on table public.destination_review_stats from authenticated;
grant select on table public.destination_review_stats to anon;
grant select on table public.destination_review_stats to authenticated;
