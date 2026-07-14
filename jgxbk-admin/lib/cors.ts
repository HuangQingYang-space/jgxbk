const allowedOrigins = new Set(["https://jgxbk.xujk.top", "http://localhost:3000", "http://127.0.0.1:3000"]);

export function publicCors(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  const headers: Record<string, string> = { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
  if (allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

export function publicOptions(request: Request) { return new Response(null, { status: 204, headers: publicCors(request) }); }
