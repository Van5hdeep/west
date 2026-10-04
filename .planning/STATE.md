# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-10-04)

**Core value:** Every open hackathon that matters, ordered by when it closes, in an interface that feels ambitious.
**Current focus:** Planning complete — awaiting approval to execute Phase 1

## Current Position

Phase: 0 of 7 (planning)
Plan: 0 of 17
Status: Ready to execute (after user approval)
Last activity: 2026-10-04 — Planning documents written

Progress: [░░░░░░░░░░] 0%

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

### Open Questions (confirm before or during Phase 2)

1. **Spin direction.** Plan assumes "spinning in the west" means the surface moves toward the west
   (continents travel right → left on screen, the opposite of the real Earth). Confirm.
2. **Accent color.** Plan uses a WEST green close to reference 1. Alternative: keep the current blue as
   accent and add green only to the landing.
3. **Events beyond hackathons.** Sidebar shows "Conferences", "Meetups", "Workshops" as Coming soon,
   because the crawler indexes hackathons only.

### Blockers/Concerns

- New npm dependencies must be committed to both `package-lock.json` and `bun.lock` for Lovable.
- The Earth texture must be public domain (NASA Visible Earth / Natural Earth) and ≤ 400 KB.

## Session Continuity

Last session: 2026-10-04
Stopped at: Planning written; no code changed
Resume file: .planning/phases/01-design-foundation/01-01-PLAN.md
