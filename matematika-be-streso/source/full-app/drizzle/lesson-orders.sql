CREATE TABLE IF NOT EXISTS lesson_orders (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  cents INTEGER NOT NULL,
  session_id TEXT UNIQUE,
  code_hash TEXT UNIQUE,
  expires_at INTEGER
);
