"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type User = { id: string; username: string; role: "owner" | "editor"; mustChangePassword: boolean };
type ListedUser = { id: string; username: string; role: string; enabled: number; must_change_password: number; created_at: string; last_login_at: string | null };
type ContentItem = { id: string; type: "gallery" | "banner" | "qr"; title: string; body: string; secondary: string; link_url: string; media_url: string; storage_key: string; sort_order: number; enabled: number; updated_at: string };
type Daily = { day: string; views: number; visitors: number; new_visitors: number };
type Analytics = { range: { from: string; to: string }; totals: Record<string, number>; previous: Record<string, number>; daily: Daily[]; hourly: { hour: number; views: number; visitors: number }[]; topPaths: { path: string; views: number; visitors: number }[] };
type AuditLog = { id: number; username: string; action: string; resource_type: string; resource_id: string; details: Record<string, unknown>; ip_hash: string; user_agent: string; created_at: string };
type Tab = "overview" | "gallery" | "banner" | "qr" | "users" | "logs";

const today = () => new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
const daysAgo = (days: number) => new Date(Date.now() + 8 * 3600_000 - days * 86400_000).toISOString().slice(0, 10);
const blankItem = (type: ContentItem["type"]): ContentItem => ({ id: "", type, title: "", body: "", secondary: "", link_url: "", media_url: "", storage_key: "", sort_order: 0, enabled: 1, updated_at: "" });
const actionNames: Record<string, string> = { login: "登录后台", login_failed: "登录失败", bootstrap_owner: "创建首位负责人", change_password: "修改密码", create_user: "新增白名单账号", disable_user: "停用账号", enable_user: "启用账号", reset_password: "重置密码", content_create: "新增内容", content_update: "更新内容", content_delete: "删除内容", content_toggle: "切换内容状态", media_upload: "上传图片", logout: "退出登录" };

async function requestJson<T>(url: string, options: RequestInit = {}, csrf = ""): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (csrf && !["GET", "HEAD"].includes(options.method ?? "GET")) headers.set("x-csrf-token", csrf);
  const response = await fetch(url, { ...options, headers, credentials: "same-origin" });
  const data = await response.json().catch(() => ({})) as { error?: string } & T;
  if (!response.ok) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}

function growth(current = 0, previous = 0) {
  if (!previous) return current ? "+100%" : "0%";
  const value = Math.round(((current - previous) / previous) * 100);
  return `${value >= 0 ? "+" : ""}${value}%`;
}

function formatTime(value?: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(value));
}

