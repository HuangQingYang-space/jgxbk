import { hashPassword, requireSession, verifyPassword } from "../../../lib/auth";
import { writeAudit } from "../../../lib/audit";
import { getBindings } from "../../../lib/platform";

export async function GET(request: Request) {
  const auth = await requireSession(request, true);
  if (auth.response) return auth.response;
  const result = await getBindings().DB.prepare(`SELECT id, username, role, enabled, must_change_password, created_at, last_login_at FROM admin_users ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END, created_at`).all();
  return Response.json({ users: result.results }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const auth = await requireSession(request);
  if (auth.response || !auth.session) return auth.response;
  const payload = await request.json().catch(() => ({})) as { action?: string; id?: string; username?: string; password?: string; currentPassword?: string };
  const { DB } = getBindings();
  const now = new Date().toISOString();

  if (payload.action === "change_own_password") {
    if ((payload.password ?? "").length < 12) return Response.json({ error: "新密码至少需要 12 位" }, { status: 400 });
    const row = await DB.prepare(`SELECT password_hash, password_salt FROM admin_users WHERE id = ?`).bind(auth.session.user.id).first<{ password_hash: string; password_salt: string }>();
    if (!row || !await verifyPassword(payload.currentPassword ?? "", row.password_salt, row.password_hash)) return Response.json({ error: "当前密码不正确" }, { status: 400 });
    const next = await hashPassword(payload.password ?? "");
    await DB.prepare(`UPDATE admin_users SET password_hash = ?, password_salt = ?, must_change_password = 0, updated_at = ? WHERE id = ?`).bind(next.hash, next.salt, now, auth.session.user.id).run();
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "change_password", resourceType: "account", resourceId: auth.session.user.id });
    return Response.json({ ok: true });
  }

  if (auth.session.user.role !== "owner") return Response.json({ error: "只有负责人可以管理白名单" }, { status: 403 });

  if (payload.action === "create") {
    const username = (payload.username ?? "").trim().toLowerCase();
    if (!/^[a-z0-9_-]{3,40}$/.test(username)) return Response.json({ error: "用户名只能使用小写字母、数字、下划线或短横线" }, { status: 400 });
    if ((payload.password ?? "").length < 12) return Response.json({ error: "临时密码至少需要 12 位" }, { status: 400 });
    const credentials = await hashPassword(payload.password ?? "");
    const id = crypto.randomUUID();
    try { await DB.prepare(`INSERT INTO admin_users (id, username, password_hash, password_salt, role, enabled, must_change_password, created_at, updated_at) VALUES (?, ?, ?, ?, 'editor', 1, 1, ?, ?)`).bind(id, username, credentials.hash, credentials.salt, now, now).run(); }
    catch { return Response.json({ error: "该用户名已经存在" }, { status: 409 }); }
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "create_user", resourceType: "account", resourceId: id, details: { username, role: "editor" } });
    return Response.json({ ok: true, id }, { status: 201 });
  }

  const target = await DB.prepare(`SELECT id, username, enabled, role FROM admin_users WHERE id = ?`).bind(payload.id ?? "").first<{ id: string; username: string; enabled: number; role: string }>();
  if (!target) return Response.json({ error: "账号不存在" }, { status: 404 });
  if (target.id === auth.session.user.id) return Response.json({ error: "不能停用或重置当前负责人账号" }, { status: 400 });
  if (payload.action === "toggle") {
    await DB.prepare(`UPDATE admin_users SET enabled = ?, updated_at = ? WHERE id = ?`).bind(target.enabled ? 0 : 1, now, target.id).run();
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: target.enabled ? "disable_user" : "enable_user", resourceType: "account", resourceId: target.id, details: { username: target.username } });
    return Response.json({ ok: true });
  }
  if (payload.action === "reset_password") {
    if ((payload.password ?? "").length < 12) return Response.json({ error: "临时密码至少需要 12 位" }, { status: 400 });
    const credentials = await hashPassword(payload.password ?? "");
    await DB.prepare(`UPDATE admin_users SET password_hash = ?, password_salt = ?, must_change_password = 1, updated_at = ? WHERE id = ?`).bind(credentials.hash, credentials.salt, now, target.id).run();
    await DB.prepare(`DELETE FROM admin_sessions WHERE user_id = ?`).bind(target.id).run();
    await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "reset_password", resourceType: "account", resourceId: target.id, details: { username: target.username } });
    return Response.json({ ok: true });
  }
  return Response.json({ error: "不支持的操作" }, { status: 400 });
}
