import { ensureSchema } from "./db-init";
import { getBindings } from "./platform";

export type AdminUser = { id: string; username: string; role: "owner" | "editor"; enabled: number; must_change_password: number };
export type AdminSession = { user: AdminUser; csrfToken: string; tokenHash: string };

function toHex(bytes: Uint8Array) { return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join(""); }
function randomHex(length = 32) { const bytes = new Uint8Array(length); crypto.getRandomValues(bytes); return toHex(bytes); }
function constantEqual(left: string, right: string) { if (left.length !== right.length) return false; let difference = 0; for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index); return difference === 0; }

export async function sha256(value: string) { return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))); }

export async function hashPassword(password: string, salt = randomHex(16)) {
  const pepper = getBindings().ADMIN_PASSWORD_PEPPER;
  if (!pepper || pepper.length < 24) throw new Error("密码保护密钥尚未配置");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pepper), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${salt}:${password}`));
  return { salt, hash: toHex(new Uint8Array(signature)) };
}

export async function verifyPassword(password: string, salt: string, expected: string) { return constantEqual((await hashPassword(password, salt)).hash, expected); }
export async function secureSecretMatch(left: string, right: string) { return constantEqual(await sha256(left), await sha256(right)); }

function cookieValue(request: Request, name: string) { const cookie = request.headers.get("cookie") ?? ""; const part = cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`)); return part ? decodeURIComponent(part.slice(name.length + 1)) : ""; }
export function requestIpHash(request: Request) { const raw = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"; return sha256(`jgxbk-admin:${raw}`); }

export async function getSession(request: Request): Promise<AdminSession | null> {
  await ensureSchema(); const token = cookieValue(request, "jgxbk_admin_session"); if (!token) return null; const tokenHash = await sha256(token);
  const row = await getBindings().DB.prepare(`SELECT s.csrf_token, u.id, u.username, u.role, u.enabled, u.must_change_password FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.enabled = 1`).bind(tokenHash, new Date().toISOString()).first<{ csrf_token: string; id: string; username: string; role: "owner" | "editor"; enabled: number; must_change_password: number }>();
  if (!row) return null;
  return { tokenHash, csrfToken: row.csrf_token, user: { id: row.id, username: row.username, role: row.role, enabled: row.enabled, must_change_password: row.must_change_password } };
}

export async function requireSession(request: Request, ownerOnly = false) {
  const session = await getSession(request);
  if (!session) return { session: null, response: Response.json({ error: "请先登录" }, { status: 401 }) };
  if (ownerOnly && session.user.role !== "owner") return { session: null, response: Response.json({ error: "只有负责人可以执行此操作" }, { status: 403 }) };
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && request.headers.get("x-csrf-token") !== session.csrfToken) return { session: null, response: Response.json({ error: "安全校验失败，请刷新页面后重试" }, { status: 403 }) };
  return { session, response: null };
}

export async function createSession(userId: string) { const token = randomHex(32); const tokenHash = await sha256(token); const csrfToken = randomHex(20); const now = new Date(); const expires = new Date(now.getTime() + 12 * 60 * 60 * 1000); await getBindings().DB.prepare(`INSERT INTO admin_sessions (token_hash, user_id, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`).bind(tokenHash, userId, csrfToken, expires.toISOString(), now.toISOString()).run(); return { token, csrfToken, expires }; }
export function sessionCookie(token: string, expires: Date, request: Request) { const secure = new URL(request.url).protocol === "https:" ? "; Secure" : ""; return `jgxbk_admin_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Expires=${expires.toUTCString()}${secure}`; }
export function clearSessionCookie() { return "jgxbk_admin_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0; Secure"; }
