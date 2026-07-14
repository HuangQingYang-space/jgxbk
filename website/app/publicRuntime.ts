export const STATIC_MIRROR =
  process.env.NEXT_PUBLIC_JGX_STATIC_MIRROR === "1";

export const ADMIN_API = STATIC_MIRROR
  ? ""
  : process.env.NEXT_PUBLIC_JGX_ADMIN_API || "https://jgxbk.admin.xujk.top";
