CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  created_at TEXT NOT NULL,
  sid TEXT,
  visitor_key TEXT
);
CREATE INDEX IF NOT EXISTS shipsite_events_created ON shipsite_events (created_at);
CREATE INDEX IF NOT EXISTS shipsite_events_visitor ON shipsite_events (visitor_key, created_at);
