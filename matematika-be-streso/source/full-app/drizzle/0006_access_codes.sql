CREATE TABLE IF NOT EXISTS lesson_access_codes (
  hash TEXT PRIMARY KEY NOT NULL,
  id TEXT UNIQUE NOT NULL,
  order_id TEXT NOT NULL REFERENCES lesson_orders(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('lesson', 'topic', 'grade')),
  recipient TEXT NOT NULL,
  target TEXT,
  paths TEXT,
  expires INTEGER
);
