"use client";

import { useEffect, useState } from "react";

type ContactItem = {
  id: "xiaobaike" | "senior";
  title: string;
  body: string;
  mediaUrl: string;
};

const contacts: ContactItem[] = [
  {
    id: "xiaobaike",
    title: "嘉庚小百科",
    body: "获取新生信息、内容更新与投稿沟通，请添加嘉庚小百科。",
    mediaUrl: "/contact/jiageng-xiaobaike-qr.jpg",
  },
  {
    id: "senior",
    title: "学长咨询",
    body: "需要个人经验交流时可添加学长咨询；非校方官方客服，不代办校内事务。",
    mediaUrl: "/contact/senior-consult-qr.png",
  },
];

export function ConsultDockRefined() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<ContactItem["id"]>("xiaobaike");
  const [loadedId, setLoadedId] = useState<ContactItem["id"] | null>(null);
  const active = contacts.find((item) => item.id === activeId) ?? contacts[0];

  useEffect(() => {
    const openCard = () => setOpen(true);
    window.addEventListener("open-consult", openCard);
    return () => window.removeEventListener("open-consult", openCard);
  }, []);

  return <aside className={`consult-dock ${open ? "open" : ""}`} id="consult">
    <button className="consult-trigger" onClick={() => setOpen(!open)} aria-expanded={open}><span>问</span><strong>联系咨询</strong></button>
    {open && <div className="consult-card">
      <button className="consult-close" onClick={() => setOpen(false)} aria-label="关闭咨询卡">关闭</button>
      <p className="kicker">CONTACT</p>
      <h3>嘉庚小百科 + 学长咨询</h3>
      <div className="consult-channel-tabs" role="tablist" aria-label="选择联系方式">
        {contacts.map((item) => <button key={item.id} type="button" role="tab" aria-selected={activeId === item.id} className={activeId === item.id ? "active" : ""} onClick={() => { setActiveId(item.id); setLoadedId(null); }}>{item.title}</button>)}
      </div>
      <div className="qr-frame"><img className={loadedId === active.id ? "ready" : ""} src={active.mediaUrl} alt={`${active.title}二维码`} onLoad={() => setLoadedId(active.id)} onError={() => setLoadedId(null)} />{loadedId !== active.id && <span>二维码<br />加载中</span>}</div>
      <p><strong>{active.title}</strong><br />{active.body}</p>
      <small>请勿发送身份证、录取通知书、银行卡、验证码等敏感信息。重要事项请以学校通知为准。</small>
    </div>}
  </aside>;
}
