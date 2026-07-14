import { writeAudit } from "../../../lib/audit";
import { requireSession } from "../../../lib/auth";
import { ensureSchema } from "../../../lib/db-init";
import { getBindings } from "../../../lib/platform";

const contentTypes: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(request: Request) {
  await ensureSchema();
  const auth = await requireSession(request);
  if (auth.response || !auth.session) return auth.response;
  if (auth.session.user.must_change_password) return Response.json({ error: "请先修改初始密码" }, { status: 403 });
  const data = await request.formData();
  const file = data.get("file");
  const kind = String(data.get("kind") ?? "gallery");
  if (!(file instanceof File)) return Response.json({ error: "请选择图片" }, { status: 400 });
  if (!contentTypes[file.type]) return Response.json({ error: "仅支持 JPG、PNG 或 WebP 图片" }, { status: 415 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: "单张图片不能超过 8MB" }, { status: 413 });
  if (!new Set(["gallery", "qr"]).has(kind)) return Response.json({ error: "上传用途无效" }, { status: 400 });
  const month = new Date().toISOString().slice(0, 7);
  const key = `uploads/${kind}/${month}/${crypto.randomUUID()}.${contentTypes[file.type]}`;
  await getBindings().MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" }, customMetadata: { uploadedBy: auth.session.user.username } });
  await writeAudit(request, { userId: auth.session.user.id, username: auth.session.user.username, action: "media_upload", resourceType: kind, resourceId: key, details: { size: file.size, contentType: file.type } });
  return Response.json({ ok: true, mediaUrl: `/api/public/media/${key}`, storageKey: key });
}
