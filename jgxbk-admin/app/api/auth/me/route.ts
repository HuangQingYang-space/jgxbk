import { getSession } from "../../../../lib/auth";

export async function GET(request: Request) {
  const session = await getSession(request);
  if (!session) return Response.json({ user: null }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return Response.json({ user: { id: session.user.id, username: session.user.username, role: session.user.role, mustChangePassword: Boolean(session.user.must_change_password) }, csrfToken: session.csrfToken }, { headers: { "Cache-Control": "no-store" } });
}
