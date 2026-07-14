import { env } from "cloudflare:workers";

export type AdminBindings = { DB: D1Database; MEDIA: R2Bucket; ADMIN_BOOTSTRAP_PASSWORD?: string; ADMIN_PASSWORD_PEPPER?: string };
export function getBindings(): AdminBindings { const bindings = env as unknown as AdminBindings; if (!bindings.DB) throw new Error("后台数据库尚未绑定"); return bindings; }
