import { publicCors, publicOptions } from "../../../../../lib/cors";
import { getBindings } from "../../../../../lib/platform";

export async function OPTIONS(request: Request) { return publicOptions(request); }

export async function GET(request: Request, context: { params: Promise<{ key: string[] }> }) {
  const params = await context.params;
  const key = Array.isArray(params.key) ? params.key.join("/") : String(params.key ?? "");
  if (!key.startsWith("uploads/") || key.includes("..")) return new Response("Not found", { status: 404 });
  const object = await getBindings().MEDIA.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers(publicCors(request));
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(object.body, { headers });
}
