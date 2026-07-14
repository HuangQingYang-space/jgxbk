"use client";

import { useEffect } from "react";
import { ADMIN_API, STATIC_MIRROR } from "./publicRuntime";

export function AnalyticsBeacon() {
  useEffect(() => {
    if (STATIC_MIRROR) return;
    let visitorId = localStorage.getItem("jgxbk_visitor_id");
    if (!visitorId) { visitorId = crypto.randomUUID(); localStorage.setItem("jgxbk_visitor_id", visitorId); }
    const payload = JSON.stringify({ visitorId, eventType: "page_view", path: `${location.pathname}${location.search}`.slice(0, 300), referrer: document.referrer.slice(0, 500) });
    fetch(`${ADMIN_API}/api/public/track`, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => undefined);
  }, []);
  return null;
}
