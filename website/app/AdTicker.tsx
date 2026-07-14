"use client";

import { useEffect, useState } from "react";
import { ADMIN_API, STATIC_MIRROR } from "./publicRuntime";

type AdItem = { title: string; href: string; tag: string; copy: string };
type RemoteItem = { title: string; body: string; secondary: string; linkUrl: string };
const fallback: AdItem[] = [
  { title: "校方常用网站导航已上线", href: "/school-sites", tag: "工具", copy: "教务、邮件、校园服务一页直达" },
  { title: "学生校园照片征集中", href: "/#campus", tag: "共创", copy: "用一张照片和一句话记录嘉园" },
  { title: "广告合作位开放", href: "/#consult", tag: "合作", copy: "发布前需经过内容与合规审核" },
];

function parseAds(text: string): AdItem[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("- [")).map((line) => {
    const match = line.match(/^- \[([^\]]+)\]\(([^)]+)\)\s*\|\s*([^|]+)\|\s*(.+)$/);
    return match ? { title: match[1].trim(), href: match[2].trim(), tag: match[3].trim(), copy: match[4].trim() } : null;
  }).filter((item): item is AdItem => Boolean(item));
}

async function loadLocalAds() {
  const response = await fetch("/content/ads.md", { cache: "no-store" });
  return response.ok ? parseAds(await response.text()) : [];
}

export function AdTicker() {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    if (STATIC_MIRROR) {
      loadLocalAds().then((next) => { if (next.length) setItems(next); }).catch(() => undefined);
      return;
    }
    fetch(`${ADMIN_API}/api/public/content`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error(`content request failed: ${response.status}`);
      return await response.json() as { banner?: RemoteItem[] };
    }).then((data) => {
      const remote = (data.banner ?? []).map((item) => ({ title: item.title, href: item.linkUrl || "/#new-student", tag: item.secondary || "公告", copy: item.body }));
      if (remote.length) setItems(remote); else throw new Error("empty");
    }).catch(() => loadLocalAds().then((next) => { if (next.length) setItems(next); }).catch(() => undefined));
  }, []);
  const loop = [...items, ...items];
  return <aside className="ad-ticker" aria-label="合作与公告横幅"><span className="ad-label">合作 / AD</span><div className="ad-window"><div className="ad-track">{loop.map((item, index) => <a key={`${item.title}-${index}`} href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined}><b>{item.tag}</b><strong>{item.title}</strong><span>{item.copy}</span><i>↗</i></a>)}</div></div><span className="ad-disclosure">推广内容将明确标识</span></aside>;
}
