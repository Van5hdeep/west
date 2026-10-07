# WEST: Market, Product and Scale Research

Researched 2026-10-07. Covers competitors, whether the product is useful, what it takes to serve
100,000 users (with costs), current issues, and milestones from project to product.
Sources are listed at the end. Figures are what each company or report states publicly; none were
independently audited.

---

## 1. Summary

1. **Aggregation alone is not a product.** At least five public hackathon aggregators exist today. The
   strongest, **Hackathon Radar** (launched 2026), already indexes ~1,500 open hackathons from 51+
   platforms, with a map, city pages, quality scores, alerts, an API and an MCP server. WEST indexes
   ~420 events from 9 sources and has **zero users**, because it has never been deployed.
2. **The fragmentation problem is real, but it is low-frequency.** A student takes part in a few
   hackathons a year. People don't open a listing site every day. A pure "list" gets visited, bookmarked,
   and forgotten. Products in this space survive on **push** (alerts, reminders), **SEO** (people
   Googling "hackathons in Bangalore"), and **identity/network** (profile, team, history).
3. **WEST's realistic opening is India-first depth plus the participant layer the platforms don't
   share:** every Indian hackathon (Unstop, Devfolio, Reskilll, college fests, corporate and government
   challenges) filtered by **eligibility**, delivered to **WhatsApp/Telegram/push**, plus **cross-platform
   team finding**. Unstop, Devfolio and Devpost each have team features, but only for their own events.
4. **"Scrape every 3–4 minutes" is the wrong target.** Hackathon data changes over hours and days. The
   leading competitor updates daily. Polling every source every 3 minutes adds cost and ban/ToS risk for
   little user benefit. Use tiered freshness: 15–30 min for the big platforms (cheap JSON endpoints),
   hourly for the rest, daily for web discovery, and **instant for organizer-submitted events**.
5. **100k users is affordable**, at about **US$40–120/month** (≈ ₹3.5k–10k) on the stack you already
   have (Cloudflare + Supabase). Chat is the only component that gets expensive, and it is cheapest on
   Cloudflare Durable Objects. Until you have real users, you can run for **$0 plus a domain**.
6. **The biggest current issue isn't technical. The whole app sits behind sign-in.** A discovery
   product that Google can't index, and that strangers can't try without an account, won't grow. Make
   browsing public; require sign-in only for saving, alerts and teams.

---

## 2. Competitive landscape

### 2.1 Who is in the market

There are two groups: **host platforms**, where events are created and registrations happen, and
**aggregators**, which list events from other places. WEST is an aggregator. The host platforms are both
WEST's sources and its competitors for user attention.

#### Host platforms (sources + competitors)

