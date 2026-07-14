"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type SiteItem = { rank: number; title: string; description: string; url: string; category: string; priority: "高频" | "重要" | "阶段性"; secure: boolean; verified: string; note: string };

const sites: SiteItem[] = [
  { rank: 1, title: "综合教务系统", description: "课表、选课、成绩、考试安排、学业统计与学生信息。", url: "http://jw.xujc.com/", category: "教务", priority: "高频", secure: false, verified: "已验证可打开", note: "学校官网当前仍提供 HTTP 原始入口；只认准 jw.xujc.com。" },
  { rank: 2, title: "校园服务在线", description: "后勤报修、图书馆座位、研讨室、证明预约和教室借用。", url: "https://xyfw.xujc.com/", category: "服务", priority: "高频", secure: true, verified: "HTTPS 已验证", note: "部分功能会跳转统一身份认证。" },
  { rank: 3, title: "教务部", description: "选课、考试、校历、学籍、转专业、规章制度和办事指南。", url: "https://jwb.xujc.com/", category: "教务", priority: "高频", secure: true, verified: "HTTPS 已验证", note: "涉及政策与时间节点时优先查看这里。" },
  { rank: 4, title: "教学文件系统", description: "查看教师公告、下载课件与辅助材料，部分课程用于提交作业。", url: "http://teach.xujc.com/", category: "学习", priority: "高频", secure: false, verified: "已验证可打开", note: "旧系统使用 HTTP；账号与下载权限按教师要求。" },
  { rank: 5, title: "电子邮件系统", description: "学校邮箱与校内通知，也是部分系统认证所需账号。", url: "http://mail.xujc.com/", category: "账号", priority: "高频", secure: false, verified: "已验证可打开", note: "旧系统使用 HTTP；不要在相似域名输入邮箱密码。" },
  { rank: 6, title: "学工平台", description: "学生工作相关事务、信息填报与辅导员通知入口。", url: "http://ijg.xujc.com/login", category: "学工", priority: "重要", secure: false, verified: "已验证可打开", note: "学校官网列出的域名为 ijg.xujc.com。" },
  { rank: 7, title: "统一身份认证", description: "校园服务在线及相关系统的扫码或账号认证入口。", url: "https://ids.xujc.com/", category: "账号", priority: "重要", secure: true, verified: "HTTPS 已验证", note: "支持学校微服务公众号或企业微信认证。" },
  { rank: 8, title: "图书馆", description: "馆藏检索、数据库、开放通知、讲座和读者服务。", url: "https://library.xujc.com/", category: "学习", priority: "重要", secure: true, verified: "HTTPS 已验证", note: "座位与研讨室预约可从校园服务在线进入。" },
  { rank: 9, title: "实习与就业服务中心", description: "实习基地、校园招聘、就业信息、就业手续和生涯服务。", url: "https://career.xujc.com/main.htm", category: "就业", priority: "重要", secure: true, verified: "HTTPS 已验证", note: "低年级可用于了解行业与实习，不必只在毕业季使用。" },
  { rank: 10, title: "学工部、团委", description: "学工通知、团学活动、资助、心理健康与学生事务。", url: "https://xgb.xujc.com/", category: "学工", priority: "重要", secure: true, verified: "HTTPS 已验证", note: "与学工平台不是同一入口：一个看通知，一个办事务。" },
  { rank: 11, title: "招生信息网", description: "招生政策、录取信息、新生通知和咨询服务。", url: "https://zsb.xujc.com/", category: "新生", priority: "阶段性", secure: true, verified: "HTTPS 已验证", note: "新生报到前重点关注。" },
  { rank: 12, title: "新生服务平台", description: "往年用于新生线上办理、获取学号、邮箱与入学信息。", url: "http://welcome.xujc.com/", category: "新生", priority: "阶段性", secure: false, verified: "已验证可打开", note: "2026 开放时间尚未公布；不要提前反复尝试登录。" },
  { rank: 13, title: "学校官方平面图", description: "查看主楼群、教学楼、生活区、食堂和校门的整体位置。", url: "https://www.xujc.com/info/kx4yyd4o.html", category: "生活", priority: "阶段性", secure: true, verified: "HTTPS 已验证", note: "页面发布于 2016 年，适合看整体结构，具体服务点需要实地核验。" },
];

const filters = ["全部", "教务", "服务", "学习", "账号", "学工", "就业", "新生", "生活"];

export default function SchoolSitesPage() {
  const [filter, setFilter] = useState("全部");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => sites.filter((site) => (filter === "全部" || site.category === filter) && [site.title, site.description, site.category].join(" ").includes(query.trim())), [filter, query]);
  return <main className="portal-page"><header className="portal-header"><Link className="brand" href="/"><span className="brand-arch"><i /></span><span><strong>嘉庚小百科</strong><small>SCHOOL SITE DIRECTORY</small></span></Link><Link href="/">返回新生手册 ←</Link></header><section className="portal-hero"><div className="page-shell"><p className="kicker">VERIFIED SCHOOL PORTALS</p><h1>校方网站，<br />一页直达。</h1><p>按照新生使用频率和信息权威性排序。所有地址均来自学校官网“在校生”页面，并在 2026 年 7 月 13 日逐个测试。</p><div className="portal-search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索：教务、邮箱、图书馆……" aria-label="搜索校方网站" /><span>{visible.length} 个入口</span></div></div></section><section className="portal-content"><div className="page-shell"><div className="portal-warning"><strong>旧系统说明</strong><p>综合教务、教学文件、邮件、学工平台和新生服务平台目前使用学校官网给出的 HTTP 地址。浏览器可能显示“非安全”，但不要自行换成打不开的 HTTPS，也不要在任何相似域名输入账号密码。</p></div><div className="portal-filters">{filters.map((item) => <button className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div><div className="site-directory">{visible.map((site) => <article key={site.url}><span className="site-rank">{String(site.rank).padStart(2, "0")}</span><div className="site-main"><div className="site-meta"><b>{site.priority}</b><span>{site.category}</span><span className={site.secure ? "secure" : "legacy"}>{site.secure ? "HTTPS" : "HTTP 旧系统"}</span></div><h2>{site.title}</h2><p>{site.description}</p><small>{site.note}</small><code>{site.url}</code></div><div className="site-action"><span>{site.verified}</span><a href={site.url} target="_blank" rel="noreferrer">打开官网 ↗</a><button onClick={() => navigator.clipboard?.writeText(site.url)}>复制地址</button></div></article>)}</div><div className="directory-source"><p>如果某个入口临时维护，请从学校官网“在校生”页面再次进入，不使用群聊中的陌生镜像地址。</p><a href="https://www.xujc.com/index/student.html" target="_blank" rel="noreferrer">查看学校官方入口总表 ↗</a></div></div></section></main>;
}
