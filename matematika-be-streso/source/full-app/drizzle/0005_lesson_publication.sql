-- Missing publication rows are inactive. This leaves existing content and orders intact.
-- The Worker also creates these tables for branch-triggered deployments.
CREATE TABLE IF NOT EXISTS lesson_publication (
  path TEXT PRIMARY KEY NOT NULL,
  active INTEGER NOT NULL DEFAULT 0 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS lesson_order_publication (
  order_id TEXT PRIMARY KEY NOT NULL REFERENCES lesson_orders(id) ON DELETE CASCADE,
  paths TEXT NOT NULL
);
