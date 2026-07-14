"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Answer = {
  id: string;
  category: string;
  question: string;
  lead: string;
  sample: string[];
  actions: string[];
  update: string;
  source: string;
  sourceUrl: string;
  keywords: string[];
  aiPlan?: string[];
};

type StudentPost = { image: string; title: string; quote: string; credit: string };

const answers: Answer[] = [
  {
    id: "dorm",
    category: "宿舍环境",
    question: "宿舍整体环境怎么样？床多大？",
    lead: "学校 2025 年答疑给出的床体总体尺寸约为 2.0m × 0.9m，实际可用约为 1.9m × 0.9m；具体卫浴、桌柜与空间仍会因园区和楼栋而不同。",
    sample: ["宿舍由学校统一安排，园区、楼栋、房间和床位以新生平台或现场结果为准。", "床品按照约 1.9m × 0.9m 的实际可用尺寸准备更稳妥。", "漳州沿海湿热，透气床品、除湿袋和日常通风比一次买齐大件更实用。"],
    actions: ["先买通用床品和少量防潮用品", "床帘、收纳架等尺寸敏感物品等看到床位后再买", "入住当天检查门锁、插座、空调、水龙头和家具"],
    update: "2026 宿舍分配时间、具体房型与各楼栋设施尚未发布，需要学生团队按园区补充实拍与实测。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["宿舍", "床", "床垫", "尺寸", "独卫", "公卫", "环境"],
  },
  {
    id: "transfer",
    category: "转专业",
    question: "转专业政策怎么样？应该提前准备什么？",
    lead: "可以参考正在执行的 2026 年在校生方案：第一学期不能转专业，每学期后半段发布通知，申请通过后通常在下一学期注册时生效。",
    sample: ["2026 年本轮申请时间为 5 月 11 日 08:00 至 5 月 12 日 23:59。", "申请路径为教务系统“调查申报 → 转专业申请”；超出接收名额时组织公开选拔。", "语言、艺术等专业按英语/日语成绩排序；其他专业数学与英语/日语各占 50%，在校期间原则上只有一次机会。"],
    actions: ["先比较两个专业的培养方案", "关注教务部每学期后半段通知", "提前评估补修课程、学费变化和可能延长学制的成本"],
    update: "这是 2026 年在校生当前方案，不等于 2026 级新生未来申请时的最终政策，但可用于理解流程和准备方向。",
    source: "教务部｜2026年转专业工作通知",
    sourceUrl: "https://jwb.xujc.com/2026/0506/c3389a169781/page.htm",
    keywords: ["转专业", "申请", "考试", "名额", "数学", "英语"],
  },
  {
    id: "report",
    category: "报到",
    question: "什么时候报到？新生要先在线上做什么？",
    lead: "先用上一届建立时间感：2025 级在 9 月 2 日 08:00—18:00 报到，新生服务平台从 8 月 13 日开放至报到前。",
    sample: ["登录 welcome.xujc.com，使用录取通知书编号和考生号进入。", "在线获取学号、学校邮箱等信息，再逐项完成平台任务。", "2025 年 10:00—13:00 为报到高峰，无法按时报到者需联系学校办理相应手续。"],
    actions: ["保留录取通知书编号和考生号", "等待 2026 平台正式开放后一次完成线上任务", "行程预留延误时间并保存辅导员联系方式"],
    update: "2026 报到日期、平台开放时间和院系报到点尚未公布，当前只能把 2025 流程作为参考框架。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["报到", "开学", "平台", "学号", "邮箱", "welcome"],
  },
  {
    id: "payment",
    category: "费用缴纳",
    question: "学费和住宿费往年怎么交？",
    lead: "2025 年学校给出三条实际路径：财务微服务、统一支付平台，以及随录取通知书寄送的建设银行借记卡代扣。",
    sample: ["微信进入“厦门大学嘉庚学院财务微服务”办理。", "通过学校统一支付平台缴费。", "建设银行卡需先激活并授权；2025 年从 8 月 18 日起开始批量扣款。"],
    actions: ["先核对今年通知是否继续沿用三条路径", "缴费前核对收款主体和学校域名", "完成后保存成功页面和电子票据"],
    update: "2026 具体金额、截止时间和扣款起始日尚未公布；防骗提醒是补充，不能替代具体缴费步骤。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["缴费", "学费", "住宿费", "建行", "财务", "代扣"],
  },
  {
    id: "transport",
    category: "到校交通",
    question: "从厦门北站或高崎机场到学校，应该怎么走？",
    lead: "2025 年学校在厦门北站北广场、高崎机场 T3/T4 和鹭江一带码头设置迎新接待并提供免费接驳；2026 最优先仍是等待当年接站通知。",
    sample: ["厦门北站：北广场设置接待点，安排免费定时班车到校。", "高崎机场：T3、T4 航站楼设置接待点，安排免费定时班车到校。", "码头方向：2025 年设置迎新接待并按时段组织船班、接驳车衔接。"],
    actions: ["买票前先确认 2026 是否有官方接站", "保留一条不依赖接站的备用路线", "行李多或深夜到达时优先少换乘方案"],
    update: "班车站点、发车时段和轮渡班次会变化，出发当天必须再查学校通知、实时地图和厦门港官方航班。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["厦门北", "高崎", "机场", "接站", "班车", "轮渡", "怎么走"],
    aiPlan: ["首选：2026 学校官方免费接站。确认接待点和服务时间后，按志愿者指引乘车。", "行李多、错过接站或多人同行：直接使用实时地图叫车前往“厦门大学漳州校区嘉庚学院主校门”，上车前确认是否走高速和实时费用。", "行李少、白天到达且希望节省费用：先按实时地图到厦门鹭江码头，乘厦漳航线到漳州长海客运码头，再换乘网约车或当地公共交通到校。船班当天通过厦门港官方渠道核对。"],
  },
  {
    id: "packing",
    category: "行李清单",
    question: "作为新生，到学校要准备哪些东西？",
    lead: "准备顺序应当是证件材料优先、通用生活用品其次、尺寸敏感的大件最后。不要在不知道宿舍结果时把所有物品一次买齐。",
    sample: ["2025 年要求全体新生准备 4 张近期一寸白底彩照，深色衣服、无边框。", "身份证、录取通知书、档案与党团材料单独装袋并随身保管。", "普通床品、雨具、常用药和充电设备可以先准备；床帘、收纳柜等看到床位后再买。"],
    actions: ["做一份证件材料清单并逐项拍照备份", "与室友确认插排、清洁工具等可共用物品", "给行李和快递写清院系、电话及生活区"],
    update: "2026 证件照数量、档案提交方式和军训用品要求仍需等录取材料确认。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["行李", "准备", "照片", "证件", "床品", "快递", "档案"],
  },
  {
    id: "map",
    category: "校园地图",
    question: "学校地图在哪里看？我们会不会做自己的地图？",
    lead: "学校官网目前提供《厦门大学漳州校区平面图》，但页面发布时间为 2016 年。本站不会直接把旧图改造成“最新地图”，而会先逐点核验再发布学生版。",
    sample: ["官方底图列出主楼群、图书馆、教学楼、生活区、食堂和校门等主要地点。", "旧图可以帮助理解校园整体结构，但商铺、服务点和部分通行规则可能已经变化。", "学生版地图将记录地点坐标、实地照片、核验日期和核验人。"],
    actions: ["当前先打开官方地图了解整体方向", "到校后使用实时地图核对具体入口", "欢迎不同园区同学提交实地纠错"],
    update: "学生版地图在至少两名同学实地核验同一地点后才上线；未核验点位不公开。",
    source: "学校官网｜厦门大学漳州校区平面图",
    sourceUrl: "https://www.xujc.com/info/kx4yyd4o.html",
    keywords: ["地图", "教学楼", "食堂", "宿舍区", "校门", "位置"],
  },
  {
    id: "course",
    category: "选课学习",
    question: "第一学期要抢很多课吗？英语要分班考吗？",
    lead: "按 2025 年官方答疑：第一学期以必修课为主，通常只需要选择体育俱乐部课程；当年不组织英语分级考试。",
    sample: ["主要课程由培养方案安排，不是所有课都需要自己抢。", "通常需要重点关注体育俱乐部课程选择。", "2025 年没有英语分级考试，也不需要购买无线耳机。"],
    actions: ["入学后先核对个人课表", "提前测试统一身份认证和综合教务系统", "重点关注体育选课和退补选通知"],
    update: "2026 是否继续不设分级考试、体育选课方式是否变化，需要等新生教学安排。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["选课", "体育", "英语", "分级考", "课表", "教务"],
  },
];

