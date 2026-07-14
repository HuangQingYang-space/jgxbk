import { publicCors, publicOptions } from "../../../../lib/cors";
import { ensureSchema } from "../../../../lib/db-init";
import { getBindings } from "../../../../lib/platform";

type ContentRow = { id: string; type: "gallery" | "banner" | "qr"; title: string; body: string; secondary: string; link_url: string; media_url: string; sort_order: number; updated_at: string };
type PublicItem = { id: string; type: ContentRow["type"]; title: string; body: string; secondary: string; linkUrl: string; mediaUrl: string; sortOrder: number; updatedAt: string };

export async function OPTIONS(request: Request) { return publicOptions(request); }

export async function GET(request: Request) {
  await ensureSchema();
  const result = await getBindings().DB.prepare(`SELECT id, type, title, body, secondary, link_url, media_url, sort_order, updated_at FROM content_items WHERE enabled = 1 ORDER BY type, sort_order, updated_at DESC`).all();
  const origin = new URL(request.url).origin;
  const normalizeMedia = (value: string) => value.startsWith("/") ? `${origin}${value}` : value;
  const items: PublicItem[] = (result.results as unknown as ContentRow[]).map((row) => ({ id: row.id, type: row.type, title: row.title, body: row.body, secondary: row.secondary, linkUrl: row.link_url, mediaUrl: normalizeMedia(row.media_url), sortOrder: row.sort_order, updatedAt: row.updated_at }));
  return Response.json({ gallery: items.filter((item) => item.type === "gallery"), banner: items.filter((item) => item.type === "banner"), qr: items.filter((item) => item.type === "qr").slice(0, 1) }, { headers: { ...publicCors(request), "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
