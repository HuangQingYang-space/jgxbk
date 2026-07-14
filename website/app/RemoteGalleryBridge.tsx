"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ADMIN_API, STATIC_MIRROR } from "./publicRuntime";

type GalleryItem = { id: string; title: string; body: string; secondary: string; mediaUrl: string };

export function RemoteGalleryBridge() {
  const [target, setTarget] = useState<Element | null>(null);
  const [items, setItems] = useState<GalleryItem[]>([]);
  useEffect(() => {
    const strip = document.querySelector(".student-strip");
    const frame = window.requestAnimationFrame(() => setTarget(strip));
    if (STATIC_MIRROR) return () => window.cancelAnimationFrame(frame);
    fetch(`${ADMIN_API}/api/public/content`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return null;
      return await response.json() as { gallery?: GalleryItem[] };
    }).then((data) => { if (data?.gallery?.length) setItems(data.gallery); }).catch(() => undefined);
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => { if (!target || !items.length) return; target.classList.add("remote-gallery-ready"); return () => target.classList.remove("remote-gallery-ready"); }, [target, items]);
  if (!target || !items.length) return null;
  const loop = items.length > 2 ? [...items, ...items] : items;
  return createPortal(<div className="student-track remote-student-track">{loop.map((item, index) => <figure key={`${item.id}-${index}`}><img src={item.mediaUrl} alt={item.title} loading="lazy" /><figcaption><strong>{item.title}</strong><blockquote>“{item.body}”</blockquote><small>{item.secondary || "嘉庚同学投稿"}</small></figcaption></figure>)}</div>, target);
}
