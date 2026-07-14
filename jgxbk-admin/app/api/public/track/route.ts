import { publicCors, publicOptions } from "../../../../lib/cors";
import { ensureSchema } from "../../../../lib/db-init";
import { getBindings } from "../../../../lib/platform";

export async function OPTIONS(request: Request) { return publicOptions(request); }

export async function POST(request: Request) {
  await ensureSchema();
  const cors = publicCors(request);
  if (!cors["Access-Control-Allow-Origin"]) return Response.json({ error: "origin_not_allowed" }, { status: 403 });
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const visitorId = String(input.visitorId ?? "").trim().slice(0, 80);
  const eventType = String(input.eventType ?? "page_view").trim().slice(0, 30);
  const path = String(input.path ?? "/").trim().slice(0, 300) || "/";
  const referrer = String(input.referrer ?? "").trim().slice(0, 500);
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId) || eventType !== "page_view" || !path.startsWith("/")) return Response.json({ error: "invalid_event" }, { status: 400, headers: cors });
  const now = new Date().toISOString();
  const { DB } = getBindings();
  await DB.batch([
    DB.prepare(`INSERT OR IGNORE INTO visitor_first_seen (visitor_id, first_seen_at) VALUES (?, ?)`).bind(visitorId, now),
    DB.prepare(`INSERT INTO analytics_events (event_type, visitor_id, path, referrer, occurred_at) VALUES (?, ?, ?, ?, ?)`).bind(eventType, visitorId, path, referrer, now),
  ]);
  return Response.json({ ok: true }, { headers: { ...cors, "Cache-Control": "no-store" } });
}
