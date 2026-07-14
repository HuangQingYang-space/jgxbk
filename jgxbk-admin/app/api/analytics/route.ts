import { requireSession } from "../../../lib/auth";
import { ensureSchema } from "../../../lib/db-init";
import { getBindings } from "../../../lib/platform";

function chinaDate(offsetDays = 0) {
  const date = new Date(Date.now() + 8 * 3600_000 + offsetDays * 86400_000);
  return date.toISOString().slice(0, 10);
}
function validDate(value: string | null, fallback: string) { return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback; }
function startIso(day: string) { return new Date(`${day}T00:00:00+08:00`).toISOString(); }
function nextDayIso(day: string) { return new Date(new Date(`${day}T00:00:00+08:00`).getTime() + 86400_000).toISOString(); }

export async function GET(request: Request) {
  await ensureSchema();
  const auth = await requireSession(request);
  if (auth.response) return auth.response;
  const url = new URL(request.url);
  const from = validDate(url.searchParams.get("from"), chinaDate(-29));
  const to = validDate(url.searchParams.get("to"), chinaDate());
  const start = startIso(from);
  const end = nextDayIso(to);
  if (start >= end || (new Date(end).getTime() - new Date(start).getTime()) > 366 * 86400_000) return Response.json({ error: "日期区间无效或超过 366 天" }, { status: 400 });
  const duration = new Date(end).getTime() - new Date(start).getTime();
  const previousStart = new Date(new Date(start).getTime() - duration).toISOString();
  const { DB } = getBindings();
  const [totals, previous, daily, hourly, topPaths] = await Promise.all([
    DB.prepare(`SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors, (SELECT COUNT(*) FROM visitor_first_seen WHERE first_seen_at >= ? AND first_seen_at < ?) AS new_visitors FROM analytics_events WHERE event_type = 'page_view' AND occurred_at >= ? AND occurred_at < ?`).bind(start, end, start, end).first(),
    DB.prepare(`SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors, (SELECT COUNT(*) FROM visitor_first_seen WHERE first_seen_at >= ? AND first_seen_at < ?) AS new_visitors FROM analytics_events WHERE event_type = 'page_view' AND occurred_at >= ? AND occurred_at < ?`).bind(previousStart, start, previousStart, start).first(),
    DB.prepare(`SELECT date(occurred_at, '+8 hours') AS day, COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors, (SELECT COUNT(*) FROM visitor_first_seen v WHERE date(v.first_seen_at, '+8 hours') = date(e.occurred_at, '+8 hours')) AS new_visitors FROM analytics_events e WHERE event_type = 'page_view' AND occurred_at >= ? AND occurred_at < ? GROUP BY day ORDER BY day`).bind(start, end).all(),
    DB.prepare(`SELECT CAST(strftime('%H', occurred_at, '+8 hours') AS INTEGER) AS hour, COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors FROM analytics_events WHERE event_type = 'page_view' AND occurred_at >= ? AND occurred_at < ? GROUP BY hour ORDER BY hour`).bind(start, end).all(),
    DB.prepare(`SELECT path, COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS visitors FROM analytics_events WHERE event_type = 'page_view' AND occurred_at >= ? AND occurred_at < ? GROUP BY path ORDER BY views DESC LIMIT 12`).bind(start, end).all(),
  ]);
  return Response.json({ range: { from, to }, totals, previous, daily: daily.results, hourly: hourly.results, topPaths: topPaths.results }, { headers: { "Cache-Control": "no-store" } });
}
