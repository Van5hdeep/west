-- =====================================================================================
-- WEST: accounts and user data (Supabase Postgres)
--
-- Run once: Supabase Dashboard -> SQL Editor -> New query -> paste this file -> Run.
-- Phase 08-01 copies it to supabase/migrations/20261006000000_accounts_and_user_data.sql
-- so the repo stays the source of truth.
--
-- Hackathons themselves stay in Cloudflare D1 (crawler). Supabase only holds people and
-- what they keep: profile (email), preferences, saved + starred events, recently viewed.
-- Event ids are D1 ids ("<source>-<slug>"), stored as text with no foreign key.
-- =====================================================================================

-- ---------- shared helper: keep updated_at current -----------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =====================================================================================
-- 1. profiles: one row per account. The email lives here (copied from auth.users).
-- =====================================================================================
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  email          text not null,
  display_name   text check (char_length(display_name) <= 80),
  avatar_url     text check (char_length(avatar_url) <= 2048),
  auth_provider  text not null default 'email' check (auth_provider in ('email', 'google')),
  -- Opt-in for the weekly "closing this week" email (sending is a later milestone).
  email_digest   boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  last_seen_at   timestamptz
);

-- Not unique on purpose: Supabase links Google + email identities with the same verified
-- address to one user, and a unique index here could block a sign-up inside the trigger.
create index if not exists profiles_email_idx on public.profiles (lower(email));

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- =====================================================================================
-- 2. user_preferences: Settings (Appearance, Preferences, Notifications offsets).
--    `prefs` holds the client's Prefs object (src/lib/preferences-store.tsx); the client
--    validates it with parsePrefs() on read, so old or partial objects are safe.
-- =====================================================================================
create table if not exists public.user_preferences (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  theme          text not null default 'night' check (theme in ('night', 'day', 'system')),
  prefs          jsonb not null default '{}'::jsonb
                   check (jsonb_typeof(prefs) = 'object' and pg_column_size(prefs) < 8192),
  -- Days before closing to remind (UI offers 14, 7, 3, 1).
  alert_offsets  smallint[] not null default '{7,1}'
                   check (cardinality(alert_offsets) <= 10
                          and 0 <= all (alert_offsets) and 60 >= all (alert_offsets)),
  updated_at     timestamptz not null default now()
);

drop trigger if exists user_preferences_touch on public.user_preferences;
create trigger user_preferences_touch
  before update on public.user_preferences
  for each row execute function public.touch_updated_at();

-- =====================================================================================
-- 3. saved_events: Saved list + stars. Starring implies saved (star = a flag on the row).
--    `snapshot` keeps title/url/closing date so a saved event that later leaves the index
--    can still be shown (and, later, emailed about) without reading D1.
-- =====================================================================================
create table if not exists public.saved_events (
  user_id     uuid not null references auth.users (id) on delete cascade,
  event_id    text not null check (char_length(event_id) between 1 and 300),
  starred     boolean not null default false,
  starred_at  timestamptz,
  snapshot    jsonb check (snapshot is null
                           or (jsonb_typeof(snapshot) = 'object' and pg_column_size(snapshot) < 4096)),
  saved_at    timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (user_id, event_id)
);

create index if not exists saved_events_user_saved_at_idx
  on public.saved_events (user_id, saved_at desc);

drop trigger if exists saved_events_touch on public.saved_events;
create trigger saved_events_touch
  before update on public.saved_events
  for each row execute function public.touch_updated_at();

-- Abuse guard: at most 2000 saved events per account.
create or replace function public.enforce_saved_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.saved_events where user_id = new.user_id) >= 2000 then
    raise exception 'saved_events limit reached' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists saved_events_limit on public.saved_events;
create trigger saved_events_limit
  before insert on public.saved_events
  for each row execute function public.enforce_saved_limit();

-- =====================================================================================
-- 4. recently_viewed: last 20 event pages opened (mirrors west.recent).
-- =====================================================================================
create table if not exists public.recently_viewed (
  user_id    uuid not null references auth.users (id) on delete cascade,
  event_id   text not null check (char_length(event_id) between 1 and 300),
  viewed_at  timestamptz not null default now(),
  primary key (user_id, event_id)
);

create index if not exists recently_viewed_user_viewed_at_idx
  on public.recently_viewed (user_id, viewed_at desc);

-- Keep only the newest 20 rows per user.
create or replace function public.trim_recently_viewed()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  delete from public.recently_viewed r
  where r.user_id = new.user_id
    and r.event_id not in (
      select event_id from public.recently_viewed
      where user_id = new.user_id
      order by viewed_at desc
      limit 20
    );
  return null;
end;
$$;

drop trigger if exists recently_viewed_trim on public.recently_viewed;
create trigger recently_viewed_trim
  after insert or update on public.recently_viewed
  for each row execute function public.trim_recently_viewed();

-- =====================================================================================
-- 5. New-user and email-change triggers on auth.users
-- =====================================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url, auth_provider)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 80),
    left(new.raw_user_meta_data ->> 'avatar_url', 2048),
    case when new.raw_app_meta_data ->> 'provider' = 'google' then 'google' else 'email' end
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- =====================================================================================
-- 6. Row Level Security: every row is visible and writable only by its owner.
-- =====================================================================================
alter table public.profiles         enable row level security;
alter table public.user_preferences enable row level security;
alter table public.saved_events     enable row level security;
alter table public.recently_viewed  enable row level security;

-- Signed-out visitors (anon key) get nothing from these tables.
revoke all on public.profiles, public.user_preferences, public.saved_events, public.recently_viewed
  from anon;

-- profiles: read own; update only the editable columns (email/provider come from auth).
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke insert, update, delete on public.profiles from authenticated;
grant update (display_name, avatar_url, email_digest, last_seen_at) on public.profiles to authenticated;

-- user_preferences
drop policy if exists "prefs: read own" on public.user_preferences;
create policy "prefs: read own" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "prefs: insert own" on public.user_preferences;
create policy "prefs: insert own" on public.user_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "prefs: update own" on public.user_preferences;
create policy "prefs: update own" on public.user_preferences
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- saved_events
drop policy if exists "saved: read own" on public.saved_events;
create policy "saved: read own" on public.saved_events
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "saved: insert own" on public.saved_events;
create policy "saved: insert own" on public.saved_events
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "saved: update own" on public.saved_events;
create policy "saved: update own" on public.saved_events
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "saved: delete own" on public.saved_events;
create policy "saved: delete own" on public.saved_events
  for delete to authenticated using ((select auth.uid()) = user_id);

-- recently_viewed
drop policy if exists "recent: read own" on public.recently_viewed;
create policy "recent: read own" on public.recently_viewed
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "recent: insert own" on public.recently_viewed;
create policy "recent: insert own" on public.recently_viewed
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "recent: update own" on public.recently_viewed;
create policy "recent: update own" on public.recently_viewed
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "recent: delete own" on public.recently_viewed;
create policy "recent: delete own" on public.recently_viewed
  for delete to authenticated using ((select auth.uid()) = user_id);

-- =====================================================================================
-- 7. RPCs
-- =====================================================================================

-- Deletes the caller's account. Cascades remove profile, prefs, saved and recent rows.
-- Runs as the function owner, so the app never needs the secret (service_role) key.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Keep-alive hook for the free plan (projects pause after ~7 days without activity).
-- Unused while WEST runs only locally; a scheduled job can call POST /rest/v1/rpc/ping later.
create or replace function public.ping()
returns text
language sql
stable
set search_path = ''
as $$ select 'ok'::text $$;

grant execute on function public.ping() to anon, authenticated;
