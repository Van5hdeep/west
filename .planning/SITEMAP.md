# Sitemap & Feature Inventory (after redesign)

Legend: ✅ works without accounts · 🔜 Coming soon (needs auth or server storage)

## Landing `/` (Night, cinematic)

| Part | Status |
|---|---|
| Spinning Earth (westward), scroll-accelerated | ✅ |
| WEST wordmark reveal → hold → exit | ✅ |
| Glass feature chips → pre-filtered Explore | ✅ |
| Scenes: Live index · Every source · Company radar · Filters · Closing soon · One listing, every source | ✅ live data |
| Final CTA + footer | ✅ |

## App (sidebar shell)

| Route | Contents | Status |
|---|---|---|
| `/explore` | Trending banner (3 s), All hackathons, filters, sort, grid/list, shareable URL | ✅ |
| `/explore?sort=Closing+Soon` | Closing soon view | ✅ |
| `/explore?region=India` · `Outside+India` · `Online` | Location views | ✅ |
| `/explore?fee=Free` | Free to enter | ✅ |
| `/explore?themes=…` | Theme views (9) | ✅ |
| `/event/$id` | Detail: countdown, facts, sources, register, save, calendar, share, similar | ✅ |
| `/saved` | Grouped by closing window, export .ics/JSON, clear closed | ✅ |
| `/recent` | Recently viewed (local) | ✅ |
| `/settings?tab=account` | Sign in, sync, email alerts | 🔜 |
| `/settings?tab=appearance` | Theme, density, text size, reduce motion, landing animation | ✅ |
| `/settings?tab=notifications` | Reminder offsets (used in .ics alarms) ✅ · push/email 🔜 | ✅/🔜 |
| `/settings?tab=privacy` | Statement, export data, clear saved/recent/location, reset | ✅ |
| `/settings?tab=preferences` | Default location/sort/themes/view | ✅ |
| `/help` | Search FAQ, topic cards, accordion, shortcuts | ✅ · contact/report 🔜 |
| `/about` | Story, pipeline, live stats, sources, credits | ✅ |
| `/sources` | Source health table | ✅ |
| `/privacy` | Privacy page | ✅ |
| `/soon/$feature` | Coming-soon screen (accounts, notifications, community, conferences, meetups, workshops, contests, report-event, support) | 🔜 |
| `/search`, `/discover` | Redirect → `/explore` | ✅ |

## Global

| Feature | Status |
|---|---|
| ⌘K / Ctrl+K / "/" command palette | ✅ |
| ⌘B sidebar collapse | ✅ |
| Night / Day / System themes | ✅ |
| Toasts for save, calendar, copy | ✅ |
