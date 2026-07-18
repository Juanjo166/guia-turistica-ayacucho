create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (
    full_name is null
    or char_length(full_name) between 2 and 80
  ),
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is 'Datos públicos de presentación asociados uno a uno con auth.users.';

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select (id, full_name, avatar_url, created_at) on table public.profiles to authenticated;
grant update (full_name, avatar_url) on table public.profiles to authenticated;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    case
      when char_length(trim(new.raw_user_meta_data ->> 'full_name')) between 2 and 80
        then trim(new.raw_user_meta_data ->> 'full_name')
      else null
    end
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
