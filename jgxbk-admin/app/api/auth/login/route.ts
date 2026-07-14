import { createSession, hashPassword, requestIpHash, secureSecretMatch, sessionCookie, verifyPassword } from "../../../../lib/auth";
import { writeAudit } from "../../../../lib/audit";
import { ensureSchema } from "../../../../lib/db-init";
import { getBindings } from "../../../../lib/platform";

type UserRow = { id: string; username: string; password_hash: string; password_salt: string; role: "owner" | "editor"; enabled: number; must_change_password: number };

export async function POST(request: Request) {
  await ensureSchema();
  const payload = await request.json().catch(() => ({})) as { username?: string; password?: string };
  const username = (payload.username ?? "").trim().toLowerCase(); const password = payload.password ?? "";
  if (!/^[a-z0-9_-]{3,40}$/.test(username) || password.length < 1) return Response.json({ error: "用户名或密码格式不正确" }, { status: 400 });
  const { DB, ADMIN_BOOTSTRAP_PASSWORD } = getBindings();
  const ipHash = await requestIpHash(request); const windowStart = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const failures = await DB.prepare(`SELECT COUNT(*) AS count FROM login_attempts WHERE username = ? AND ip_hash = ? AND success = 0 AND created_at >= ?`).bind(username, ipHash, windowStart).first<{ count: number }>();
  if ((failures?.count ?? 0) >= 5) return Response.json({ error: "尝试次数过多，请 15 分钟后再试" }, { status: 429 });

  let bootstrapped = false;
  let user = await DB.prepare(`SELECT id, username, password_hash, password_salt, role, enabled, must_change_password FROM admin_users WHERE username = ?`).bind(username).first<UserRow>();
  if (!user && username === "xujiakang26") {
    if (!ADMIN_BOOTSTRAP_PASSWORD) return Response.json({ error: "初始密码尚未在部署环境中设置", setupRequired: true }, { status: 503 });
    if (ADMIN_BOOTSTRAP_PASSWORD.length < 12) return Response.json({ error: "初始密码至少需要 12 位，请重新设置部署密钥" }, { status: 503 });
    if (await secureSecretMatch(password, ADMIN_BOOTSTRAP_PASSWORD)) {
      const credentials = await hashPassword(password); const now = new Date().toISOString(); const id = crypto.randomUUID();
      await DB.prepare(`INSERT INTO admin_users (id, username, password_hash, password_salt, role, enabled, must_change_password, created_at, updated_at) VALUES (?, ?, ?, ?, 'owner', 1, 1, ?, ?)`).bind(id, username, credentials.hash, credentials.salt, now, now).run();
      user = { id, username, password_hash: credentials.hash, password_salt: credentials.salt, role: "owner", enabled: 1, must_change_password: 1 }; bootstrapped = true;
      await writeAudit(request, { userId: id, username, action: "bootstrap_owner", resourceType: "account", resourceId: id });
    }
  }

  const valid = Boolean(user?.enabled) && Boolean(user && (bootstrapped || await verifyPassword(password, user.password_salt, user.password_hash)));
  await DB.prepare(`INSERT INTO login_attempts (username, ip_hash, success, created_at) VALUES (?, ?, ?, ?)`).bind(username, ipHash, valid ? 1 : 0, new Date().toISOString()).run();
  if (!valid || !user) { await writeAudit(request, { username, action: "login_failed", resourceType: "session", details: { reason: user?.enabled === 0 ? "disabled" : "credentials" } }); return Response.json({ error: "用户名或密码不正确" }, { status: 401 }); }

  if (user.role === "owner" && !user.must_change_password) {
    const changed = await DB.prepare(`SELECT COUNT(*) AS count FROM audit_logs WHERE user_id = ? AND action = 'change_password'`).bind(user.id).first<{ count: number }>();
    if (!(changed?.count ?? 0)) { user.must_change_password = 1; await DB.prepare(`UPDATE admin_users SET must_change_password = 1 WHERE id = ?`).bind(user.id).run(); }
  }
  const session = await createSession(user.id); const now = new Date().toISOString();
  await DB.prepare(`UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?`).bind(now, now, user.id).run();
  await writeAudit(request, { userId: user.id, username: user.username, action: "login", resourceType: "session" });
  return Response.json({ user: { id: user.id, username: user.username, role: user.role, mustChangePassword: Boolean(user.must_change_password) }, csrfToken: session.csrfToken }, { headers: { "Set-Cookie": sessionCookie(session.token, session.expires, request), "Cache-Control": "no-store" } });
}
