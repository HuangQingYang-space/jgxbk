"use client";

import { FormEvent, useMemo, useState } from "react";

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
};

const answers: Answer[] = [
  {
    id: "report",
    category: "报到",
    question: "新生什么时候报到？要先在线上做什么？",
    lead: "先用上一届的完整流程建立时间感：2025 级新生在 9 月 2 日 08:00—18:00 报到，新生服务平台从 8 月 13 日开放至报到前。",
    sample: [
      "登录 welcome.xujc.com，使用录取通知书编号和考生号（不是准考证号）进入。",
      "在线获取学号、学校邮箱等入学信息，再按平台任务逐项办理。",
      "2025 年 10:00—13:00 为报到高峰；无法按时报到者需联系教务部办理延期报到或保留入学资格。",
    ],
    actions: ["保留录取通知书编号与考生号", "等 2026 平台开放后一次完成线上任务", "行程尽量避开中午高峰"],
    update: "2026 级的报到日期、平台开放时间与院系报到点尚需用录取通知书和学校新通知替换。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["报到", "开学", "时间", "平台", "学号", "邮箱", "welcome"],
  },
  {
    id: "payment",
    category: "缴费",
    question: "学费和住宿费往年具体怎么交？",
    lead: "2025 年学校给出了三种路径，不是只有一句“等通知”：财务微服务、统一支付平台，以及随录取通知书寄送的建行借记卡代扣。",
    sample: [
      "微信进入“厦门大学嘉庚学院财务微服务”办理。",
      "通过学校统一支付平台缴费。",
      "使用随录取通知书寄送的建设银行借记卡：先激活并完成授权，2025 年从 8 月 18 日起开始批量扣款。",
    ],
    actions: ["先核对 2026 缴费通知是否沿用三条路径", "准备本人银行卡与手机验证", "缴费后保存电子票据和成功页面"],
    update: "具体金额、扣款起始日、平台入口与银行卡安排以 2026 缴费通知为准；防骗提醒只作为补充。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["缴费", "学费", "住宿费", "银行卡", "建行", "财务", "代扣"],
  },
  {
    id: "transport",
    category: "交通",
    question: "从厦门北站或高崎机场到学校，往年怎么接站？",
    lead: "2025 年学校在厦门北站北广场、高崎机场 T3/T4 和轮渡码头设置迎新接待，并提供免费接驳。",
    sample: [
      "厦门北站：北广场设置接待点，安排免费定时班车到校。",
      "高崎机场：T3、T4 航站楼设置接待点，安排免费定时班车到校。",
      "轮渡码头：2025 年 08:00—13:00 视人数或满员发车；13:00—18:00 船班按半点、接驳车按整点衔接。",
    ],
    actions: ["买票前先看 2026 接站通知", "保留一条不依赖接站的备用路线", "确认到达的是厦门北站北广场或对应航站楼"],
    update: "2026 是否保留相同站点、班次和服务时段仍需核验，不能直接复制 2025 时刻表。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["交通", "厦门北", "高崎", "机场", "接站", "班车", "轮渡"],
  },
  {
    id: "files",
    category: "材料",
    question: "档案、证件照和行李应该怎么准备？",
    lead: "2025 年的材料要求很具体：全体新生准备 4 张近期一寸白底彩照；档案通常由招考部门寄送，确需自带时必须保持密封完整。",
    sample: [
      "证件照：4 张近期一寸彩照，白底、深色衣服、无边框；电子照片后续由辅导员收集。",
      "档案：通常由县、市或省级招生部门寄送；如要求自带，须完整密封并加盖骑缝章，同时带高考准考证或相关证明。",
      "行李邮寄地址样例：福建省漳州市龙海区招商局漳州开发区厦门大学漳州校区嘉庚学院，邮编 363123，并写明 2025 级××院系学生及南/中/北区。",
    ],
    actions: ["先问高中档案由谁寄送", "照片按 4 张准备并保留电子版", "行李收件信息写清院系、电话和生活区"],
    update: "档案接收人、电话、生活区和 2026 年邮寄格式需要以新材料为准。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["档案", "照片", "证件照", "行李", "邮寄", "材料", "准考证"],
  },
  {
    id: "organization",
    category: "关系转接",
    question: "户口、党组织和团组织关系往年怎么处理？",
    lead: "户口迁移在 2025 年是自愿选择；党团关系则按生源地和系统分别办理，并非所有人拿同一张纸到校。",
    sample: [
      "户口：自愿迁移；学校在 2025 答疑中明确，如无特殊需要，不建议迁移。",
      "党员：福建省内通过闽政通或“党员e家”线上转接；省外可线上或纸质介绍信，接收组织为“中共厦门大学嘉庚学院委员会”。",
      "团员：通过“福建共青团”微信公众号的“智慧团建”办理；没有班级团支部时，可先转入流动团员团支部。",
    ],
    actions: ["确认自己属于省内还是省外转接", "保存组织关系转接回执", "不确定班级团支部时先联系辅导员"],
    update: "2026 的系统名称、接收组织全称和办理时限需要再次核验。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["户口", "党员", "团员", "党组织", "团组织", "智慧团建", "党员e家"],
  },
  {
    id: "dorm",
    category: "宿舍",
    question: "宿舍床多大？用品要怎么买？",
    lead: "学校 2025 年答疑给出的床体总体尺寸约为 2.0m × 0.9m，实际可用约为 1.9m × 0.9m。这个数字可以直接指导床垫和床品选择。",
    sample: [
      "床品按 1.9m × 0.9m 的实际可用尺寸选购更稳妥。",
      "宿舍由学校统一安排，具体园区、楼栋、房间和床位以新生平台或现场结果为准。",
      "漳州沿海湿热，除湿用品和透气床品实用；大件收纳、床帘可等看到实际床位后再买。",
    ],
    actions: ["先买通用床品", "尺寸敏感的大件延后购买", "拿到宿舍结果后再核对卫浴、桌柜与空调配置"],
    update: "不同楼栋的空间、卫浴与家具可能有差异，2026 宿舍分配截图和最新楼栋信息仍缺。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["宿舍", "床", "床垫", "床帘", "尺寸", "园区", "楼栋"],
  },
  {
    id: "course",
    category: "学习",
    question: "大一第一学期要抢很多课吗？英语要分班考吗？",
    lead: "按 2025 年官方答疑：第一学期以必修课为主，通常只需要选择体育俱乐部课程；当年不组织英语分级考试。",
    sample: [
      "第一学期的主要课程由培养方案安排，不是所有课都要自己抢。",
      "通常需要关注的是体育俱乐部课程选择，具体轮次看教务部通知。",
      "2025 年没有英语分级考试，也不需要购买无线耳机，英语听力采用外放广播。",
    ],
    actions: ["入学后先核对个人课表", "提前测试统一身份认证与教务系统", "重点盯体育选课通知"],
    update: "2026 是否继续不设英语分级考、体育选课方式是否变化，要等新生教学安排确认。",
    source: "学校官网｜2025级新生入学常见问题",
    sourceUrl: "https://www.xujc.com/info/dnoko2gz.html",
    keywords: ["选课", "体育", "英语", "分级考", "耳机", "课表", "教务"],
  },
  {
    id: "transfer",
    category: "转专业",
    question: "入学后能转专业吗？2026 年方案具体是什么？",
    lead: "可以参考正在执行的 2026 年在校生方案：第一学期不能转专业；每学期后半段发布通知，申请通过后在下一学期注册时生效。",
    sample: [
      "2026 年本轮咨询会在 5 月 8 日举行，申请时间为 5 月 11 日 08:00 至 5 月 12 日 23:59。",
      "申请路径为教务系统“调查申报 → 转专业申请”；名额超出时组织公开选拔考试。",
      "语言、艺术等专业按英语/日语成绩排序；其他专业数学与英语/日语各占 50%。在校期间原则上只有一次转专业机会。",
    ],
    actions: ["先比较原专业与目标专业培养方案", "关注教务部每学期后半段通知", "评估补修、学费变化和可能延长学制的成本"],
    update: "这份是 2026 年在校生当前方案，不等于 2026 级新生未来申请时的最终政策，但比泛泛而谈更有参考价值。",
    source: "教务部｜2026年转专业工作通知",
    sourceUrl: "https://jwb.xujc.com/2026/0506/c3389a169781/page.htm",
    keywords: ["转专业", "申请", "考试", "名额", "数学", "英语", "教务"],
  },
];

