declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    MEDIA: R2Bucket;
    ADMIN_BOOTSTRAP_PASSWORD?: string;
    ADMIN_PASSWORD_PEPPER?: string;
  }
}