function ContentPanel({ type, items, csrf, reload, notify }: { type: ContentItem["type"]; items: ContentItem[]; csrf: string; reload: () => Promise<void>; notify: (message: string, error?: boolean) => void }) {
  const [draft, setDraft] = useState<ContentItem>(blankItem(type));
  const [busy, setBusy] = useState(false);
  const labels = type === "gallery" ? { title: "同学眼中的家园", description: "管理学生投稿照片、配文与署名。" } : type === "banner" ? { title: "首屏滚动横幅", description: "编辑公告、活动或广告；排序数字越小越靠前。" } : { title: "咨询小百科二维码", description: "上传咨询二维码，并保持个人学长身份说明。" };
  const list = items.filter((item) => item.type === type);

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("kind", type === "qr" ? "qr" : "gallery");
      const result = await requestJson<{ mediaUrl: string; storageKey: string }>("/api/upload", { method: "POST", body: form }, csrf);
      setDraft((current) => ({ ...current, media_url: result.mediaUrl, storage_key: result.storageKey }));
      notify("图片上传成功，保存后会同步到主站");
    } catch (error) { notify((error as Error).message, true); }
    finally { setBusy(false); }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if ((type === "gallery" || type === "qr") && !draft.media_url) return notify("请先上传图片", true);
    setBusy(true);
    try {
      await requestJson("/api/content", { method: "POST", body: JSON.stringify({ action: "save", id: draft.id, type, title: draft.title, body: draft.body, secondary: draft.secondary, linkUrl: draft.link_url, mediaUrl: draft.media_url, storageKey: draft.storage_key, sortOrder: draft.sort_order, enabled: Boolean(draft.enabled) }) }, csrf);
      notify(draft.id ? "内容已更新" : "内容已发布");
      setDraft(blankItem(type));
      await reload();
    } catch (error) { notify((error as Error).message, true); }
    finally { setBusy(false); }
  }

  async function act(action: "toggle" | "delete", item: ContentItem) {
    if (action === "delete" && !window.confirm("确认删除这条内容？相关上传图片也会一并移除。")) return;
    try {
      await requestJson("/api/content", { method: "POST", body: JSON.stringify({ action, id: item.id, enabled: !item.enabled }) }, csrf);
      notify(action === "delete" ? "内容已删除" : "展示状态已更新");
      if (draft.id === item.id) setDraft(blankItem(type));
      await reload();
    } catch (error) { notify((error as Error).message, true); }
  }

  return <div className="section-stack">
    <header className="page-heading"><div><span className="eyebrow">CONTENT STUDIO</span><h1>{labels.title}</h1><p>{labels.description}</p></div><div className="status-chip">{list.filter((item) => item.enabled).length} 条展示中</div></header>
    <div className="content-grid">
      <form className="panel editor-panel" onSubmit={save}>
        <div className="panel-title"><div><span>{draft.id ? "编辑内容" : "新增内容"}</span><small>{type === "banner" ? "滚动横幅支持标题、短文案和跳转链接" : "图片最大 8MB，支持 JPG / PNG / WebP"}</small></div>{draft.id && <button type="button" className="text-button" onClick={() => setDraft(blankItem(type))}>退出编辑</button>}</div>
        {type !== "banner" && <label className={`upload-box ${draft.media_url ? "has-image" : ""}`}>
          {draft.media_url ? <img src={draft.media_url} alt="图片预览" /> : <><b>{busy ? "正在上传…" : "选择图片"}</b><span>点击上传，保存前可预览</span></>}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => upload(event.target.files?.[0])} />
        </label>}
        <label><span>{type === "banner" ? "横幅标题" : type === "qr" ? "显示标题" : "照片标题"}</span><input value={draft.title} maxLength={120} required={type !== "qr"} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder={type === "gallery" ? "例如：傍晚的嘉庚湖" : type === "banner" ? "例如：新生资料征集" : "咨询小百科"} /></label>
        <label><span>{type === "banner" ? "短文案" : type === "gallery" ? "同学想说的话" : "身份与风险说明"}</span><textarea value={draft.body} maxLength={1000} rows={4} onChange={(event) => setDraft({ ...draft, body: event.target.value })} placeholder={type === "qr" ? "例如：个人学长咨询入口，非校方官方渠道；请勿通过二维码进行缴费。" : "写下希望出现在主站上的内容"} /></label>
        {type === "gallery" && <label><span>署名 / 年级</span><input value={draft.secondary} maxLength={160} onChange={(event) => setDraft({ ...draft, secondary: event.target.value })} placeholder="例如：2025级 · 林同学" /></label>}
        {type === "banner" && <label><span>标签</span><input value={draft.secondary} maxLength={30} onChange={(event) => setDraft({ ...draft, secondary: event.target.value })} placeholder="例如：新生必看" /></label>}
        {type === "banner" && <label><span>跳转链接（可留空）</span><input type="url" value={draft.link_url} onChange={(event) => setDraft({ ...draft, link_url: event.target.value })} placeholder="https://" /></label>}
        <div className="field-row"><label><span>排序</span><input type="number" value={draft.sort_order} onChange={(event) => setDraft({ ...draft, sort_order: Number(event.target.value) })} /></label><label className="switch-line"><input type="checkbox" checked={Boolean(draft.enabled)} onChange={(event) => setDraft({ ...draft, enabled: event.target.checked ? 1 : 0 })} /><span>立即展示</span></label></div>
        <button className="primary-button" disabled={busy}>{busy ? "处理中…" : draft.id ? "保存修改" : "发布内容"}</button>
      </form>
      <div className="panel list-panel"><div className="panel-title"><div><span>当前内容</span><small>停用后主站会在约一分钟内停止展示</small></div></div>
        <div className="content-list">{list.length ? list.map((item) => <article className={`content-card ${item.enabled ? "" : "disabled"}`} key={item.id}>
          {item.media_url && <img src={item.media_url} alt="" />}
          <div className="content-card-body"><div className="card-meta"><span className={item.enabled ? "dot-live" : "dot-off"}>{item.enabled ? "展示中" : "已停用"}</span><span>排序 {item.sort_order}</span></div><h3>{item.title || "未命名"}</h3><p>{item.body || "暂无补充文案"}</p><small>{item.secondary || `更新于 ${formatTime(item.updated_at)}`}</small><div className="card-actions"><button onClick={() => setDraft(item)}>编辑</button><button onClick={() => act("toggle", item)}>{item.enabled ? "停用" : "启用"}</button><button className="danger" onClick={() => act("delete", item)}>删除</button></div></div>
        </article>) : <div className="empty"><b>这里还没有内容</b><span>在左侧创建第一条，保存后即可同步到主站。</span></div>}</div>
      </div>
    </div>
  </div>;
}

