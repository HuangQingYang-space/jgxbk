import { requestIpHash } from "./auth";
import { getBindings } from "./platform";

export async function writeAudit(request: Request, entry: { userId?: string | null; username: string; action: string; resourceType: string; resourceId?: string; details?: Record<string, unknown> }) {
  const now = new Date().toISOString();
  const ipHash = await requestIpHash(request);
  const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 300);
  await getBindings().DB.prepare(`INSERT INTO audit_logs (user_id, username, action, resource_type, resource_id, details, ip_hash, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(entry.userId ?? null, entry.username, entry.action, entry.resourceType, entry.resourceId ?? "", JSON.stringify(entry.details ?? {}), ipHash, userAgent, now).run();
}
