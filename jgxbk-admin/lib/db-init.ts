import { getBindings } from "./platform";

const statements = [
  `CREATE TABLE IF NOT EXISTS admin_users (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'editor', enabled INTEGER NOT NULL DEFAULT 1, must_change_password INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_login_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, csrf_token TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, ip_hash TEXT NOT NULL, success INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS content_items (id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', secondary TEXT NOT NULL DEFAULT '', link_url TEXT NOT NULL DEFAULT '', media_url TEXT NOT NULL DEFAULT '', storage_key TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, enabled INTEGER NOT NULL DEFAULT 1, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT, username TEXT NOT NULL, action TEXT NOT NULL, resource_type TEXT NOT NULL, resource_id TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '{}', ip_hash TEXT NOT NULL DEFAULT '', user_agent TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS analytics_events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_type TEXT NOT NULL DEFAULT 'page_view', visitor_id TEXT NOT NULL, path TEXT NOT NULL DEFAULT '/', referrer TEXT NOT NULL DEFAULT '', occurred_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS visitor_first_seen (visitor_id TEXT PRIMARY KEY, first_seen_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON admin_sessions(expires_at)`,
  `CREATE INDEX IF NOT EXISTS attempts_lookup_idx ON login_attempts(username, ip_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS content_type_order_idx ON content_items(type, sort_order)`,
  `CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_logs(created_at)`,
  `CREATE INDEX IF NOT EXISTS analytics_time_idx ON analytics_events(occurred_at)`,
  `CREATE INDEX IF NOT EXISTS analytics_visitor_idx ON analytics_events(visitor_id, occurred_at)`,
];

let ready: Promise<void> | null = null;

export function ensureSchema() {
  if (!ready) ready = (async () => {
    const { DB } = getBindings();
    await DB.batch(statements.map((sql) => DB.prepare(sql)));
  })();
  return ready;
}