const interestOrder = ["dorm", "transfer", "report", "payment", "transport", "packing", "map", "course"];
const interestAnswers = interestOrder.map((id) => answers.find((item) => item.id === id)!).filter(Boolean);

const fallbackPosts: StudentPost[] = [
  { image: "/campus/sunrise.jpg", title: "晨光投稿位", quote: "这里将放一位同学与校园有关的一句话。", credit: "示例占位 · 等待学生投稿" },
  { image: "/campus/north-living.jpg", title: "生活区投稿位", quote: "一张真实照片，配一段真实的校园记忆。", credit: "示例占位 · 等待学生投稿" },
  { image: "/campus/moon-bridge.jpg", title: "晚风投稿位", quote: "投稿会先征得授权，再由内容组审核发布。", credit: "示例占位 · 等待学生投稿" },
];

const gallery = [
  { src: "/campus/main-complex.jpg", title: "主楼群", credit: "厦门大学嘉庚学院官网" },
  { src: "/campus/campus-panorama.jpg", title: "从南向北看校园", credit: "摄影：聂略韬" },
  { src: "/campus/north-living.jpg", title: "北区生活区", credit: "摄影：刘康炜" },
  { src: "/campus/sunrise.jpg", title: "从凌云楼看红日初升", credit: "摄影：陈昊翔" },
];

