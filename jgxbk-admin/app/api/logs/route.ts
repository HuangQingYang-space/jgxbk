import { requireSession } from "../../../lib/auth";
import { ensureSchema } from "../../../lib/db-init";
import { getBindings } from "../../../lib/platform";

type LogRow = { id: number; username: string; action: string; resource_type: string; resource_id: string; details: string; ip_hash: string; user_agent: string; created_at: string };
function isoBoundary(value: string | null, end = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return end ? "9999-12-31T23:59:59.999Z" : "0000-01-01T00:00:00.000Z";
  return new Date(`${value}T${end ? "23:59:59.999" : "00:00:00"}+08:00`).toISOString();
}

export async function GET(request: Request) {
  await ensureSchema();
  const auth = await requireSession(request, true);
  if (auth.response) return auth.response;
  const url = new URL(request.url);
  const username = (url.searchParams.get("username") ?? "").trim().slice(0, 40);
  const action = (url.searchParams.get("action") ?? "").trim().slice(0, 60);
  const limit = Math.max(10, Math.min(200, Number(url.searchParams.get("limit")) || 100));
  const from = isoBoundary(url.searchParams.get("from"));
  const to = isoBoundary(url.searchParams.get("to"), true);
  const result = await getBindings().DB.prepare(`SELECT id, username, action, resource_type, resource_id, details, ip_hash, user_agent, created_at FROM audit_logs WHERE created_at >= ? AND created_at <= ? AND (? = '' OR username LIKE '%' || ? || '%') AND (? = '' OR action = ?) ORDER BY created_at DESC LIMIT ?`).bind(from, to, username, username, action, action, limit).all();
  const logs = (result.results as unknown as LogRow[]).map((row) => ({ ...row, details: (() => { try { return JSON.parse(row.details); } catch { return {}; } })(), ip_hash: row.ip_hash ? `${row.ip_hash.slice(0, 12)}…` : "" }));
  return Response.json({ logs }, { headers: { "Cache-Control": "no-store" } });
}
