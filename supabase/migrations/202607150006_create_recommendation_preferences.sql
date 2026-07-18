create table public.user_recommendation_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tourism_type text not null check (tourism_type in ('culture', 'history', 'nature', 'architecture', 'mixed')),
  days smallint not null check (days in (1, 2, 3)),
  budget text not null check (budget in ('low', 'medium', 'high')),
  activity_level text not null check (activity_level in ('low', 'moderate', 'high')),
  travel_party text not null check (travel_party in ('solo', 'couple', 'family', 'group')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_recommendation_preferences is 'Últimas preferencias privadas guardadas voluntariamente por cada usuario.';

create function public.set_recommendation_preferences_updated_at()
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

create trigger recommendation_preferences_updated_at
before update of tourism_type, days, budget, activity_level, travel_party
on public.user_recommendation_preferences
for each row execute function public.set_recommendation_preferences_updated_at();

alter table public.user_recommendation_preferences enable row level security;

revoke all on table public.user_recommendation_preferences from anon;
revoke all on table public.user_recommendation_preferences from authenticated;
grant select (user_id, tourism_type, days, budget, activity_level, travel_party, created_at, updated_at)
on table public.user_recommendation_preferences to authenticated;
grant insert (user_id, tourism_type, days, budget, activity_level, travel_party)
on table public.user_recommendation_preferences to authenticated;
-- PostgREST incluye la clave de conflicto user_id en la rama UPDATE del upsert.
-- RLS sigue impidiendo cambiar el propietario: USING valida la fila anterior y
-- WITH CHECK exige que el user_id resultante continúe siendo auth.uid().
grant update (user_id, tourism_type, days, budget, activity_level, travel_party)
on table public.user_recommendation_preferences to authenticated;
grant delete on table public.user_recommendation_preferences to authenticated;

create policy "Users read their own recommendation preferences"
on public.user_recommendation_preferences
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users create their own recommendation preferences"
on public.user_recommendation_preferences
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users update their own recommendation preferences"
on public.user_recommendation_preferences
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users delete their own recommendation preferences"
on public.user_recommendation_preferences
for delete to authenticated
using ((select auth.uid()) = user_id);