function jumpTo(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }

export function HomeExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("dorm");
  const [searched, setSearched] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [posts, setPosts] = useState<StudentPost[]>(fallbackPosts);

  const selected = answers.find((item) => item.id === selectedId) ?? answers[0];
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return answers.filter((item) => [item.question, item.category, item.lead, ...item.keywords].join(" ").toLowerCase().includes(needle)).slice(0, 5);
  }, [query]);

  useEffect(() => {
    fetch("/content/student-gallery.md", { cache: "no-store" }).then((response) => response.ok ? response.text() : "").then((text) => {
      const parsed = text.split(/\r?\n/).filter((line) => line.trim().startsWith("- ")).map((line) => line.trim().slice(2).split("|").map((part) => part.trim())).filter((parts) => parts.length >= 4).map(([image, title, quote, credit]) => ({ image, title, quote, credit }));
      if (parsed.length) setPosts(parsed);
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setModalOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); };
  }, [modalOpen]);

  function openAnswer(item: Answer) { setSelectedId(item.id); setQuery(item.keywords[0]); setSearched(false); setModalOpen(true); }
  function submit(event: FormEvent) { event.preventDefault(); setSearched(true); if (matches[0]) { setSelectedId(matches[0].id); setModalOpen(true); } }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="嘉庚小百科首页"><span className="brand-arch" aria-hidden="true"><i /></span><span><strong>嘉庚小百科</strong><small>TAN KAH KEE FRESHMAN GUIDE</small></span></a>
        <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="打开导航">{menuOpen ? "收起" : "目录"}</button>
        <nav className={menuOpen ? "nav-open" : ""}>
          <button onClick={() => jumpTo("assistant")}>问小百科</button>
          <button onClick={() => jumpTo("handbook")}>新生手册</button>
          <button onClick={() => jumpTo("campus")}>校园风光</button>
          <a href="/school-sites">校方入口</a>
          <button className="nav-accent" onClick={() => jumpTo("sources")}>核验来源 ↗</button>
        </nav>
      </header>

      <section className="hero" id="top">
        <img src="/campus/main-complex.jpg" alt="厦门大学嘉庚学院主楼群" />
        <div className="hero-shade" />
        <div className="hero-content page-shell">
          <p className="edition"><span>2026</span> 新生手册 · 持续核验中</p>
          <h1>先看懂学校，<br />再安心出发。</h1>
          <p className="hero-lead">把散落在通知、官网和往年经验里的信息，整理成一份能直接行动的新生指南。</p>
          <div className="hero-actions"><button onClick={() => jumpTo("assistant")}>现在提问 <span>↘</span></button><a className="ghost-button" href="/school-sites">常用校方入口</a></div>
          <div className="hero-note"><span>01</span><p>实景图｜厦门大学嘉庚学院主楼群<br /><small>图片来源：学校官网校园风光</small></p></div>
        </div>
        <div className="colonnade" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </section>

      <section className="signal-bar"><div className="page-shell signal-grid"><div><span>资料版本</span><strong>2025 官方样本 + 2026 已发布通知</strong></div><div><span>回答方式</span><strong>弹出卡片 · 不离开当前问题</strong></div><div><span>入口核验</span><strong>2026.07.13</strong></div><div className="live-dot"><i /><strong>持续更新</strong></div></div></section>

      <section className="assistant-section" id="assistant"><div className="page-shell assistant-grid">
        <div className="assistant-copy"><p className="kicker">ASK THE HANDBOOK</p><h2>点击问题，<br />直接得到一张答案卡。</h2><p>每张卡先给往届真实方案，再给目前可执行的建议，最后说明 2026 仍需等待什么。交通问题会同时提供上一届接站与无接站时的推荐路线。</p><div className="assistant-orbit" aria-hidden="true"><span>问</span><i /><i /><i /></div></div>
        <div className="question-console"><div className="console-top"><span><i /> 结构化问答在线</span><small>8 个新生高兴趣主题</small></div><form onSubmit={submit}><label htmlFor="question">你现在最想知道什么？</label><div className="search-box"><input id="question" value={query} onChange={(event) => { setQuery(event.target.value); setSearched(false); }} placeholder="例如：厦门北站怎么到学校？" /><button type="submit" aria-label="搜索">↗</button></div></form>
          <div className="prompt-chips">{interestAnswers.slice(0, 6).map((item) => <button key={item.id} onClick={() => openAnswer(item)}>{item.category}</button>)}</div>
          {searched && query && <div className="match-panel">{matches.length ? matches.map((item) => <button key={item.id} onClick={() => openAnswer(item)}><span>{item.category}</span>{item.question}<i>→</i></button>) : <p>没有直接匹配。可以试试“宿舍、转专业、报到、缴费、交通、行李、地图”。</p>}</div>}
        </div>
      </div></section>

      <section className="answer-section" id="answer-canvas"><div className="page-shell"><div className="answer-heading"><p className="kicker">INTEREST RADAR / 新生最关心</p><span>点击任一问题打开答案卡</span></div><div className="answer-title-row"><h2>{selected.question}</h2><span className="reference-pill">往届具体参考</span></div><p className="answer-lead">{selected.lead}</p><div className="interest-grid">{interestAnswers.map((item, index) => <button key={item.id} className={item.id === selected.id ? "active" : ""} onClick={() => openAnswer(item)}><span>0{index + 1}</span><strong>{item.category}</strong><small>{item.question}</small><i>↗</i></button>)}</div></div></section>

      <section className="handbook-section" id="handbook"><div className="page-shell"><div className="section-intro"><div><p className="kicker">DORM FIRST KIT</p><h2>寝室准备，<br />只放真正相关的东西。</h2></div><p>尺寸、潮湿、安全和收纳属于同一个使用场景。证件照、分级考试和转专业不再混在这一栏。</p></div>
        <div className="fact-grid dorm-facts"><article><span>1.9 × 0.9</span><h3>米</h3><p>上一届答疑中的床铺<br />实际可用参考尺寸</p></article><article><span>防潮</span><h3>优先</h3><p>透气床品、除湿袋<br />少量先备，到校再补</p></article><article><span>3C</span><h3>合格</h3><p>选择正规插排<br />不使用违规大功率电器</p></article><article><span>入住后</span><h3>再买</h3><p>床帘、收纳架等大件<br />先看实际空间和室友需求</p></article></div>
      </div></section>

      <section className="campus-section" id="campus"><div className="page-shell"><div className="section-intro campus-intro"><div><p className="kicker">OFFICIAL CAMPUS VIEW</p><h2>学校官方风光，<br />先建立准确的校园印象。</h2></div><p>官方图片负责呈现校园全貌；学生投稿负责记录生活瞬间。两类内容会明确区分来源，不把投稿包装成学校宣传图。</p></div><div className="photo-grid">{gallery.map((photo, index) => <figure key={photo.src} className={`photo-${index + 1}`}><img src={photo.src} alt={photo.title} loading="lazy" /><figcaption><span>0{index + 1}</span><div><strong>{photo.title}</strong><small>{photo.credit} · 图片来源：学院官网</small></div></figcaption></figure>)}</div>
        <div className="student-gallery-head"><div><p className="kicker">STUDENT SUBMISSIONS</p><h3>同学眼里的嘉园</h3></div><p>照片＋一句话＋署名方式＋授权范围，经内容组审核后加入滚动播放。</p></div><div className="student-strip"><div className="student-track">{[...posts, ...posts].map((post, index) => <figure key={`${post.title}-${index}`}><img src={post.image} alt={post.title} loading="lazy" /><figcaption><strong>{post.title}</strong><blockquote>“{post.quote}”</blockquote><small>{post.credit}</small></figcaption></figure>)}</div></div><p className="submission-note">投稿模块当前使用示例占位。正式开放前需确定投稿渠道、图片授权协议与审核负责人。</p>
      </div></section>

      <section className="map-section"><div className="page-shell map-grid"><div className="map-visual" aria-hidden="true"><span>主楼群</span><i /><span>图书馆</span><i /><span>生活区</span><i /><span>校门</span></div><div><p className="kicker">VERIFIED CAMPUS MAP</p><h2>学生版地图，<br />准确比好看更重要。</h2><p>学校官网现有平面图发布于 2016 年，可作为底图，但不能直接宣称是最新版本。学生版将逐点核验教学楼、宿舍区、食堂、快递、校医院和校门入口。</p><ol><li><span>01</span>官方底图建立地点清单</li><li><span>02</span>两名同学实地核验位置与照片</li><li><span>03</span>标注核验日期后再公开</li></ol><a href="https://www.xujc.com/info/kx4yyd4o.html" target="_blank" rel="noreferrer">先查看学校官方平面图 ↗</a></div></div></section>

      <section className="faq-section"><div className="page-shell faq-grid"><div className="faq-sticky"><p className="kicker">MOST INTERESTED</p><h2>新生最感兴趣的<br />八个问题。</h2><p>顺序按照宿舍、转专业、报到、费用、交通、行李、地图和选课排列。</p></div><div className="faq-list">{interestAnswers.map((item, index) => <details key={item.id}><summary><span>0{index + 1}</span><strong>{item.question}</strong><i>＋</i></summary><div><p>{item.lead}</p><button onClick={() => openAnswer(item)}>打开完整答案卡 →</button></div></details>)}</div></div></section>

      <section className="sources-section" id="sources"><div className="page-shell"><div className="section-intro source-intro"><div><p className="kicker">SOURCE OF TRUTH</p><h2>校方系统，<br />已经单独整理成页面。</h2></div><p>综合教务、教学文件、校园服务、学工、邮件、就业、图书馆和教务部入口均按重要程度排列，并标明 HTTPS 或旧版 HTTP 限制。</p></div><a className="portal-cta" href="/school-sites"><span>打开校方网站导航</span><strong>12+ 个已核验入口</strong><i>↗</i></a></div></section>

      <footer><div className="page-shell footer-grid"><div className="brand footer-brand"><span className="brand-arch" aria-hidden="true"><i /></span><span><strong>嘉庚小百科</strong><small>写给即将抵达这里的你</small></span></div><p>本站是学生信息整理项目，不代表学校官方。往年数据均标注年份，办理事项以录取通知书和当年正式通知为准。</p><div><a href="/school-sites">校方入口 ↗</a><button onClick={() => jumpTo("top")}>回到顶部 ↑</button></div></div><div className="page-shell copyright"><span>© 2026 嘉庚小百科</span><span>止于至善 · CONTINUE TO VERIFY</span></div></footer>

      {modalOpen && <div className="answer-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section className="answer-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModalOpen(false)} aria-label="关闭答案卡">×</button><p className="kicker">ANSWER CARD / {selected.category}</p><h2 id="modal-title">{selected.question}</h2><p className="modal-lead">{selected.lead}</p><div className="modal-columns"><article><span>01</span><h3>上一届具体参考</h3><ul>{selected.sample.map((text) => <li key={text}>{text}</li>)}</ul></article><article><span>02</span><h3>{selected.aiPlan ? "当前推荐怎么走" : "现在可以准备"}</h3><ul>{(selected.aiPlan ?? selected.actions).map((text) => <li key={text}>{text}</li>)}</ul></article></div><div className="modal-update"><strong>2026 待更新</strong><p>{selected.update}</p></div><div className="modal-footer"><small>来源：{selected.source}</small><a href={selected.sourceUrl} target="_blank" rel="noreferrer">打开原始来源 ↗</a></div></section></div>}
    </main>
  );
}
