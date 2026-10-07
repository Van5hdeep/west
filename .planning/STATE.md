# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-10-04)

**Core value:** Every open hackathon that matters, ordered by when it closes, in an interface that feels ambitious.
**Current focus:** Milestone 2 — Accounts & Sync (Supabase), planned 2026-10-06. Milestone 1 (redesign) implemented; open items in `phases/07-polish/07-UI-REVIEW.md`

## Current Position

Milestone: 2 — Accounts & Sync
Phase: 11 of 11 (built)
Status: Executed 2026-10-07, uncommitted. Automated checks green; real sign-in, sync and RLS flows still need the user (see phases/11-account-privacy/11-VERIFICATION.md)
Last activity: 2026-10-07 — phases 8-11 implemented

Progress: [██████████] 100% built; manual verification pending

### Milestone 2 open questions (plans assume the default in bold; user did not object on 2026-10-07)

1. **Guest mode stays** — signing in is optional, never required. (Alternative: require sign-in for Saved.)
2. **Email form = name + email + password** (user-confirmed 2026-10-07) with confirmation and reset.
3. **Starred = a flag on saved events** (pinned group on Saved). (Alternative: a separate list independent of Saved.)
4. **Reminders cover all saved events**, not only starred ones.
5. ~~Production origin / email domain~~ — not needed: the project runs only on the local dev server (decided 2026-10-06). Supabase Site URL is `http://localhost:5173`; email uses Supabase's built-in mailer.

## Accumulated Context

### Decisions

See PROJECT.md Key Decisions. Inputs from the user (2026-10-04):

- Entire redesign, not incremental changes
- Landing: spinning Earth (reference 1), spinning toward the west, faster as you scroll; WEST wordmark
  (current logo) appears, then exits; then cinematic sections showing what WEST can do
- App: sliding trending banner every 3 s, sidebar with menu options for hackathons and events, listing of all
  hackathons; new fonts and color grading
- Sidebar includes Settings (account, appearance, privacy…), Help & Support, About, Saved
- Anything requiring auth or storage → "Coming soon"
- References: (1) Web3 Verse dark green globe hero, (2) HelpCenter light help page, (3) Untitled UI settings
  with sidebar and tabs, (4) Eventor iridescent conference landing

### Open Questions (executed with the defaults below; confirm or change)

1. **Spin direction.** Plan assumes "spinning in the west" means the surface moves toward the west
   (continents travel right → left on screen, the opposite of the real Earth). Confirm.
2. **Accent color.** Plan uses a WEST green close to reference 1. Alternative: keep the current blue as
   accent and add green only to the landing.
3. **Events beyond hackathons.** Sidebar shows "Conferences", "Meetups", "Workshops" as Coming soon,
   because the crawler indexes hackathons only.

### Blockers/Concerns

- Lovable was removed 2026-10-06 (config, reporter, bun files). The project is not deployed anywhere; everything runs on the local dev server.
- The Earth texture must be public domain (NASA Visible Earth / Natural Earth) and ≤ 400 KB.

## Session Continuity

Last session: 2026-10-07
Stopped at: Milestone 2 executed, not committed
Resume file: .planning/phases/11-account-privacy/11-VERIFICATION.md