| Platform | Scale (self-reported) | Focus | Team features | What it does better than WEST |
|---|---|---|---|---|
| **Devpost** | 6M+ developers; hosts most corporate and university hackathons globally | Global, online + in-person, corporate | Participants tab with skills, "Request team-up" messaging (per hackathon) | Owns registration, submissions, judging, project portfolios |
| **Unstop** (ex-Dare2Compete) | "28M-strong talent community"; earlier ~6M students / 20k colleges, ~2M MAU; $5M raised from Mynavi, Coursera, others | India, students; hackathons + quizzes + jobs + internships | Team building at registration (1–3+ members) | Owns India's college ecosystem and recruiter money |
| **Devfolio** | 950k+ builders, 1,300+ hackathons hosted, ETHIndia (world's largest Ethereum hackathon) | India, student + Web3 | Team creation inside each hackathon | Brand trust with Indian builders, quality events |
| **MLH** | 150k+ hackers/yr, 200+ student hackathons per season, 5M via DEV community | Student hackathons (US-heavy, global) | Via event Discords | The "league" brand; trust that an event is legitimate |
| **DoraHacks** | "Hundreds of thousands" of hackers; Web3/AI/quantum | Web3-heavy, global | BUIDL pages | Grant and bounty funding |
| **lablab.ai, Kaggle, HackerEarth, ETHGlobal, Hack Club, Reskilll, AngelHack** | Niche leaders | AI, data science, enterprise, Web3, high school | Varies | Each owns a niche community |
| **Smart India Hackathon** (Govt.) | SIH 2025: **8.26 lakh students, 1.42 lakh teams, 2,587 institutions** in internal rounds; 72k idea submissions | India national | College-run internal rounds | Government mandate; every engineering college participates |
| **Luma** | Large general events platform | AI meetups and hackathons, especially SF/London/Bangalore | None | Many AI hackathons are now Luma-only and missed by platform scrapers |

#### Aggregators (direct competitors)

| Product | Coverage | Features | Monetization | Threat level |
|---|---|---|---|---|
| **Hackathon Radar** (hackathonradar.com, founder Sam Larsen-Disney, 2026) | ~1,500 open / 14,700 total, **51–53 platforms**, 125–130 countries, claims ~96% of the public ecosystem. Has India city pages (Delhi 69, Bangalore 16, Pune 15…) | Daily updates, dedupe, **0–100 quality score**, map, city/category pages, personalized alerts, "Hack Passport", judge matching, Discord bot, **API + MCP + webhooks** | Free for hackers; sponsor solutions and API access | **High.** This is the product WEST resembles, already further along. Weak traction signal though: 3 upvotes on Product Hunt. |
| **hackathons.space** (Harish Kotra) | ~360 events | List + filters, submit an event, Telegram channel | None visible | Low |
| **allhackathons.com** | Unknown, small featured set | Themes, accounts, submit, email newsletter | Organizer promotion (unclear) | Low |
| **hackathon.com** | Older global directory (2015–2026) | Directory + corporate event services | B2B event services | Low–medium (SEO age) |
| **Digitomize** | Contests + hackathons, open source (India) | Aggregates coding contests and hackathons | None | Low |
| **Hackalist / Hack Club lists / GitHub "hackathon trackers"** | Community JSON lists | Manual PRs | None | Low, but shows how often people try to build this |
| **Apify "hackathon aggregator" actors** | 6 platforms | Paid scraping ($11 per 1,000 results) | Per result | Signal only: one has 10 total users, 0 monthly |
| **WhatsApp/Telegram groups, LinkedIn, college clubs, theHackCalendar (Luma)** | Unstructured | Push to phone, social proof | None | **High in India.** This is how most Indian students actually hear about events. |

### 2.2 Where WEST stands out

- **India + corporate discovery.** Unstop, Reskilll and Devfolio are indexed alongside global sources.
  The web discovery layer (company watchlist + Bing News + Hacker News, one-hop to the event page) finds
  corporate hackathons (e.g. NVIDIA-style) that aren't on any platform. Few aggregators do this.
- **Cross-source merging and expiry-aware ordering** ("closing soon" is correct, and closed events are
  removed).
- **Interface quality.** The globe landing, command palette, URL-synced filters, trending banner, .ics
  export and Day/Night themes put WEST well above every aggregator surveyed (most are plain lists).
- **Nearby search** with geocoded venues, and India / Worldwide scopes.
- **Golden-set coverage testing.** It's an engineering discipline the hobby aggregators lack.

### 2.3 Where WEST does not stand out (or is behind)

| Gap | WEST today | Best competitor |
|---|---|---|
| Users | 0 (never deployed) | Hackathon Radar is live; Unstop ~2M MAU |
| Coverage | ~420 open, 9 sources | ~1,500 open, 51+ sources |
| Freshness | Every 3 h (GitHub Actions) | Daily (Radar); hosts are real-time |
| Alerts | Browser notifications only while the tab is open | Personalized alerts (Radar), email newsletters, Telegram channels |
| SEO | App behind sign-in; no public event or city pages | Radar has city, category and event pages |
| Trust signals | None | Radar quality score; MLH "official" badge |
| Team finding | None | Devpost/Unstop/Devfolio (per event) |
| Developer access | None | Radar API + MCP + webhooks |
| Mobile | Responsive web only | Unstop has apps; WhatsApp is everyone's mobile channel |

**Bottom line:** on features WEST is behind the leading aggregator, and ahead of it only on design and
India/corporate discovery depth. Design isn't a moat; it can be copied. **Distribution, coverage and
the participant network are the moats.**

### 2.4 National or global potential

- **The market is large and growing.** India added **5.2M developers on GitHub in 2025** (largest
  source of new sign-ups), overtook the US in open-source contributors, and is projected to reach
  **57.5M developers by 2030**. SIH alone reaches **~8 lakh students** a year. Unstop claims 28M users.
  Enterprise AI hackathons grew **83%** last year (Devpost 2026 report).
- **National (India): plausible.** No one owns "every hackathon in India, filtered for me, on my
  phone". Unstop and Devfolio list only their own events, and both are hosting businesses, so they won't
  list each other. WhatsApp groups are noisy and unstructured. A neutral, India-first, push-based layer
  is a real gap.
- **Global: hard, not impossible.** Hackathon Radar already has the global aggregator position and
  Devpost owns the global host position. Go global only after winning India. India's numbers are big
  enough to reach 100k users on their own.
- **Revenue reality.** Pure aggregators historically struggle (SimplyHired died on ad revenue; Indeed
  won by dominating search traffic and charging employers for visibility). The proven money in this
  space is **organizers and sponsors paying for reach** (Unstop's model, Radar's "sponsor solutions")
  and **recruiters paying for talent signal**. A hackathon aggregator becomes a business only if it owns
  the audience: SEO + alert subscribers + profiles.

---

## 3. Is the product actually useful?

### Your hypothesis
"People can go to the individual websites, but WEST gives ease."

### What the evidence says

**For the hypothesis:**
- Events are genuinely fragmented: 9+ major platforms, plus Luma, college sites, LinkedIn posts,
  Discord and WhatsApp groups. A GitHub community thread on finding hackathons lists six separate
  channels people use.
- People keep building this: Hackathon Radar, hackathons.space, allhackathons, Digitomize, Hackalist,
  HackTrack-EU, many GitHub trackers, Apify actors. Repeated attempts mean the pain is real.
- An early Hackathon Radar user describes the value as ending endless scrolling through Devpost and
  Twitter, and calls out location and prize filters.

**Against it (the part that matters):**
- **Low frequency.** Most students do a handful of hackathons a year. A list they must remember to
  visit loses to a WhatsApp message that arrives on its own.
- **Committed users already have a home.** An Indian student lives on Unstop/Devfolio; a US student
  follows MLH. Saving them one or two site visits is a small gain.
- **Research on motivation:** participants rank learning, networking and social reasons above prizes,
  and they often join because friends are going. Discovery is only half the job; **the team is the
  other half.**
- **Aggregators are copyable.** Coverage and a nice UI can be matched in weeks (Radar did it with
  OpenAI + Clerk + Supabase).

### Verdict
"Ease" is real, but **too weak on its own to retain users**. It becomes a strong reason to use WEST
only when combined with three things the source sites can't or won't offer:

1. **It comes to me.** Alerts for new events that match me, plus deadline reminders on the channel I
   already use (WhatsApp/Telegram/push/email).
2. **It knows what I'm eligible for.** Year of study, college-only or open, team size, fee, women-only,
   state, online/offline, student vs professional. The source sites bury this; it's the #1 time sink
   for students.
3. **It helps me go.** Find teammates across *all* events, keep my hackathon history in one place,
   and know an event is legitimate (quality and scam signals).

**How to prove it, not assume it:** deploy, put it in front of 50–100 students (your own college
clubs, WhatsApp groups), and measure: Do they come back in week 2? Do they turn on alerts? Do they save
events? If D30 retention is under ~10% even with alerts, the aggregation thesis is wrong for this
audience and you pivot to the teams/eligibility angle.

---

## 4. Product requirements for the target

Target as stated: scraping every 3–4 min, all important events, database ready for 100,000 users,
in-app chat for teams, stellar but easy UI.

### 4.1 Freshness: rethink "every 3–4 minutes"

| What changes | How fast it actually changes | What users need |
|---|---|---|
| New hackathon announced | A few per hour across all of India/global | Know within ~30–60 min (beats WhatsApp groups) |
| Registration closes / deadline extended | Daily-ish | Correct within an hour of the change |
| Prize/description edits | Rarely | Daily is fine |

- Polling 50+ sources every 3 min means **~14,000+ fetches/day per source page**. That's the fastest way
  to get IP-blocked, and some sites forbid automated access (Devpost's terms returned 403 to our fetcher,
  so they couldn't be checked; review each source's terms and robots.txt before increasing frequency).
- **Recommended: tiered scheduler.**
  - Tier A (Unstop, Devfolio, Devpost, MLH, lablab): every **15–30 min**, using their public
    JSON/listing endpoints with `ETag`/`If-Modified-Since`, so unchanged responses cost almost nothing.
  - Tier B (other platforms, Luma calendars): **hourly**.
  - Tier C (web discovery: news, watchlist, HN): **every 6–24 h**.
  - **Organizer submissions + verification:** instant. This is how you beat every scraper on freshness.
  - Per-event re-check: hourly for events closing within 48 h (when people actually need precision).
- **Where it can run:**
  - GitHub Actions (current): min 5-minute schedule, runs can be delayed or dropped under load. Free
    and unlimited **only for public repos**; a private repo gets 2,000 min/month, which runs out at
    roughly a 30-minute cadence. Scheduled workflows in public repos auto-disable after 60 days without
    activity.
  - Cloudflare Workers **Free** can't host the crawler: 10 ms CPU per cron run, 50 subrequests, 5 cron
    triggers.
  - Cloudflare Workers **Paid ($5/mo)**: 30 s CPU per run for sub-hourly crons, 10,000 subrequests,
    250 cron triggers, plus Queues to fan out one message per source. **This is the right home** once
    you pay anything at all.

### 4.2 Coverage: "all important events"

- Target **≥ 90% of a golden set** of real Indian events (you already have `tests/golden-set.json`) and
  ≥ 80% of global ones. Hackathon Radar claims 96%.
- Missing sources worth adding (free, mostly JSON/HTML): **ETHGlobal, DoraHacks, Kaggle, Hack Club,
  Luma calendars (theHackCalendar, AI communities), HackerEarth (present), MyGov/SIH/AICTE, Hack2skill,
  Devnovate, KonfHub, college fest sites, Google Developer Groups / GDSC events.**
- **Organizer submission form** with light verification. Free coverage that also makes organizers
  your future paying customers.
- **Quality and scam score** (prize verified? organizer history? official domain? fee charged?). Fake
  or pay-to-enter "hackathons" are a known problem in India, and nobody solves it for students.

### 4.3 Database for 100,000 users

Assume 100k registered users → ~30–40k monthly active → ~5–10k daily active (typical 10% DAU/registered
for a seasonal product).

| Layer | Current | At 100k users | Notes |
|---|---|---|---|
| Events | Cloudflare D1 | D1 fine (thousands of rows; reads are cheap). Add FTS5 full-text search. | Free: 5M row reads/day, 100k writes/day, 5 GB |
| Users, saved, prefs, profiles | Supabase Postgres | Supabase **Pro** ($25/mo: 100k MAU, 8 GB DB, 250 GB egress, never paused) | Free plan: 50k MAU, 500 MB DB, **pauses after 1 week of inactivity** |
| Page/API traffic | Workers | 10k DAU × ~20 requests = 200k/day, **over the Free limit of 100k/day**, so Workers Paid ($5) | Paid: 10M requests/month included |
| Caching | none | Cache event listings at the edge (`Cache-Control` / Cache API) for 60 s | Turns 200k requests into a few thousand D1 reads |

The database itself is not the hard part. Postgres on Supabase Pro handles 100k users easily. What
matters is **row-level security, indexes, and edge caching of the public event list**.

### 4.4 In-app chat for teams

**Should you build it?** Be careful. Hackathon teams already live on Discord and WhatsApp, and every
event runs its own Discord. Chat that loses to WhatsApp is effort spent for nothing. What's actually
missing is **finding the team**, not talking to it.

**Recommended order:**
1. **Team finder first:** profiles (skills, college, links), a "looking for team" toggle per event,
   team listings with open roles, request/accept. Cross-platform, which no host offers.
2. **Lightweight team room second:** team page with members, shared checklist (registration done,
   idea, submission), deadline countdown, and a short message thread.
3. **Full real-time chat only if teams use the rooms.** Moderation and reporting are mandatory
   (see legal below).

**Technology options:**

| Option | Free tier | Cost at scale (est.) | Fit |
|---|---|---|---|
| **Cloudflare Durable Objects** (one object per team, WebSocket Hibernation, SQLite storage) | Free plan: 100k requests/day, 5 GB SQLite. Hibernated sockets aren't billed for duration; incoming WS messages billed 20:1 | ~$5–15/mo for thousands of active teams | **Best fit**: same platform as the app, near-free |
| Supabase Realtime (Broadcast) | 200 concurrent connections, 2M messages/mo | Pro: 500 connections + 5M messages, then $10 per 1,000 connections and $2.50/M messages | Easy, but connection caps hit early; deliveries count per recipient |
| Ably | 6M messages/mo, 200 connections | Counts every delivery | Good SDK; caps hit early |
| Stream Chat | 2,000 chat MAU (Maker plan free if < 5 people and < $10k/mo revenue) | Paid plans beyond that | Fastest to ship (UI kits, moderation), but you outgrow the free tier at 2k chatters |

Example load: 2,000 active teams × 4 members × 50 messages/day = 400k sends/day ≈ 12M/month; with 4
recipients each ≈ 48M deliveries. On Supabase Pro that is ≈ $100/month in message overage alone. On
Durable Objects it is ≈ 0.6M billable requests, inside the paid plan's included 1M.

### 4.5 Notifications (the retention engine)

| Channel | Free tier | Fit for India |
|---|---|---|
| **Telegram bot** | Free, unlimited | Good; dev students use it. Ship first. |
| **Web Push** (VAPID, self-sent from a Worker) | Free | Works on Android Chrome; iOS only for installed PWAs |
| Email digest (Resend) | 3,000/mo, 100/day | Fine for early users; at 100k users use Amazon SES (≈ $0.10 per 1,000) or Brevo |
| OneSignal push | Free up to 10k subscribers per send | Optional |
| WhatsApp Business API | Paid per conversation | Most powerful in India, but costs money; use a free **WhatsApp Channel** you post to instead |

### 4.6 UI: "stellar but easy"

The UI is already WEST's strongest asset. To make it *easy*:
- **Public browsing** (no wall), with sign-in prompted at the moment of value (save, alert, team).
- One-tap **eligibility profile** at onboarding (student year, city, interests) driving a "For you"
  feed.
- **PWA install** (home-screen icon, offline saved list, push on Android).
- Lighthouse/Core Web Vitals pass on a mid-range Android over 4G (still an open item from Phase 7).
  India is mobile-first, so the WebGL globe must stay optional.

### 4.7 Legal and compliance (needed before chat or a large user base)

- **DPDP Act + Rules (India):** rules notified 14 Nov 2025, with most obligations in force by
  **12 May 2027**. Anyone **under 18 is a child**; you need **verifiable parental consent** and must
  not track them or target ads at them. Many hackathon users are school/first-year students. Either
  require 18+ at sign-up or build the parental-consent flow. You also need a clear notice, consent,
  deletion, and breach process. Your Privacy tab is a start.
- **IT Rules 2021 (intermediaries):** once users can post messages, you need a grievance officer
  contact, a takedown process and reporting tools.
- **Scraping:** stick to public listing data, honor robots.txt, link back to the source (you do), don't
  copy full descriptions or images wholesale, and prefer official feeds/partnerships for the big
  platforms. Before raising crawl frequency, check each source's terms; we couldn't read Devpost's
  (403) or Unstop's (cookie wall).

---

## 5. Cost model

All prices in US$ per month, from each vendor's public pricing page (2026).

| Stage | Users | Stack | Cost |
|---|---|---|---|
| **0. Validate** | 0 – 2k | Workers Free + D1 Free + Supabase Free + GitHub Actions (public repo) + Telegram bot + Web Push + Resend free | **$0** + domain (~$10–15/year) |
| **1. Grow** | 2k – 30k | **Workers Paid $5** (crawler on Cron + Queues, more requests), Supabase Free (watch 500 MB + pausing), Durable Objects for team rooms | **~$5–10** |
| **2. 100k registered** | ~35k MAU, ~10k DAU | Workers Paid $5 + usage ~$5–20; **Supabase Pro $25** (+ Small compute $15 if needed); Durable Objects chat ~$5–15; SES email ~$10–40; error tracking (Sentry free) | **~$50–120** (≈ ₹4k–10k) |
| Optional | Any | Stream Chat instead of DO (paid beyond 2k chat MAU), WhatsApp Business API, paid search/LLM for discovery | Adds tens to hundreds of $ |

**Free tiers cover the product up to the point where it has proven itself.** The first real bill
($5 Workers Paid) buys reliable crawling and is worth it as soon as you have users. Supabase Pro ($25)
becomes necessary around 50k MAU, or earlier if the 500 MB database or inactivity pausing bites.

---

## 6. Current issues (prioritized)

| # | Issue | Why it matters | Fix |
|---|---|---|---|
| 1 | **Never deployed; zero users** | Nothing is validated; no feedback loop | Deploy to Cloudflare with a domain this week |
| 2 | **Whole app behind sign-in** (changed 2026-10-07) | Kills SEO and trial; an aggregator lives on organic search and sharing | Public Explore + event pages; sign-in for save/alerts/teams |
| 3 | **Large local changes not committed** (phases 8–11, debug passes) | One bad disk or reset loses weeks of work | Commit after verifying sign-in |
| 4 | **Coverage 9 sources / ~420 events vs competitor 51+ / ~1,500** | "All important events" is the core promise | Add Tier A/B sources + organizer submission; track golden-set coverage |
| 5 | **No push channel** (tab-open notifications only) | Low-frequency product without push = no retention | Telegram bot, Web Push, weekly digest |
| 6 | **Crawler on GitHub Actions every 3 h** | Slow; schedule can be delayed/dropped; private-repo minutes cap | Workers Paid cron + Queues with tiered schedule |
| 7 | **No public, indexable event/city/theme pages** | No organic traffic | SSR event pages, `/hackathons/in/bangalore`, `/hackathons/ai`, sitemap, OG images |
| 8 | **No analytics** | Can't measure retention or which features work | Cloudflare Web Analytics (free) + a few product events stored in Supabase/PostHog free |
| 9 | **No eligibility data model** | The most painful filter for Indian students is missing | Extract eligibility fields in adapters (year, team size, fee, gender, region) |
| 10 | **No trust/quality signal** | Fake and fee-charging events hurt students | Quality score from organizer, domain, prize, fee |
| 11 | **Child-data compliance (DPDP)** unaddressed | Legal exposure before May 2027 | Age gate (18+) now; parental-consent flow later if needed |
| 12 | Phase 7 open items (no Lighthouse, no screen-reader pass, .ics not tested in a real calendar) | Quality debt | Close during M1 |

---

## 7. Milestones: project → product

Each milestone has an **exit metric**. Don't start the next one until the current metric is met; that
is how you avoid building chat for nobody.

### M0: Ship and listen (1–2 weeks, $0)
- Deploy app + D1 + crawler; buy a domain.
- Make Explore and event detail **public**; keep sign-in for personal features.
- Commit the pending work; add Cloudflare Web Analytics and a feedback button.
- Give it to 50–100 students (college clubs, WhatsApp groups, your network).
- **Exit:** 100 sign-ups, 25 weekly returning users, 10 user interviews written up.

### M1: Coverage and freshness (3–4 weeks, $0–5)
- Tiered scheduler on Workers Paid Cron + Queues (Tier A 15–30 min with ETag; B hourly; C daily).
- Add 10–15 sources (ETHGlobal, DoraHacks, Kaggle, Hack Club, Luma calendars, Hack2skill, SIH/MyGov,
  KonfHub, GDG…); organizer **submit-an-event** form with review queue.
- Eligibility fields + filters; quality/scam score v1; per-source health dashboard.
- **Exit:** ≥ 90% India golden-set coverage, ≥ 1,000 open events, new Tier A events visible within
  30 min.

### M2: Retention through push (3 weeks, $0)
- Telegram bot (subscribe to filters, deadline reminders), Web Push, weekly email digest.
- "For you" feed from the eligibility profile; PWA install.
- **Exit:** ≥ 30% of active users enable some alert; D30 retention ≥ 20%. *If you miss this
  badly, revisit the thesis before going further.*

### M3: Growth through SEO and community (ongoing, $0)
- SSR event pages, city/theme/college landing pages, sitemaps, structured data (schema.org `Event`),
  share cards.
- Public WhatsApp/Telegram channel auto-posting the best new events daily; campus ambassadors.
- **Exit:** 5,000 monthly organic visitors; 2,000 registered users.

### M4: Teams (4–6 weeks, ~$5–15)
- Profiles (skills, college, links, Hack Passport-style history from saved/attended events).
- "Looking for team" per event, team listings with open roles, request/accept, team page with
  checklist + countdown.
- Team rooms with real-time messages on **Durable Objects** (hibernating WebSockets), with report/block,
  moderation, grievance contact. 18+ gate or parental consent per DPDP.
- **Exit:** ≥ 15% of active users create or join a team; ≥ 40% of teams send messages in week 1.

### M5: Scale and sustainability (when users > 30k, ~$50–120/mo)
- Supabase Pro, edge caching, load test (k6) at 10k DAU, backups, error tracking, status page.
- Revenue experiments: featured listings for organizers, promoted college fests, sponsor placements,
  a public API (Radar shows API + MCP demand exists), recruiter access to opt-in profiles.
- **Exit:** 100k registered users; infra cost < revenue, or a decision on funding.

---

## 8. Most effective solutions (in one list)

1. **Deploy now, open the doors** (public browsing). Every other decision depends on real users.
2. **Win India before the world.** Deeper Indian coverage + eligibility filters + WhatsApp/Telegram
   delivery is a gap Hackathon Radar, Devpost and MLH don't fill.
3. **Push beats pull.** Alerts and reminders are the retention engine; build them before chat.
4. **Freshness by tier, not by brute force.** 15–30 min for big sources with conditional requests,
   instant for organizer submissions. Don't poll everything every 3 minutes.
5. **Teams are the moat, chat is a feature.** Cross-platform team finding first; real-time rooms on
   Durable Objects only once teams form.
6. **Stay on Cloudflare + Supabase.** $0 until validated; ~$5 when you need reliable crawling;
   ~$50–120/month at 100k users.
7. **Own trust.** Quality/scam scoring and verified organizers give WEST a reason to exist beyond
   "a list".
8. **Measure every milestone** and be willing to pivot if retention doesn't appear after M2.

---

## Sources

Competitors and market
- [Hackathon Radar](https://www.hackathonradar.com/) · [Discover page](https://www.hackathonradar.com/discover) · [Product Hunt listing](https://www.producthunt.com/products/hackathon-radar)
- [hackathons.space](https://www.hackathons.space/) · [All Hackathons](https://allhackathons.com/) · [hackathon.com](https://www.hackathon.com/) · [Digitomize](https://digitomize.com/hackathons) · [HackTrack-EU](https://github.com/lorenzopalaia/HackTrack-EU) · [Hackalist](https://github.com/Hackalist/Hackalist.github.io)
- [Devpost stats (yespress)](https://yespress.io/devpost) · [Apify hackathon aggregator](https://apify.com/aurumworks/hackathon-aggregator)
- [Unstop funding (Inc42)](https://inc42.com/buzz/unstop-raises-5-mn-japans-mynavi-students-freshers-jobs) · [YourStory roundup Dec 2025](https://yourstory.com/2025/12/startup-news-updates-daily-roundup-december-4-2025)
- [Devfolio about](https://devfolio.co/about) · [ETHMumbai 2026](https://devfolio.co/blog/ethmumbai2026/) · [Polygon sponsorship on Devfolio](https://devfolio.co/blog/announcing-monetary-sponsorship-for-all-community-hackathons-on-devfolio-by-polygon/)
- [MLH 2026 season](https://blog.mlh.com/welcome-to-the-2026-hackathon-season-07-08-2025) · [DoraHacks](https://dev.to/dorahacks/dorahacks-must-attend-hackathons-2026-january-1o90)
- [SIH 2025 numbers (Careers360)](https://news.careers360.com/iit-kharagpur-hosts-sih-2025-hardware-grand-finale-platinum-jubilee-smart-india-hackathon-education-ministry-aicte-innovation-cell/amp)
- [GitHub Octoverse 2025](https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/) · [India top OSS hub (OpenSourceForU)](https://www.opensourceforu.com/2025/10/github-names-india-the-top-global-hub-for-open-source-developers-in-2025/)
- [GitHub discussion: finding hackathons](https://github.com/orgs/community/discussions/166537) · [Where to find hackathons (DEV)](https://dev.to/divyansh2375/where-to-find-hackathons-4178) · [theHackCalendar (Luma)](https://luma.com/theHackCalendar)
- [Hackathon motivation study (arXiv)](https://arxiv.org/pdf/2402.05339) · [TU Delft participation survey](https://research.tudelft.nl/en/datasets/survey-data-and-its-analysis-of-the-reasons-for-participating-in-/)
- [What happened to SimplyHired](https://whatjobs.com/news/what-happened-to-simplyhired/)
- Team finders: [DevMatchups](https://github.com/harsh3dev/DevMatchups) · [HackBud](https://www.trendhunter.com/trends/hackbud) · [Devpost team-up (Atlassian Codegeist)](https://community.developer.atlassian.com/t/build-your-dream-team-codegeist-2022/61573)

Infrastructure and pricing
- [Supabase pricing](https://supabase.com/pricing) · [Supabase Realtime benchmarks](https://supabase.com/docs/guides/realtime/benchmarks) · [Realtime limits](https://supabase.com/docs/guides/realtime/limits.md)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing)
- [GitHub Actions schedule event](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows)
- [Stream free tier](https://agentdeals.dev/vendor/stream) · [Ably free tier](https://agentdeals.dev/vendor/ably) · [Resend free tier](https://automationatlas.io/answers/resend-free-tier-explained-2026/) · [OneSignal pricing](https://www.capterra.com/p/163452/OneSignal/pricing)

Legal
- [DPDP Rules notified, phased to 12 May 2027 (AZB)](https://www.azbpartners.com/bank/indias-digital-personal-data-protection-act-phased-rollout-and-key-compliance-milestones/) · [PIB DPDP Rules PDF](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf) · [Children's data under DPDP (KS&K)](https://ksandk.com/data-protection-and-data-privacy/childrens-data-protection-under-indias-dpdp-rules/)
