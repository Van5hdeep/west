# Phase 8 Context: Supabase Foundation

## Goal
Supabase is installed, configured and typed; the database schema exists in Supabase and in the
repo. Nothing user-visible changes, and the app still works with no Supabase configuration.

## Inputs
- User has completed SUPABASE-SETUP.md Parts 1–4 (project, schema, keys, auth settings; Google is Part 5).
- Research and decisions: `.planning/research/SUPABASE.md`.

## Schema summary (full SQL: `08-SCHEMA.sql`)

| Table | Key | Columns | Notes |
|---|---|---|---|
| `profiles` | `id` → auth.users | email, display_name, avatar_url, auth_provider (`email`/`google`), email_digest, created_at, updated_at, last_seen_at | Created by `handle_new_user` trigger; email kept in sync by `handle_user_email_change`; only name/avatar/digest/last_seen client-writable |
| `user_preferences` | `user_id` | theme, prefs jsonb, alert_offsets smallint[], updated_at | Row created by trigger with `prefs = {}` ("never saved" marker for merge) |
| `saved_events` | (`user_id`, `event_id`) | starred, starred_at, snapshot jsonb, saved_at, updated_at | ≤ 2000 per user (trigger) |
| `recently_viewed` | (`user_id`, `event_id`) | viewed_at | trimmed to newest 20 per user (trigger) |

RPCs: `delete_my_account()` (authenticated only), `ping()` (anon; unused until a keep-alive is added after deployment).
RLS: owner-only on all four tables; anon revoked.

## Out of scope
UI, auth flows, data sync (phases 9–10).