const checkpoints = [
  { date: "8.13", label: "平台开放", text: "2025 新生服务平台开放参考" },
  { date: "8.18", label: "开始代扣", text: "2025 建行卡批量扣款参考" },
  { date: "9.02", label: "到校报到", text: "2025 报到日 08:00—18:00" },
  { date: "第一学期", label: "先适应", text: "必修为主，不能转专业" },
];

const gallery = [
  { src: "/campus/main-complex.jpg", title: "主楼群", credit: "厦门大学嘉庚学院官网" },
  { src: "/campus/campus-panorama.jpg", title: "从南向北看校园", credit: "摄影：聂略韬" },
  { src: "/campus/north-living.jpg", title: "北区生活区", credit: "摄影：刘康炜" },
  { src: "/campus/sunrise.jpg", title: "从凌云楼看红日初升", credit: "摄影：陈昊翔" },
];

const officialLinks = [
  { title: "学院官网", note: "新闻、通知与部门入口", url: "https://www.xujc.com/" },
  { title: "招生信息网", note: "录取与新生信息", url: "https://zsb.xujc.com/" },
  { title: "教务部", note: "课程、考试与转专业", url: "https://jwb.xujc.com/" },
  { title: "统一身份认证", note: "校内系统登录入口", url: "https://ids.xujc.com/" },
];

