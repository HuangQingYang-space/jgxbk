"use client";

import { useEffect, useState } from "react";
import { ADMIN_API, STATIC_MIRROR } from "./publicRuntime";

type QrItem = { title: string; body: string; mediaUrl: string };

export function ConsultDockRefined() {
  const [open, setOpen] = useState(false);
  const [qrReady, setQrReady] = useState(false);
  const [qr, setQr] = useState<QrItem>({ title: "学长个人微信", body: "非校方官方客服，仅提供个人经验交流。不会代办缴费、录取、转专业或校内事务。", mediaUrl: "/contact/wechat-qr.png" });
  useEffect(() => {
    const openCard = () => setOpen(true);
    window.addEventListener("open-consult", openCard);
    if (!STATIC_MIRROR) {
      fetch(`${ADMIN_API}/api/public/content`, { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return null;
        return await response.json() as { qr?: QrItem[] };
      }).then((data) => { if (data?.qr?.[0]?.mediaUrl) setQr(data.qr[0]); }).catch(() => undefined);
    }
    return () => window.removeEventListener("open-consult", openCard);
  }, []);
  return <aside className={`consult-dock ${open ? "open" : ""}`} id="consult"><button className="consult-trigger" onClick={() => setOpen(!open)} aria-expanded={open}><span>问</span><strong>咨询小百科</strong></button>{open && <div className="consult-card"><button className="consult-close" onClick={() => setOpen(false)} aria-label="关闭咨询卡">关闭</button><p className="kicker">PERSONAL CONTACT</p><h3>{qr.title || "学长个人微信"}</h3><div className="qr-frame"><img className={qrReady ? "ready" : ""} src={qr.mediaUrl} alt="咨询小百科二维码" onLoad={() => setQrReady(true)} onError={() => setQrReady(false)} />{!qrReady && <span>二维码<br />待上传</span>}</div><p>{qr.body || "非校方官方客服，仅提供个人经验交流。"}</p><small>请勿发送身份证、录取通知书、银行卡、验证码等敏感信息。重要事项请以学校通知为准。</small></div>}</aside>;
}
