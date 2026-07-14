import { writeAudit } from "../../../lib/audit";
import { requireSession } from "../../../lib/auth";
import { ensureSchema } from "../../../lib/db-init";
import { getBindings } from "../../../lib/platform";

const allowedTypes = new Set(["gallery", "banner", "qr"]);
const clip = (value: unknown, limit: number) => String(value ?? "").trim().slice(0, limit);
const asEnabled = (value: unknown) => value === false || value === 0 ? 0 : 1;

function safeLink(value: unknown) {
  const link = clip(value, 500);
  if (!link) return "";
  try {
    const url = new URL(link);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch { return ""; }
}

export async function GET(request: Request) {
  await ensureSchema();
  const auth = await requireSession(request);
  if (auth.response) return auth.response;
  const rows = await getBindings().DB.prepare(`SELECT id, type, title, body, secondary, link_url, media_url, storage_key, sort_order, enabled, created_by, created_at, updated_at FROM content_items ORDER BY type, sort_order, updated_at DESC`).all();
  return Response.json({ items: rows.results }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  await ensureSchema();
  const auth = await requireSession(request);
  if (auth.response || !auth.session) return auth.response;
  if (auth.session.user.must_change_password) return Response.json({ error: "请先修改初始密码" }, { status: 403 });
  const input = await request.json().catch(() => ({})) as Record<string, unknown>;
  const action = clip(input.action, 20);
  const id = clip(input.id, 80);
  const { DB, MEDIA } = getBindings();

  if (action === "delete") {
    if (!id) return Response.json({ error: "缺少内容编号" }, { status: 400 });
    const existing = await DB.prepare(`SELECT type, storage_key FROM content_items WHERE id = ?`).bind(id).first<{ type: string; storage_key: string }>();
    if (!existing) return Response.json({ error: "内容不存在" }, { status: 404 });
    await DB.prepare(`DELETE FROM content_items WHERE id = ?`).bind(id).run();
    if (existing.storage_key) await MEDIA.delete(existing.storage_key).catch(() => undefined);
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "content_delete", resourceType: existing.type, resourceId: id });
    return Response.json({ ok: true });
  }

  if (action === "toggle") {
    const enabled = asEnabled(input.enabled);
    const existing = await DB.prepare(`SELECT type FROM content_items WHERE id = ?`).bind(id).first<{ type: string }>();
    if (!existing) return Response.json({ error: "内容不存在" }, { status: 404 });
    await DB.prepare(`UPDATE content_items SET enabled = ?, updated_at = ? WHERE id = ?`).bind(enabled, new Date().toISOString(), id).run();
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "content_toggle", resourceType: existing.type, resourceId: id, details: { enabled: Boolean(enabled) } });
    return Response.json({ ok: true });
  }

  if (action !== "save") return Response.json({ error: "不支持的操作" }, { status: 400 });
  const type = clip(input.type, 20);
  if (!allowedTypes.has(type)) return Response.json({ error: "内容类型无效" }, { status: 400 });
  const itemId = id || crypto.randomUUID();
  const now = new Date().toISOString();
  const existing = await DB.prepare(`SELECT id FROM content_items WHERE id = ?`).bind(itemId).first();
  const values = {
    title: clip(input.title, 120), body: clip(input.body, 1000), secondary: clip(input.secondary, 160),
    linkUrl: safeLink(input.linkUrl), mediaUrl: clip(input.mediaUrl, 700), storageKey: clip(input.storageKey, 700),
    sortOrder: Math.max(-9999, Math.min(9999, Number(input.sortOrder) || 0)), enabled: asEnabled(input.enabled),
  };
  if (existing) {
    await DB.prepare(`UPDATE content_items SET type = ?, title = ?, body = ?, secondary = ?, link_url = ?, media_url = ?, storage_key = ?, sort_order = ?, enabled = ?, updated_at = ? WHERE id = ?`).bind(type, values.title, values.body, values.secondary, values.linkUrl, values.mediaUrl, values.storageKey, values.sortOrder, values.enabled, now, itemId).run();
  } else {
    await DB.prepare(`INSERT INTO content_items (id, type, title, body, secondary, link_url, media_url, storage_key, sort_order, enabled, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(itemId, type, values.title, values.body, values.secondary, values.linkUrl, values.mediaUrl, values.storageKey, values.sortOrder, values.enabled, auth.session.user.id, now, now).run();
  }
  await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: existing ? "content_update" : "content_create", resourceType: type, resourceId: itemId, details: { title: values.title, enabled: Boolean(values.enabled), sortOrder: values.sortOrder } });
  return Response.json({ ok: true, id: itemId });
}