function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function HandbookApp() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("report");
  const [searched, setSearched] = useState(false);

  const selected = answers.find((item) => item.id === selectedId) ?? answers[0];

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return answers
      .map((item) => {
        const haystack = [item.question, item.category, item.lead, ...item.keywords].join(" ").toLowerCase();
        const score = item.keywords.reduce((sum, key) => sum + (normalized.includes(key.toLowerCase()) || haystack.includes(normalized) ? 2 : 0), 0);
        return { item, score };
      })
      .filter(({ item, score }) => score > 0 || item.question.includes(normalized))
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item)
      .slice(0, 4);
  }, [query]);

  function choose(item: Answer) {
    setSelectedId(item.id);
    setQuery(item.keywords[0]);
    setSearched(true);
    requestAnimationFrame(() => jumpTo("answer-canvas"));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSearched(true);
    if (matches[0]) setSelectedId(matches[0].id);
    requestAnimationFrame(() => jumpTo("answer-canvas"));
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="嘉庚小百科首页">
          <span className="brand-arch" aria-hidden="true"><i /></span>
          <span><strong>嘉庚小百科</strong><small>TAN KAH KEE FRESHMAN GUIDE</small></span>
        </a>
        <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="打开导航">{menuOpen ? "收起" : "目录"}</button>
        <nav className={menuOpen ? "nav-open" : ""}>
          <button onClick={() => jumpTo("assistant")}>问小百科</button>
          <button onClick={() => jumpTo("handbook")}>新生手册</button>
          <button onClick={() => jumpTo("campus")}>校园印象</button>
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
          <div className="hero-actions">
            <button onClick={() => jumpTo("assistant")}>现在提问 <span>↘</span></button>
            <button className="ghost-button" onClick={() => jumpTo("handbook")}>浏览完整手册</button>
          </div>
          <div className="hero-note"><span>01</span><p>实景图｜厦门大学嘉庚学院主楼群<br /><small>图片来源：学校官网校园风光</small></p></div>
        </div>
        <div className="colonnade" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </section>

      <section className="signal-bar">
        <div className="page-shell signal-grid">
          <div><span>资料版本</span><strong>2025 官方样本 + 2026 已发布通知</strong></div>
          <div><span>内容原则</span><strong>先给具体方案，再标更新项</strong></div>
          <div><span>最后核验</span><strong>2026.07.13</strong></div>
          <div className="live-dot"><i /> <strong>持续更新</strong></div>
        </div>
      </section>

      <section className="assistant-section" id="assistant">
        <div className="page-shell assistant-grid">
          <div className="assistant-copy">
            <p className="kicker">ASK THE HANDBOOK</p>
            <h2>像问一个靠谱的学长，<br />但每句话都能追到来源。</h2>
            <p>这里不是无依据的聊天机器人。系统会在已核验的新生资料中匹配答案，并明确区分“往年已执行”和“今年待更新”。</p>
            <div className="assistant-orbit" aria-hidden="true"><span>问</span><i /><i /><i /></div>
          </div>

          <div className="question-console">
            <div className="console-top"><span><i /> 结构化问答在线</span><small>8 个高频主题已核验</small></div>
            <form onSubmit={submit}>
              <label htmlFor="question">你现在最想知道什么？</label>
              <div className="search-box">
                <input id="question" value={query} onChange={(event) => { setQuery(event.target.value); setSearched(false); }} placeholder="例如：厦门北站有接站吗？" />
                <button type="submit" aria-label="搜索">↗</button>
              </div>
            </form>
            <div className="prompt-chips">
              {answers.slice(0, 6).map((item) => <button key={item.id} onClick={() => choose(item)}>{item.keywords[0]}</button>)}
            </div>
            {searched && query && (
              <div className="match-panel">
                {matches.length ? matches.map((item) => <button key={item.id} onClick={() => choose(item)}><span>{item.category}</span>{item.question}<i>→</i></button>) : <p>暂时没有直接匹配。你可以试试“报到、缴费、接站、宿舍、选课、转专业”。</p>}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="answer-section" id="answer-canvas">
        <div className="page-shell">
          <div className="answer-heading">
            <p className="kicker">VERIFIED ANSWER / {selected.category}</p>
            <span>回答依据更新于 2026.07.13</span>
          </div>
          <div className="answer-title-row"><h2>{selected.question}</h2><span className="reference-pill">2025 官方参考</span></div>
          <p className="answer-lead">{selected.lead}</p>
          <div className="answer-cards">
            <article className="sample-card">
              <span className="card-index">01</span>
              <h3>上一届具体怎么做</h3>
              <ul>{selected.sample.map((text) => <li key={text}><span>✓</span>{text}</li>)}</ul>
            </article>
            <article>
              <span className="card-index">02</span>
              <h3>你现在可以准备</h3>
              <ul>{selected.actions.map((text) => <li key={text}><span>→</span>{text}</li>)}</ul>
            </article>
            <article className="update-card">
              <span className="card-index">03</span>
              <h3>2026 需要替换的部分</h3>
              <p>{selected.update}</p>
              <a href={selected.sourceUrl} target="_blank" rel="noreferrer">查看原始来源 <span>↗</span></a>
            </article>
          </div>
          <div className="answer-switcher" aria-label="切换问题">
            {answers.map((item) => <button className={item.id === selected.id ? "active" : ""} key={item.id} onClick={() => choose(item)}><span>{item.category}</span>{item.question}</button>)}
          </div>
        </div>
      </section>

      <section className="handbook-section" id="handbook">
        <div className="page-shell">
          <div className="section-intro">
            <div><p className="kicker">THE 2025 SAMPLE</p><h2>先用一条真实时间线，<br />理解入学节奏。</h2></div>
            <p>这不是对 2026 日期的预测，而是上一届已经执行过的官方流程。等今年通知发布后，只替换变化的节点，不从零开始。</p>
          </div>
          <div className="timeline">
            {checkpoints.map((point, index) => <article key={point.date}><span>0{index + 1}</span><strong>{point.date}</strong><h3>{point.label}</h3><p>{point.text}</p></article>)}
          </div>

          <div className="fact-grid">
            <article><span>04</span><h3>张</h3><p>近期一寸白底彩照<br />深色衣服、无边框</p></article>
            <article><span>1.9 × 0.9</span><h3>米</h3><p>2025 答疑中的床铺<br />实际可用尺寸</p></article>
            <article><span>00</span><h3>场</h3><p>2025 年英语分级考试<br />当年明确不组织</p></article>
            <article><span>01</span><h3>次</h3><p>现行通知提示的<br />在校转专业机会</p></article>
          </div>
        </div>
      </section>

      <section className="campus-section" id="campus">
        <div className="page-shell">
          <div className="section-intro campus-intro">
            <div><p className="kicker">LIVING CAMPUS</p><h2>白墙、红瓦、拱券，<br />和海风一起成为日常。</h2></div>
            <p>视觉取自学校官方校园风光，不用泛化的“大学素材”。页面语言参考嘉庚建筑中中西合璧、面向海洋的气质，但不冒用学校官方标识。</p>
          </div>
          <div className="photo-grid">
            {gallery.map((photo, index) => <figure key={photo.src} className={`photo-${index + 1}`}><img src={photo.src} alt={photo.title} loading="lazy" /><figcaption><span>0{index + 1}</span><div><strong>{photo.title}</strong><small>{photo.credit} · 图片来源：学院官网</small></div></figcaption></figure>)}
          </div>
          <a className="gallery-source" href="https://www.xujc.com/school/xyfg.html" target="_blank" rel="noreferrer">浏览学校官方校园风光 <span>↗</span></a>
        </div>
      </section>

      <section className="faq-section">
        <div className="page-shell faq-grid">
          <div className="faq-sticky"><p className="kicker">QUICK ANSWERS</p><h2>新生最常卡住的<br />八个问题。</h2><p>展开后第一段直接给方案；年份、变化项与风险提醒放在后面。</p></div>
          <div className="faq-list">
            {answers.map((item, index) => <details key={item.id}><summary><span>0{index + 1}</span><strong>{item.question}</strong><i>＋</i></summary><div><p>{item.lead}</p><button onClick={() => choose(item)}>查看完整参考方案 →</button></div></details>)}
          </div>
        </div>
      </section>

      <section className="sources-section" id="sources">
        <div className="page-shell">
          <div className="section-intro source-intro"><div><p className="kicker">SOURCE OF TRUTH</p><h2>答案不是终点，<br />原始来源才是。</h2></div><p>每条关键信息尽量回到学院官网、招生信息网或教务部核验。本站是学生向导，不代表学校官方。</p></div>
          <div className="source-links">{officialLinks.map((link, index) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer"><span>0{index + 1}</span><div><strong>{link.title}</strong><small>{link.note}</small></div><i>↗</i></a>)}</div>
        </div>
      </section>

      <footer>
        <div className="page-shell footer-grid">
          <div className="brand footer-brand"><span className="brand-arch" aria-hidden="true"><i /></span><span><strong>嘉庚小百科</strong><small>写给即将抵达这里的你</small></span></div>
          <p>第一期以新生手册为主。往年数据均标注年份，涉及个人办理时请以录取通知书和当年正式通知为准。</p>
          <div><a href="https://www.xujc.com/" target="_blank" rel="noreferrer">学院官网 ↗</a><button onClick={() => jumpTo("top")}>回到顶部 ↑</button></div>
        </div>
        <div className="page-shell copyright"><span>© 2026 嘉庚小百科 · 学生信息整理项目</span><span>止于至善 · CONTINUE TO VERIFY</span></div>
      </footer>
    </main>
  );
}
