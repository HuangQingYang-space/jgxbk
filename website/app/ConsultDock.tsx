"use client";

import { useState } from "react";

export function ConsultDock() {
  const [open, setOpen] = useState(false);
  const [qrReady, setQrReady] = useState(false);
  return <aside className={`consult-dock ${open ? "open" : ""}`} id="consult"><button className="consult-trigger" onClick={() => setOpen(!open)} aria-expanded={open}><span>问</span><strong>咨询学长</strong></button>{open && <div className="consult-card"><button className="consult-close" onClick={() => setOpen(false)} aria-label="关闭咨询卡">×</button><p className="kicker">PERSONAL CONTACT</p><h3>学长个人微信</h3><div className="qr-frame"><img className={qrReady ? "ready" : ""} src="/contact/wechat-qr.png" alt="学长个人微信二维码" onLoad={() => setQrReady(true)} onError={() => setQrReady(false)} />{!qrReady && <span>二维码<br />待上传</span>}</div><p>非校方官方客服，仅提供个人经验交流。不会代办缴费、录取、转专业或校内事务。</p><small>请勿发送身份证、录取通知书、银行卡、验证码等敏感信息。重要事项请以学校通知为准。</small></div>}</aside>;
}