export default function AdminApp() {
  const [user, setUser] = useState<User | null>(null);
  const [csrf, setCsrf] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("overview");
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(today());
  const [users, setUsers] = useState<ListedUser[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logUser, setLogUser] = useState("");
  const [logAction, setLogAction] = useState("");

  const notify = useCallback((text: string, error = false) => { setMessage({ text, error }); window.setTimeout(() => setMessage(null), 4200); }, []);
  const loadContent = useCallback(async () => { const data = await requestJson<{ items: ContentItem[] }>("/api/content"); setItems(data.items); }, []);
  const loadAnalytics = useCallback(async () => { try { setAnalytics(await requestJson<Analytics>(`/api/analytics?from=${from}&to=${to}`)); } catch (error) { notify((error as Error).message, true); } }, [from, to, notify]);
  const loadUsers = useCallback(async () => { if (user?.role === "owner") { const data = await requestJson<{ users: ListedUser[] }>("/api/users"); setUsers(data.users); } }, [user]);
  const loadLogs = useCallback(async () => { if (user?.role === "owner") { const params = new URLSearchParams({ username: logUser, action: logAction, limit: "150" }); const data = await requestJson<{ logs: AuditLog[] }>(`/api/logs?${params}`); setLogs(data.logs); } }, [user, logUser, logAction]);

  useEffect(() => { requestJson<{ user: User; csrfToken: string }>("/api/auth/me").then((data) => { setUser(data.user); setCsrf(data.csrfToken); }).catch(() => undefined).finally(() => setLoading(false)); }, []);
  useEffect(() => { if (user) loadContent().catch((error) => notify(error.message, true)); }, [user, loadContent, notify]);
  useEffect(() => { if (user && tab === "overview") loadAnalytics(); }, [user, tab, loadAnalytics]);
  useEffect(() => { if (user?.role === "owner" && tab === "users") loadUsers(); }, [user, tab, loadUsers]);
  useEffect(() => { if (user?.role === "owner" && tab === "logs") loadLogs(); }, [user, tab, loadLogs]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      const data = await requestJson<{ user: User; csrfToken: string }>("/api/auth/login", { method: "POST", body: JSON.stringify({ username: form.get("username"), password: form.get("password") }) });
      setUser(data.user); setCsrf(data.csrfToken); notify("登录成功");
    } catch (error) { notify((error as Error).message, true); }
    finally { setLoading(false); }
  }

  async function logout() {
    try { await requestJson("/api/auth/logout", { method: "POST" }, csrf); } finally { setUser(null); setCsrf(""); setItems([]); setTab("overview"); }
  }

  if (loading && !user) return <div className="splash"><div className="brand-mark">嘉</div><span>正在进入管理中枢…</span></div>;
  if (!user) return <main className="login-page">
    <section className="login-story"><div className="brand-line"><div className="brand-mark">嘉</div><div><b>嘉庚小百科</b><span>ADMIN CONSOLE</span></div></div><div className="story-copy"><span className="eyebrow">A HOME BUILT BY STUDENTS</span><h1>让每一份新生<br />答案都有据可循。</h1><p>内容、投稿与数据，都在一个可信且可追溯的后台里完成。</p></div><div className="building-watermark"><i /><i /><i /><i /><i /></div></section>
    <section className="login-form-wrap"><form className="login-form" onSubmit={login}><div><span className="eyebrow">SECURE ACCESS</span><h2>管理员登录</h2><p>仅对白名单成员开放。首位负责人账号已预设。</p></div><label><span>用户名</span><input name="username" autoComplete="username" defaultValue="xujiakang26" required /></label><label><span>密码</span><input name="password" type="password" autoComplete="current-password" required /></label><button className="primary-button" disabled={loading}>{loading ? "验证中…" : "进入后台"}</button><small className="security-note">密码采用高强度哈希保存；连续失败 5 次将锁定 15 分钟。</small></form></section>{message && <div className={`toast ${message.error ? "error" : ""}`}>{message.text}</div>}
  </main>;

  const navigation: { id: Tab; label: string; kicker: string }[] = [
    { id: "overview", label: "数据概览", kicker: "01" }, { id: "gallery", label: "校园风光", kicker: "02" }, { id: "banner", label: "滚动横幅", kicker: "03" }, { id: "qr", label: "咨询二维码", kicker: "04" },
    ...(user.role === "owner" ? [{ id: "users" as Tab, label: "账号白名单", kicker: "05" }, { id: "logs" as Tab, label: "操作日志", kicker: "06" }] : []),
  ];

  return <div className="admin-shell">
    <aside className="sidebar"><div className="brand-line"><div className="brand-mark">嘉</div><div><b>嘉庚小百科</b><span>管理中枢</span></div></div><nav>{navigation.map((item) => <button className={tab === item.id ? "active" : ""} key={item.id} onClick={() => setTab(item.id)}><small>{item.kicker}</small><span>{item.label}</span></button>)}</nav><div className="side-user"><span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span><div><b>{user.username}</b><small>{user.role === "owner" ? "负责人" : "内容编辑"}</small></div><button onClick={logout}>退出</button></div><div className="sidebar-arches"><i /><i /><i /></div></aside>
    <main className="workspace">
      <div className="mobile-top"><div className="brand-line"><div className="brand-mark">嘉</div><b>管理中枢</b></div><button onClick={logout}>退出</button></div>
      {user.mustChangePassword ? <PasswordGate csrf={csrf} notify={notify} onDone={() => setUser({ ...user, mustChangePassword: false })} /> : <>
        {tab === "overview" && <Overview analytics={analytics} from={from} to={to} setFrom={setFrom} setTo={setTo} reload={loadAnalytics} />}
        {(tab === "gallery" || tab === "banner" || tab === "qr") && <ContentPanel type={tab} items={items} csrf={csrf} reload={loadContent} notify={notify} />}
        {tab === "users" && user.role === "owner" && <UsersPanel users={users} csrf={csrf} reload={loadUsers} notify={notify} currentId={user.id} />}
        {tab === "logs" && user.role === "owner" && <LogsPanel logs={logs} username={logUser} action={logAction} setUsername={setLogUser} setAction={setLogAction} reload={loadLogs} />}
      </>}
    </main>
    <nav className="mobile-nav">{navigation.slice(0, 4).map((item) => <button className={tab === item.id ? "active" : ""} key={item.id} onClick={() => setTab(item.id)}><small>{item.kicker}</small><span>{item.label}</span></button>)}</nav>
    {message && <div className={`toast ${message.error ? "error" : ""}`}>{message.text}</div>}
  </div>;
}

