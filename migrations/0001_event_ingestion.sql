CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  source_url TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  first_indexed_at TEXT NOT NULL,
  last_indexed_at TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS events_active_last_indexed
  ON events (is_active, last_indexed_at DESC);

CREATE TABLE IF NOT EXISTS source_status (
  source_id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crawl_runs (
  id TEXT PRIMARY KEY,
  checked_at TEXT NOT NULL,
  state TEXT NOT NULL,
  indexed_count INTEGER NOT NULL,
  source_count INTEGER NOT NULL
);
