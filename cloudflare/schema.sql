-- ==========================================================================
-- ROJEL NIGERIA LIMITED — CLOUDFLARE D1 (EDGE SQLITE) SCHEMA
-- Apply locally:  npx wrangler d1 execute rojel-nigeria-db --local --file=./cloudflare/schema.sql
-- Apply remote:   npx wrangler d1 execute rojel-nigeria-db --remote --file=./cloudflare/schema.sql
-- ==========================================================================

CREATE TABLE IF NOT EXISTS site_content (
  slug TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS project_inquiries (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  organization TEXT DEFAULT '',
  contact_info TEXT DEFAULT '',
  discipline TEXT NOT NULL,
  terrain TEXT DEFAULT 'Onshore',
  preferred_hub TEXT DEFAULT 'Enugu (HQ)',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created
  ON project_inquiries (status, created_at DESC);

CREATE TABLE IF NOT EXISTS admin_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
