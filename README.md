# WEST

WEST (Web Event Scraping Tool) is a hackathon discovery index: a crawler keeps open hackathons from many
sources in Cloudflare D1, and a TanStack Start app lists, filters and saves them.

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Production event ingestion

WEST indexes only configured public sources that currently return usable live discovery feeds: Unstop,
Reskilll, and AngelHack. The intake pipeline rejects listings whose registration deadline or end date has
passed; sources with explicit listing status are further restricted to open registration.

Results are durable only when the app and the crawler are both bound to the same Cloudflare D1 database.
The dedicated crawler Worker is intentionally separate from the Nitro app output, so its Cloudflare
Cron Trigger can run independently every six hours.

1. Authenticate Wrangler with the Cloudflare account that will host the crawler, then create a database:

   ```sh
   npx wrangler d1 create west-events
   ```

2. Copy `wrangler.event-crawler.jsonc.example` to `wrangler.event-crawler.jsonc`, replace the database ID,
   then apply the schema:

   ```sh
   npx wrangler d1 execute west-events --remote --file=migrations/0001_event_ingestion.sql
   ```

3. Deploy the crawler Worker:

   ```sh
   npx wrangler deploy --config wrangler.event-crawler.jsonc
   ```

4. Bind that same D1 database to the production WEST application as `EVENTS_DB`. The app automatically reads
   the binding at request time; the crawler writes the event records and source health to it.

Local Vite previews use a memory fallback when no D1 binding is present. In this sandbox, outbound source requests
from the local app are blocked, so a failed local crawl is not evidence that a public source has no events.

### Crawling from GitHub Actions

`.github/workflows/crawl.yml` runs the crawler every three hours on GitHub Actions and writes to the same
D1 database through Cloudflare's REST API. Add these repository secrets (Settings → Secrets and variables →
Actions):

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`: a token with **Account → D1 → Edit** permission
- `D1_DATABASE_ID`: the `database_id` from `wrangler.app.jsonc`

Locally:

```sh
npm test            # parser tests against saved responses in tests/fixtures
npm run crawl:dry   # crawl without a database; prints per-source health and coverage
```

Coverage is measured against `tests/golden-set.json`, a hand-picked list of real open hackathons. Add events
you expect WEST to find; entries are skipped automatically after their `closesOn` date.

### Adding a source

Add an entry to `SOURCE_DEFINITIONS` in `src/server/ingestion/sources.ts`. Reuse an adapter from
`src/server/ingestion/adapters.ts` when the site fits one (for example `jsonld`), otherwise add a new adapter
plus a saved response under `tests/fixtures` and a test.

### Web discovery (company sites, news, Hacker News)

The GitHub Actions crawler also runs `src/server/ingestion/discovery`, which finds hackathons that are not on
the dedicated platforms:

- **Watchlist** (`discovery/watchlist.ts`): company event pages scanned for hackathon links, plus a news query
  per company. Pages on a watched company's domain show as official listings.
- **News**: Bing News RSS (past month) for general and per-company queries. Articles are followed one hop to
  the event page they link.
- **Hacker News**: recent stories mentioning hackathons.

Each page is classified as an open event, a closed event, a news article or irrelevant. Open events with dates
and a registration call to action (or schema.org event data) are published. Uncertain ones and news that
announces registration without a findable event page are listed under "Needs review" and "News leads" in the
crawl summary. To act on them, edit `discovery/curated.ts`:

- `APPROVED_URLS`: always publish this page while its dates are open
- `BLOCKED_DOMAINS`: never consider this site

Set `WEST_DEBUG=1` when running `npm run crawl:dry` to log how every page was classified.

## Accounts and user data

Optional sign-in (Google or email) is backed by Supabase. Copy `.env.example` to `.env.local` and fill in the
two public values; without them the app runs as a guest-only app. `migrations/` is Cloudflare D1 (events);
`supabase/migrations/` is Supabase (accounts and user data). Setup: `.planning/SUPABASE-SETUP.md`.