function Overview({ analytics, from, to, setFrom, setTo, reload }: { analytics: Analytics | null; from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void; reload: () => void }) {
  const totals = analytics?.totals ?? {};
  const previous = analytics?.previous ?? {};
  const maxDaily = Math.max(1, ...(analytics?.daily ?? []).map((item) => Number(item.views)));
  const hours = useMemo(() => Array.from({ length: 24 }, (_, hour) => analytics?.hourly.find((item) => Number(item.hour) === hour) ?? { hour, views: 0, visitors: 0 }), [analytics]);
  const maxHour = Math.max(1, ...hours.map((item) => Number(item.views)));
  return <div className="section-stack"><header className="page-heading"><div><span className="eyebrow">AUDIENCE PULSE</span><h1>数据概览</h1><p>一次打开记为一次曝光；同一浏览器在区间内去重后计为一位访客。</p></div><div className="date-filter"><input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /><span>至</span><input type="date" value={to} onChange={(event) => setTo(event.target.value)} /><button onClick={reload}>查询</button></div></header>
    <div className="metric-grid"><Metric label="曝光量 PV" value={totals.views} change={growth(totals.views, previous.views)} note="页面被打开的总次数" /><Metric label="访客数 UV" value={totals.visitors} change={growth(totals.visitors, previous.visitors)} note="区间内去重浏览器数" /><Metric label="新增访客" value={totals.new_visitors} change={growth(totals.new_visitors, previous.new_visitors)} note="首次访问小百科的人数" /></div>
    <div className="analytics-grid"><section className="panel chart-panel"><div className="panel-title"><div><span>每日增长</span><small>可精确查看某一天的曝光与新增</small></div><span className="legend"><i />曝光量</span></div><div className="bar-chart">{analytics?.daily?.length ? analytics.daily.map((item) => <div className="bar-column" key={item.day} title={`${item.day}：${item.views} 次曝光 / ${item.visitors} 位访客 / ${item.new_visitors} 位新增`}><div className="bar-value">{item.views}</div><div className="bar" style={{ height: `${Math.max(5, (item.views / maxDaily) * 100)}%` }}><i style={{ height: `${item.views ? Math.max(8, (item.new_visitors / item.views) * 100) : 0}%` }} /></div><small>{item.day.slice(5)}</small></div>) : <div className="empty"><b>这个区间还没有访问数据</b><span>主站接入曝光上报后，数据会自动出现。</span></div>}</div></section>
      <section className="panel hour-panel"><div className="panel-title"><div><span>访问时间段</span><small>北京时间 · 颜色越深代表曝光越集中</small></div></div><div className="hour-grid">{hours.map((item) => <div key={item.hour} title={`${String(item.hour).padStart(2, "0")}:00 · ${item.views} 次曝光`} style={{ "--heat": Math.max(.06, item.views / maxHour) } as React.CSSProperties}><b>{String(item.hour).padStart(2, "0")}</b><span>{item.views}</span></div>)}</div></section>
    </div>
    <section className="panel paths-panel"><div className="panel-title"><div><span>页面热度</span><small>了解新生最常进入哪些页面</small></div></div><div className="table-wrap"><table><thead><tr><th>页面</th><th>曝光</th><th>访客</th><th>访问深度</th></tr></thead><tbody>{analytics?.topPaths?.length ? analytics.topPaths.map((item) => <tr key={item.path}><td><code>{item.path}</code></td><td>{item.views}</td><td>{item.visitors}</td><td><div className="mini-progress"><i style={{ width: `${Math.min(100, (item.views / Math.max(1, Number(totals.views))) * 100)}%` }} /></div></td></tr>) : <tr><td colSpan={4}>暂无页面访问记录</td></tr>}</tbody></table></div></section>
  </div>;
}

