-- Run in the Supabase SQL editor as the project administrator.
begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '' check (length(name) <= 100),
  email text,
  phone text,
  home_region text not null default 'almaty' check (home_region in ('almaty','astana','shymkent','turkestan','mangistau','burabay')),
  created_at timestamptz not null default now()
);
create table if not exists public.travel_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  favorites jsonb not null default '[]' check (jsonb_typeof(favorites) = 'array'),
  routes jsonb not null default '[]' check (jsonb_typeof(routes) = 'array'),
  draft jsonb default null,
  budgets jsonb not null default '[]' check (jsonb_typeof(budgets) = 'array'),
  chat jsonb not null default '[]' check (jsonb_typeof(chat) = 'array'),
  version integer not null default 0 check (version >= 0),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.travel_data enable row level security;
revoke all on public.profiles, public.travel_data from anon;
revoke all on public.profiles, public.travel_data from authenticated;
grant select on public.profiles, public.travel_data to authenticated;
grant update (name, home_region) on public.profiles to authenticated;
grant update (favorites, routes, draft, budgets, chat, version, updated_at) on public.travel_data to authenticated;

drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists travel_read_own on public.travel_data;
create policy travel_read_own on public.travel_data for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists travel_update_own on public.travel_data;
create policy travel_update_own on public.travel_data for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Only this trigger copies trusted email/phone from auth.users.
-- User-editable metadata is used for the display name, never for authorization.
create or replace function public.sync_auth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, email, phone, created_at)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''),100),
    new.email, new.phone, new.created_at)
  on conflict (id) do update set email = excluded.email, phone = excluded.phone;
  insert into public.travel_data(user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
revoke all on function public.sync_auth_profile() from public, anon, authenticated;
drop trigger if exists qazaqtrip_sync_profile on auth.users;
create trigger qazaqtrip_sync_profile after insert or update of email, phone on auth.users
  for each row execute function public.sync_auth_profile();

-- Backfill accounts which existed before this migration.
insert into public.profiles(id, name, email, phone, created_at)
select id, left(coalesce(raw_user_meta_data->>'name', raw_user_meta_data->>'full_name',''),100),
  email, phone, created_at from auth.users on conflict do nothing;
insert into public.travel_data(user_id) select id from auth.users on conflict do nothing;

-- One transaction saves all personal state; optimistic locking prevents silent
-- overwrites when two devices edit the same account.
create or replace function public.save_travel_data(payload jsonb, expected_version integer)
returns integer language plpgsql security invoker set search_path = '' as $$
declare next_version integer;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if octet_length(payload::text) > 1048576
    or jsonb_typeof(payload->'favorites') is distinct from 'array'
    or jsonb_typeof(payload->'routes') is distinct from 'array'
    or jsonb_typeof(payload->'budgets') is distinct from 'array'
    or jsonb_typeof(coalesce(payload->'chat','[]'::jsonb)) is distinct from 'array'
    or jsonb_typeof(payload->'profile') is distinct from 'object'
    or not (payload ? 'draft')
    or (payload->'draft' <> 'null'::jsonb and jsonb_typeof(payload->'draft') <> 'object')
    or (payload->'profile'->>'name') is null
    or length(payload->'profile'->>'name') > 100
    then raise exception 'INVALID_PAYLOAD'; end if;
  update public.travel_data set
    favorites = payload->'favorites', routes = payload->'routes',
    draft = nullif(payload->'draft', 'null'::jsonb), budgets = payload->'budgets',
    chat = coalesce(payload->'chat','[]'::jsonb),
    version = version + 1, updated_at = now()
    where user_id = auth.uid() and version = expected_version
    returning version into next_version;
  if next_version is null then raise exception 'VERSION_CONFLICT'; end if;
  update public.profiles set name = payload->'profile'->>'name',
    home_region = payload->'profile'->>'homeRegion' where id = auth.uid();
  return next_version;
end;
$$;
revoke all on function public.save_travel_data(jsonb, integer) from public, anon;
grant execute on function public.save_travel_data(jsonb, integer) to authenticated;
commit;
