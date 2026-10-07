-- =====================================================================================
-- WEST: Row Level Security smoke test. Run in Supabase SQL Editor AFTER 08-SCHEMA.sql and
-- after two real test accounts exist (Authentication -> Users -> Add user, or sign up twice).
-- Replace the two uuids below. Everything runs inside a transaction that is rolled back,
-- so no data is left behind. Each SELECT states the expected result in its alias.
-- =====================================================================================
begin;

-- ---- act as user A ------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

insert into public.saved_events (user_id, event_id) values
  ('00000000-0000-0000-0000-00000000000a', 'devpost-test-event');

-- Must FAIL if uncommented (writing a row for someone else):
-- insert into public.saved_events (user_id, event_id)
--   values ('00000000-0000-0000-0000-00000000000b', 'devpost-test-event');

select count(*) as "expect_1_own_saved" from public.saved_events;
select count(*) as "expect_1_own_profile" from public.profiles;

-- Must FAIL if uncommented (email is not user-editable):
-- update public.profiles set email = 'x@example.com';

-- ---- act as user B ------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select count(*) as "expect_0_cannot_see_A" from public.saved_events;

-- ---- act as a signed-out visitor --------------------------------------------------------
set local role anon;
-- Expect "permission denied for table profiles":
-- select * from public.profiles;
select public.ping() as "expect_ok";

rollback;