function Metric({ label, value = 0, change, note }: { label: string; value?: number; change: string; note: string }) { return <article className="metric-card"><div><span>{label}</span><em className={change.startsWith("-") ? "down" : ""}>{change}</em></div><strong>{Number(value).toLocaleString("zh-CN")}</strong><small>{note}</small></article>; }

function PasswordGate({ csrf, notify, onDone }: { csrf: string; notify: (m: string, e?: boolean) => void; onDone: () => void }) {
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); const password = String(form.get("password") ?? ""); if (password !== form.get("confirm")) return notify("两次新密码不一致", true); try { await requestJson("/api/users", { method: "POST", body: JSON.stringify({ action: "change_own_password", currentPassword: form.get("current"), password }) }, csrf); notify("密码已更新"); onDone(); } catch (error) { notify((error as Error).message, true); } }
  return <div className="gate"><form className="panel password-panel" onSubmit={submit}><span className="eyebrow">FIRST LOGIN</span><h1>先设置你自己的密码</h1><p>临时密码只用于第一次登录。新密码至少 12 位，建议混合大小写、数字与符号。</p><label><span>当前临时密码</span><input name="current" type="password" required /></label><label><span>新密码</span><input name="password" type="password" minLength={12} required /></label><label><span>再次输入新密码</span><input name="confirm" type="password" minLength={12} required /></label><button className="primary-button">完成并进入后台</button></form></div>;
}

