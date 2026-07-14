import { clearSessionCookie, getSession } from "../../../../lib/auth";
import { writeAudit } from "../../../../lib/audit";
import { getBindings } from "../../../../lib/platform";

export async function POST(request: Request) {
  const session = await getSession(request);
  if (session) {
    await getBindings().DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).bind(session.tokenHash).run();
    await writeAudit(request, { userId: session.user.id, username: session.user.username, action: "logout", resourceType: "session" });
  }
  return Response.json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookie(), "Cache-Control": "no-store" } });
}