function UsersPanel({ users, csrf, reload, notify, currentId }: { users: ListedUser[]; csrf: string; reload: () => Promise<void>; notify: (m: string, e?: boolean) => void; currentId: string }) {
  const [resetId, setResetId] = useState("");
  async function create(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); try { await requestJson("/api/users", { method: "POST", body: JSON.stringify({ action: "create", username: form.get("username"), password: form.get("password") }) }, csrf); event.currentTarget.reset(); notify("账号已加入白名单"); await reload(); } catch (error) { notify((error as Error).message, true); } }
  async function act(action: "toggle" | "reset_password", id: string, password = "") { try { await requestJson("/api/users", { method: "POST", body: JSON.stringify({ action, id, password }) }, csrf); setResetId(""); notify(action === "toggle" ? "账号状态已更新" : "临时密码已重置"); await reload(); } catch (error) { notify((error as Error).message, true); } }
  return <div className="section-stack"><header className="page-heading"><div><span className="eyebrow">ACCESS CONTROL</span><h1>账号白名单</h1><p>只有负责人能添加、停用或重置编辑账号；每次变更都会留下日志。</p></div><div className="status-chip">{users.filter((item) => item.enabled).length} 个有效账号</div></header><div className="content-grid user-layout"><form className="panel editor-panel" onSubmit={create}><div className="panel-title"><div><span>添加编辑账号</span><small>对方首次登录后必须修改临时密码</small></div></div><label><span>用户名</span><input name="username" pattern="[a-z0-9_-]{3,40}" placeholder="例如：team_editor" required /></label><label><span>临时密码（至少 12 位）</span><input name="password" type="password" minLength={12} required /></label><button className="primary-button">加入白名单</button></form><section className="panel list-panel"><div className="panel-title"><div><span>管理员成员</span><small>负责人账号不能在这里停用</small></div></div><div className="member-list">{users.map((item) => <article key={item.id}><span className="avatar">{item.username.slice(0, 1).toUpperCase()}</span><div><h3>{item.username}{item.id === currentId && <em>当前账号</em>}</h3><p>{item.role === "owner" ? "负责人" : "内容编辑"} · {item.enabled ? "可登录" : "已停用"}</p><small>最近登录：{formatTime(item.last_login_at)}</small>{resetId === item.id && <div className="inline-reset"><input id={`reset-${item.id}`} type="password" minLength={12} placeholder="输入新临时密码" /><button onClick={() => act("reset_password", item.id, (document.getElementById(`reset-${item.id}`) as HTMLInputElement).value)}>确认重置</button></div>}</div>{item.id !== currentId && <div className="member-actions"><button onClick={() => act("toggle", item.id)}>{item.enabled ? "停用" : "启用"}</button><button onClick={() => setResetId(resetId === item.id ? "" : item.id)}>重置密码</button></div>}</article>)}</div></section></div></div>;
}

function LogsPanel({ logs, username, action, setUsername, setAction, reload }: { logs: AuditLog[]; username: string; action: string; setUsername: (v: string) => void; setAction: (v: string) => void; reload: () => void }) {
  return <div className="section-stack"><header className="page-heading"><div><span className="eyebrow">AUDIT TRAIL</span><h1>管理员操作日志</h1><p>谁在什么时间改了什么，都会按时间倒序保留。</p></div></header><section className="panel logs-panel"><div className="log-filter"><input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="按用户名筛选" /><select value={action} onChange={(event) => setAction(event.target.value)}><option value="">全部操作</option>{Object.entries(actionNames).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><button onClick={reload}>查询日志</button></div><div className="log-list">{logs.length ? logs.map((log) => <article key={log.id}><div className="log-time"><b>{formatTime(log.created_at)}</b><span>北京时间</span></div><div className="log-dot" /><div className="log-copy"><div><b>{log.username}</b><span>{actionNames[log.action] ?? log.action}</span></div><p>{log.resource_type}{log.resource_id ? ` · ${log.resource_id.slice(0, 28)}` : ""}</p>{Object.keys(log.details).length > 0 && <code>{JSON.stringify(log.details)}</code>}<small>来源摘要 {log.ip_hash || "—"}</small></div></article>) : <div className="empty"><b>没有符合条件的日志</b><span>调整筛选条件后再查询。</span></div>}</div></section></div>;
}
