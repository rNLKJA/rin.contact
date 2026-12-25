/**
 * Projects data: the single source of truth for /projects (ProjectsSection) and
 * the project evidence on /skills. Moved out of components/sections/ProjectsSection.jsx
 * so plain Node scripts (scripts/check-career-data.mjs) can import it without JSX.
 *
 * `coursework` names the revived lab in lib/coursework-data.js that a card grew
 * out of. /projects then adds the lab's live demo, its guided tour (when it has
 * one) and a case-study link to the lab's card on /projects/coursework. It must
 * agree with PROJECT_MERGE in lib/skills-taxonomy.js (npm run check:career).
 * Such a card links GitHub only to the lab's own repository, and only when the
 * lab may link it (its repoUrl), so the card and its case study never disagree.
 *
 * `demo` is the card's Live demo. Every card has one, from the card itself or
 * from its coursework lab, apart from two: Forage, whose page is an impact
 * write-up instead, and Ethical Standing, whose page has no demo yet. The
 * homepage counts the rest. An on-site demo is a path to the section that holds
 * it (/projects/<slug>#demo) and opens in the same tab. Other demos open in a
 * new one.
 * `tour` is a deployed demo's guided tour (its /tour page), set only while that
 * page is live. A coursework card gets its tour from the lab instead.
 * `caseStudyKind: "impact"` labels the case-study button Impact, for a page
 * that says what the work involved rather than how a system was built.
 *
 * `link` points at a GitHub repository only while that repository is public,
 * so a visitor never lands on a 404. A card whose repository is private keeps
 * its demo and drops the link, and does not call itself open source. Checked
 * with `gh repo view <owner/name> --json visibility` on 24 Oct 2026: the
 * nsw-apartment-law and Vercel-Calendar-Visualisation repositories are private.
 *
 * Link labels for screen readers come from the locale templates
 * (projects.*Label), which start with the visible button text.
 *
 * `zh` holds a card's Chinese title and subtitle where the site has them. The
 * cards on /projects stay in English, but the page index (⌘K palette and
 * /info/site-map, scripts/page-index.mjs) lists them in the visitor's
 * language.
 */

export const PROJECTS = [
  {
    // The nsw-apartment-law repository is private, so the card links its live
    // demo and guided tour but no repository.
    id: "nsw-strata-law",
    title: "NSW Strata Law Guide",
    subtitle: "Interactive Calculators for Strata Scheme Management",
    zh: { title: "新州分契法指南", subtitle: "分契物业管理互动计算器" },
    org: "Personal",
    period: "Apr 2025 – Oct 2026",
    tag: "Legal Tech",
    domain: ["Government", "Personal"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Next.js", "TypeScript", "React", "Tailwind", "Vitest", "Playwright", "Vercel"],
    summary:
      "I rebuilt this in 2026 to turn a static information page into calculators that each cite the provision they apply. The calculators cover meeting quorums (Schedule 1 clause 17 and Schedule 2 clause 12), levy shares by unit entitlement (section 83(2)), and the thresholds for ordinary, special and unanimous resolutions (section 5 and Schedule 1 clause 14), checked against the Strata Schemes Management Act 2015 on 11 October 2026. This is an informational tool only, not legal advice.",
    impact:
      "3 calculators · Meeting quorum, levy distribution, resolution requirements · Informational, not legal advice",
    demo: "https://nsw-apartment-law.vercel.app",
    tour: "https://nsw-apartment-law.vercel.app/tour",
  },
  {
    id: "brewscope",
    title: "brewscope",
    subtitle: "Read-Only macOS Homebrew Inspector",
    zh: { title: "brewscope", subtitle: "macOS Homebrew 只读检查工具" },
    org: "Personal · Open Source",
    period: "Oct 2026",
    tag: "DevTools",
    domain: ["Open Source", "CLI"],
    status: "Live",
    buildStatus: {
      stage: "live",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Python", "Next.js", "TypeScript", "Tailwind", "Vercel"],
    summary:
      "A read-only terminal tool for looking at a Homebrew setup on macOS. It does two things: doctor reports what the tool can read on your machine, and describe lists its commands and exit codes for AI agents. Reports on overlapping packages, on how often each one is used and on moving to a new Mac were planned but never added. The tool is meant for AI coding agents first, with JSON on stdout, stable schemas, meaningful exit codes and no prompts, while people at a terminal still get a readable table. The web demo runs in the browser on synthetic output.",
    impact:
      "Read-only inspection · No side effects · JSON output for AI agents · Web demo with synthetic data",
    link: "https://github.com/rNLKJA/brewscope",
    demo: "https://brewscope.vercel.app",
    tour: "https://brewscope.vercel.app/tour",
  },
  {
    // The Vercel-Calendar-Visualisation repository is private, so the card
    // links its live demo and guided tour but no repository.
    id: "timezone-calendar",
    title: "Timezone Calendar Visualisation",
    subtitle: "Weekly Calendar with Timezone Switching",
    zh: { title: "时区日历可视化", subtitle: "支持时区切换的周历" },
    org: "Personal",
    period: "Oct 2024 – Oct 2026",
    tag: "Data Visualisation",
    domain: "Personal",
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Next.js", "TypeScript", "React", "Tailwind", "Vitest", "Playwright", "Vercel"],
    summary:
      "I revived a 2024 timezone calendar prototype. The original embedded a live calendar, so this version uses synthetic events instead, which makes it safe to share. Events are generated in the browser from a fixed seed (2026), so the demo is reproducible and shows no real schedule. The grid runs Monday to Sunday by the hour, colour-coded into work, meetings, focus time and personal events.",
    impact:
      "9 timezone options · Seeded synthetic events (seed: 2026) · Week view grid · Demo uses labelled synthetic events",
    demo: "https://vercel-calendar-visualisation.vercel.app",
    tour: "https://vercel-calendar-visualisation.vercel.app/tour",
  },
  {
    id: "data-engineer-bootcamp",
    title: "Data Engineer BootCamp",
    subtitle: "Notes and Exercises from DataTalksClub Zoomcamp 2024",
    zh: { title: "数据工程训练营", subtitle: "DataTalksClub 2024 课程笔记与练习" },
    org: "Personal · Open Source",
    period: "Jan 2024 – Oct 2026",
    tag: "Data Engineering",
    domain: ["Open Source", "Education"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Python", "Docker", "PostgreSQL", "Prefect", "dbt", "DuckDB", "Terraform", "Vercel"],
    summary:
      "Personal study notes and code following the DataTalksClub Data Engineering Zoomcamp 2024, a free hands-on course that builds an end-to-end data pipeline on NYC taxi data. All seven weeks are done: I completed Week 1 (Docker, Postgres, ingestion) in 2024, and weeks 2 to 7 in October 2026 with Claude as a pair programmer, covering workflow orchestration, the data warehouse, analytics engineering with dbt, batch processing (pandas, with the PySpark equivalents), stream processing with Redpanda and the course project, using free local stand-ins for the Google Cloud services. The weekly exercises answer the official 2024 homework with numbers computed by code in the repo, with tests in CI. The course project is a batch pipeline over South Australia's public road crash data from 2012 to 2025 (Prefect, a Parquet lake, dbt on DuckDB, and Terraform for the local folders and a Docker run in CI) feeding a dashboard of three charts and supporting tables, run locally and in CI rather than in a cloud.",
    impact:
      "All 7 weeks complete · Official homework answered from code · Course project: SA road crash pipeline and dashboard · Tests in CI",
    link: "https://github.com/rNLKJA/Data-Engineer-BootCamp-2024-Study",
    demo: "https://data-engineer-bootcamp-pink.vercel.app",
    tour: "https://data-engineer-bootcamp-pink.vercel.app/tour",
  },
  {
    id: "life-system-template",
    title: "Life System Template",
    subtitle: "Obsidian Vault Template for a Personal Operating System",
    zh: { title: "生活系统模板", subtitle: "个人操作系统的 Obsidian 知识库模板" },
    org: "Personal · Open Source",
    period: "Oct 2026",
    tag: "Productivity",
    domain: ["Open Source", "Personal"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Next.js", "TypeScript", "React", "Tailwind", "Vitest", "Vercel"],
    summary:
      "This is the generic version of a structure I use every day, with every personal detail taken out. One behaviour contract (AGENTS.md), Areas as the backbone (ongoing responsibilities), Projects (time-bound, each tagged with its area), HQ (goals, reviews, intake), and memory files that stay small (MEMORY.md with a 300-line ceiling, append-only LOG.md). The web demo showcases the template with an interactive vault navigator, landing page, and guided tour.",
    impact:
      "One agent contract · Areas/Projects/Archive structure · Small memory files · Privacy by convention",
    link: "https://github.com/rNLKJA/life-system-template",
    demo: "https://life-system-template.vercel.app",
    tour: "https://life-system-template.vercel.app/tour",
  },
  {
    id: "wechat-style-distiller",
    title: "WeChat Style Distiller",
    subtitle: "Turn Chat History into an LLM Persona Prompt",
    zh: { title: "微信风格提炼器", subtitle: "把聊天记录变成 LLM 人设提示词" },
    org: "Personal · Open Source",
    period: "Jun 2026",
    tag: "GenAI / NLP",
    domain: ["AI / ML", "Open Source"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Python", "NLP", "Next.js", "TypeScript", "Tailwind", "LLM", "Vercel", "Vitest"],
    summary:
      "A local-first tool that analyses WeChat chat exports and distils your texting voice into a persona prompt for Claude or other LLMs. The Python pipeline extracts 12+ linguistic features — message length, emoji frequency, code-switching between English and Chinese, catchphrases, punctuation habits — and maps them into LLM instructions. The web demo runs the methodology on six synthetic personas, with feature validation, bootstrap confidence intervals and a privacy threat model.",
    impact:
      "12+ linguistic features extracted · 6 synthetic personas · Statistical validation with CIs · Privacy-first design",
    link: "https://github.com/rNLKJA/wechat-style-distiller",
    demo: "https://wechat-style-distiller-demo.vercel.app",
    tour: "https://wechat-style-distiller-demo.vercel.app/tour",
  },
  {
    id: "sa-au-open-data",
    title: "SA & AU Open Data Atlas",
    subtitle: "Curated South Australian & Australian Government Datasets",
    zh: { title: "南澳与澳大利亚开放数据图谱", subtitle: "精选南澳与澳大利亚政府数据集" },
    org: "Personal · Open Source",
    period: "Jul 2026",
    tag: "Open Data",
    domain: ["Open Source", "Government"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Next.js", "TypeScript", "Tailwind", "Python", "Pandas", "FAIR Data", "Vercel"],
    summary:
      "More than ninety South Australian and Australian government datasets curated for research and civic tools, each documented with source, licence and retrieval date, and almost all with field definitions. The collection spans ten domains — health, justice, education, infrastructure, environment, social services, planning, economy, demographics and governance — with provenance tracking for every joined or transformed dataset.",
    impact: "90+ curated datasets · 10 domains · Complete provenance · FAIR principles",
    link: "https://github.com/rNLKJA/public-services-open-source-data",
    demo: "https://sa-au-open-data.vercel.app",
    tour: "https://sa-au-open-data.vercel.app/tour",
  },
  {
    id: "gmail-labeler",
    title: "Gmail Labeler",
    subtitle: "AI-Powered Email Triage Skill",
    zh: { title: "Gmail 自动分类工具", subtitle: "AI 驱动的邮件归类技能" },
    org: "Personal · Open Source",
    period: "May 2026 – Jun 2026",
    tag: "Productivity",
    domain: ["AI / ML", "Open Source"],
    status: "Live",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Python", "REST APIs", "Next.js", "TypeScript", "Tailwind", "Vercel", "Vitest"],
    summary:
      "A Claude Code skill that triages Gmail by auto-labelling senders into provider categories — Banking, Shopping, Subscriptions, Government and more. The Python skill classifies by sender domain and content, generates importable Gmail filter XML, and works in dry-run mode so nothing moves until you review it. The web demo showcases the provider taxonomy, classification rules and dry-run simulation on synthetic inbox data.",
    impact: "100+ provider rules · 10+ categories · Dry-run mode · Gmail filter export",
    link: "https://github.com/rNLKJA/gmail-labeler",
    demo: "https://gmail-labeler-demo.vercel.app",
    tour: "https://gmail-labeler-demo.vercel.app/tour",
  },
  {
    id: "signal",
    title: "Signal",
    subtitle: "Governance Layer for AI-Assisted Government Data",
    zh: { subtitle: "面向 AI 辅助政府数据的治理层" },
    org: "Personal · Open Source",
    period: "Jun 2026 – Present",
    tag: "AI Governance",
    domain: ["AI / ML", "Open Source"],
    status: "Live · v1.22",
    stack: [
      "Python",
      "FastAPI",
      "LLM",
      "Modal",
      "Pydantic v2",
      "NumPy",
      "SciPy",
      "Docker",
      "GitHub Actions",
      "EU AI Act",
      "DTA v2.0",
    ],
    summary:
      "A governed data product that puts AI governance on the request path — tamper-evident hash-chained audit logs, auto-generated DTA and EU AI Act compliance artefacts, and faithfulness-checked LLM narratives. The live reference implementation analyses South Australian and NYC crime statistics with Mann-Kendall trend tests, Sen-slope forecasting, and z-score anomaly review.",
    impact:
      "Live deployment · 310 tests · Tamper-evident audit + DTA v2.0 governance set · Open-core product",
    link: "https://github.com/rNLKJA/signal",
    demo: "https://rnlkja--signal-api-api.modal.run",
    caseStudy: "/projects/signal",
    featured: true,
    current: true,
  },
  {
    id: "classbro",
    title: "ClassBro",
    subtitle: "Tutoring and Mentoring Across Computer Science",
    zh: { subtitle: "计算机科学跨领域家教与导师工作" },
    org: "ClassBro · Tutoring",
    period: "Sep 2024 – Oct 2026",
    tag: "Mentoring",
    domain: "Education",
    status: "Completed",
    stack: [],
    summary:
      "Tutored and mentored university students across computer science subjects through ClassBro, from programming fundamentals to advanced topics in machine learning, AI, databases, systems and cloud computing. Worked one-on-one with learners to bridge concepts and code.",
    impact: "10 subject areas · Subjects spanning programming, data science, AI, systems and more",
    demo: "/projects/classbro#demo",
    caseStudy: "/projects/classbro",
  },
  {
    id: "ranking-radar",
    title: "Ranking Radar",
    subtitle: "University Rankings Visualisation & Open Dataset",
    org: "Personal · Open Source",
    period: "Jun 2026",
    tag: "Data Visualisation",
    domain: ["Open Source", "Research"],
    status: "Live",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind",
      "shadcn/ui",
      "D3.js",
      "Node.js",
      "Data Pipeline",
      "FAIR Data",
      "Vercel",
    ],
    summary:
      "Brings four ranking systems (QS, Times Higher Education, and two U.S. News rankings) together for 3,790 universities across 40 years. A no-hard-coding pipeline pulls every ranking from official endpoints or cited open archives, and recovers QS history from archived edition IDs. The result is an open CC-BY-4.0 dataset that follows the FAIR principles.",
    impact: "3,790 universities · 4 ranking systems · Open FAIR dataset, CC-BY-4.0",
    link: "https://github.com/rNLKJA/qs-usnews-ranking-viz",
    demo: "https://qs-usnews-ranking-viz.vercel.app",
  },
  {
    // Facts from the public repository rNLKJA/Outlook-Mail-Counting
    // (outlook_daily_summary.py and README.md), first commit 11 Jun 2026, last
    // 26 Jun 2026. The demo page runs the script's counting rules in the
    // browser on a synthetic inbox (lib/demos/outlook-daily-summary-data.js).
    id: "outlook-daily-summary",
    title: "Outlook Daily Email Summary",
    subtitle: "A Daily Excel Report of Your Outlook Email",
    zh: { title: "Outlook 每日邮件汇总", subtitle: "把 Outlook 邮件往来整理成每日 Excel 报告" },
    org: "Personal · Open Source",
    period: "Jun 2026",
    tag: "Automation",
    domain: ["Open Source", "Personal"],
    status: "Open source · MIT licence",
    stack: ["Python", "pywin32", "openpyxl", "Excel"],
    summary:
      "A single-file Python script for Windows that reads the day's Inbox and Sent Items from Microsoft Outlook and writes a formatted Excel report. Each day gets one row in a running Daily Log, with sent, received and replied counts, word counts, response time, attachments and size. It also gets a detail sheet of top senders, recipients and domains, hourly traffic and common subject words. Every email is tracked by its Outlook EntryID, so the script can run several times a day without counting anything twice. The demo on this site runs the same counting rules in your browser on a made-up inbox.",
    impact:
      "Reruns never count an email twice · 17-column Daily Log and a detail sheet per day · Runs by hand or from Windows Task Scheduler",
    link: "https://github.com/rNLKJA/Outlook-Mail-Counting",
    demo: "/projects/outlook-daily-summary#demo",
  },
  {
    // Private repo and private production system holding real customer data:
    // no repository link on purpose. The case study describes how it works, and
    // the demo is a concept sandbox on made-up members, not the real app.
    id: "order-system",
    title: "Meal-Prep Studio Order System",
    subtitle: "Members, Prepaid Cards, Orders & Finance App",
    zh: { title: "订餐会员管理系统", subtitle: "会员、餐卡、订餐和财务管理应用" },
    org: "Family Business · Private",
    period: "Apr 2026 – Oct 2026",
    tag: "Full Stack",
    domain: "Personal",
    status: "In production · Private",
    stack: [
      "TypeScript",
      "Expo",
      "React Native",
      "Hono",
      "Turso (libSQL)",
      "Drizzle ORM",
      "Zod",
      "argon2id + JWT",
      "Vitest",
      "Turborepo",
      "Vercel",
      "GitHub Actions",
    ],
    summary:
      "Built as sole developer for my mum's meal-prep studio: one system for members, prepaid meal cards, daily orders, kitchen and delivery, and finance. A single Expo codebase builds for iOS, Android and the web, on a Hono API on Vercel with Turso (libSQL) and Drizzle. It was built to replace group-chat sign-ups that were tallied by hand and re-keyed into an Excel workbook.",
    impact:
      "Sole developer · In production since April 2026 · One codebase for iOS, Android and web",
    caseStudy: "/projects/order-system",
    demo: "/projects/order-system-sandbox#demo",
  },
  {
    // Ongoing research within the ASO7 role ('sapol' in lib/career-data.js), not
    // a role of its own. The card describes the kind of work only.
    id: "ethical-standing",
    title: "Ethical Standing in Police Environment",
    subtitle: "Research on Ethical and Professional Standards",
    zh: { title: "警察环境中的伦理地位", subtitle: "职业道德与专业标准研究" },
    org: "SAPOL",
    period: "Mar 2026 – Present",
    tag: "Research",
    domain: "Government",
    status: "Ongoing",
    stack: ["Literature review"],
    summary:
      "Ongoing research into ethical and professional standards, carried out within the ASO7 Senior Data Analyst role in the Intelligence & Probity Unit of SAPOL's Ethical and Professional Standards Branch. It uses literature review, SWOT analysis and risk analysis to develop strategic recommendations for improving police compliance.",
    impact:
      "Ongoing research · Literature review, SWOT and risk analysis · Working towards strategic recommendations on police compliance",
    caseStudy: "/projects/ethical-standing",
    current: true,
  },
  {
    id: "sapol-epsb",
    title: "SAPOL EPSB Analytics",
    subtitle: "Professional Standards Reporting & Tooling",
    org: "South Australia Police, Ethical and Professional Standards Branch",
    period: "Mar 2026 – Present",
    tag: "Analytics",
    domain: "Government",
    status: "In production",
    stack: ["Python", "Power BI", "SQL Server", "FastAPI", "Vue", "Statistical modelling"],
    summary:
      "As ASO7 Senior Data Analyst in the Intelligence & Probity Unit of SAPOL's Ethical and Professional Standards Branch, produces the quarterly Use of Force report and the annual Vehicle Pursuit report, leads an end-to-end review of the complaint administration workflow, and analyses a financial year of expiation notices. Also builds a Python client and web console for the complaint-management system APIs, covering more than 1,100 endpoints.",
    impact:
      "Quarterly and annual executive reporting · Admin workflow review · 1,100+ complaints API endpoints in one client",
    // A generic concept demo on synthetic data. No SAPOL data or system.
    caseStudy: "/projects/professional-standards-reporting",
    demo: "/projects/professional-standards-reporting#demo",
    current: true,
  },
  {
    // A 2025 explainer and notebook, revived in 2026. The stack is the 2025 one,
    // so /skills dates it to the original work. The public repo holds both.
    id: "em-algorithm",
    title: "EM Algorithm, Explained",
    subtitle: "An Interactive Expectation-Maximisation Lab",
    zh: { title: "EM 算法图解", subtitle: "可交互的期望最大化算法实验室" },
    org: "Personal · Open Source",
    period: "Sep 2025",
    tag: "Statistics",
    domain: ["AI / ML", "Open Source"],
    status: "Revived in 2026",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: [
      "Python",
      "NumPy",
      "SciPy",
      "Matplotlib",
      "Jupyter Notebook",
      "Gaussian mixture models",
    ],
    summary:
      "A maths-complete explainer of the expectation-maximisation algorithm that I wrote in September 2025, framed around sparse movie ratings, with a notebook that fits a two-component Gaussian mixture from scratch. In 2026 I rebuilt it as a web lab where you can step through the worked example by hand, run EM on the notebook's 200 ratings, and trigger label switching, stopping too early, local maxima and variance collapse. The TypeScript port reproduces the notebook's printed results, and the slips in my own hand-worked numbers are corrected beside the originals.",
    impact:
      "Notebook results reproduced to within 10⁻⁶ · Four pitfalls you can trigger · Corrections shown beside the originals",
    link: "https://github.com/rNLKJA/EM-Algorithm",
    demo: "https://em-algorithm-lab.vercel.app",
    tour: "https://em-algorithm-lab.vercel.app/tour",
  },
  {
    // Built on public releases from the gambling regulator (CBS). Not affiliated
    // with CBS or Rin's employer, neutral on gambling, and wherever it is
    // described it carries the Gambling Help Line.
    id: "sa-gaming-machines",
    title: "SA Gaming Machine Statistics",
    subtitle: "Public Gaming-Machine Figures, FY 2009/10 to FY 2024/25",
    zh: { title: "南澳博彩机统计", subtitle: "2009/10 至 2024/25 财年的公开博彩机数据" },
    org: "Personal · Open Source",
    period: "Sep 2025",
    tag: "Data Visualisation",
    domain: "Open Source",
    status: "Revived in 2026",
    buildStatus: {
      stage: "complete",
      updated: "2026-10",
      checklist: {
        revived: true,
        upgraded: true,
        tour: true,
        merged: true,
      },
    },
    stack: ["Power BI", "Excel", "Public data"],
    summary:
      "South Australia publishes its gaming-machine statistics as separate PDF releases. In September 2025 I transcribed about 110 of them, from FY 2009/10 to FY 2024/25, into one workbook with a Power BI report. In 2026 I rebuilt it as a website on statewide revenue and tax, council areas, licences and manufacturers, with every figure checked against its PDF and the gaps in the series shown. It is a personal project on public releases from Consumer and Business Services, not affiliated with CBS, the Government of South Australia or my employer, and it takes no position for or against gambling. If gambling is affecting you or someone close to you, call the Gambling Help Line on 1800 858 858.",
    impact:
      "4,406 of 4,409 figures matched to their PDF · Yearly totals corrected · Gambling Help Line 1800 858 858",
    link: "https://github.com/rNLKJA/South-Australia-Gaming-Machine-Statistics",
    demo: "https://sa-gaming-machine-stats.vercel.app",
    tour: "https://sa-gaming-machine-stats.vercel.app/tour",
  },
  {
    id: "mapiva",
    title: "Mapiva",
    subtitle: "Map-First Social Discovery App",
    org: "Mapiva (Co-founded)",
    period: "Aug 2025 – Oct 2026",
    tag: "Mobile Dev",
    domain: "Startup",
    status: "Paused · Alpha built",
    stack: ["React Native", "Expo", "Django", "Rust", "PostgreSQL", "GitHub Actions"],
    summary:
      "Co-founded a Melbourne startup to build a map-first app for discovering people and events nearby. As Dev Lead, owned the technical architecture (an Expo React Native client on a Django, Rust and PostgreSQL backend, shipped through GitHub Actions) and led code review for a part-time engineering team. Development paused in October 2026, with a working alpha test build.",
    impact: "Co-founder · Dev Lead · Working alpha test build, October 2026",
    // A concept demo on made-up people and events, not the app. Development
    // paused in October 2026, so the card is no longer current (no red).
    caseStudy: "/projects/map-first-discovery",
    demo: "/projects/map-first-discovery#demo",
  },
  {
    // A personal project (the repo README says so), not CBS work. The stack is
    // the 2025 CLI's, whose data source was not recorded: ABS remoteness and
    // SEIFA arrived with the 2026 revival, so they stay out of the stack.
    id: "sa-address",
    title: "SA Address Generator",
    subtitle: "Mock South Australian Addresses for Software Testing",
    zh: { title: "南澳模拟地址生成器", subtitle: "用于软件测试的南澳模拟地址" },
    org: "Open Source",
    period: "Aug 2025",
    tag: "Data Engineering",
    domain: "Open Source",
    status: "Revived in 2026",
    stack: ["Python", "Pandas", "Mapbox API"],
    summary:
      "A command-line tool I wrote in August 2025 that makes mock South Australian addresses for software testing, each with a suburb, postcode, council and remoteness level, and looks up real addresses through the Mapbox API. Porting it to the web in 2026 showed that its remoteness and socio-economic weights were never applied and its socio-economic column was empty. The revival keeps that uniform mode as built, adds the promised weighting from ABS remoteness and SEIFA data, and checks each sample against its target mix. Every output is labelled as synthetic test data.",
    impact:
      "20 of 20 recorded Python runs replayed exactly · Sample mix checked against its target · Labelled synthetic test data",
    link: "https://github.com/rNLKJA/SA-Mock-Address-Generator",
    demo: "https://sa-mock-address-generator.vercel.app",
    tour: "https://sa-mock-address-generator.vercel.app/tour",
  },
  {
    id: "us-political",
    title: "US Political Data",
    subtitle: "Presidential Debate & Campaign Document Scraper",
    zh: { title: "美国政治文本数据", subtitle: "总统辩论与竞选文件采集" },
    org: "Personal Research",
    period: "Aug 2025",
    tag: "Data Engineering",
    domain: ["Research", "Open Source"],
    status: "Revived in 2026",
    stack: [
      "Python",
      "Web scraping",
      "Multi-threading",
      "CSV pipeline",
      "BeautifulSoup",
      "Requests",
      "Pandas",
      "Rate limiting",
    ],
    summary:
      "Two notebooks I wrote in August 2025 that collect public pages from The American Presidency Project at UC Santa Barbara, with a thread pool, retries and resumable runs: 7,556 campaign documents from 2016 to 2024 and 179 debate transcripts from 1960 to 2024. In 2026 I revived the collection as Campaign Text Lab, a descriptive reading room that reads the original CSV files without scraping again, with distinctive-word comparisons, debate talk shares and term timelines. Every speaker goes through the same code, and nothing is scored or predicted.",
    impact:
      "7,556 campaign documents · 179 debate transcripts, 1960 to 2024 · Descriptive only, nothing predicted",
    link: "https://github.com/rNLKJA/Political-Data-Collection-System",
    demo: "https://campaign-text-lab.vercel.app",
    tour: "https://campaign-text-lab.vercel.app/tour",
  },
  {
    id: "cbs",
    title: "CBS Intelligence",
    subtitle: "Data Analysis for a Compliance Team",
    org: "Attorney-General's Department SA",
    period: "Jan 2025 – Mar 2026",
    tag: "Analytics",
    domain: "Government",
    status: "Completed",
    // current: true,
    stack: [
      "Power BI",
      "Python",
      "GIS/ArcGIS",
      "Time series",
      "Regression",
      "SQL",
      "DAX",
      "Statistical Analysis",
      "DataSA",
      "ABS API",
    ],
    summary:
      "Added data analysis to the CBS Prevention Team's intelligence and compliance work. Designed the inspection schedule for 1,500+ licensed sites, brought ABS, SA Health, ACCC and Data SA figures together, and built Power BI dashboards and ArcGIS maps to support investigations and enforcement.",
    impact: "24+ urgent ministerial and Cabinet requests answered · Methods written up as SOPs",
    // A concept demo on synthetic areas. No CBS data.
    caseStudy: "/projects/regulatory-analytics-map",
    demo: "/projects/regulatory-analytics-map#demo",
  },
  {
    // From GenAI-Lec-Gen, a private repo: the 2024 prototype's database holds
    // private tutoring notes, so no repository link. The demo uses an openly
    // licensed OpenStax textbook. The stack is the 2024 prototype's.
    id: "lecture-revision-lab",
    title: "Lecture Revision Lab",
    subtitle: "Revision Material That Cites Its Sources",
    zh: { title: "讲义复习实验室", subtitle: "每一条都注明出处的复习材料" },
    org: "Personal",
    period: "Oct 2024",
    tag: "GenAI / RAG",
    domain: ["AI / ML", "Personal"],
    status: "Revived in 2026",
    stack: ["Python", "RAG", "DSPy", "OpenAI API", "Sentence Transformers", "SQLite"],
    summary:
      "A retrieval-augmented generation prototype I built in October 2024 to turn course notes into revision material, with DSPy, sentence-transformer embeddings and SQLite. In 2026 I rebuilt it to run in the browser. It finds the passages that answer a question and drafts revision agendas, worked examples and practice questions that cite those passages, and nothing is exported until a person has reviewed each item. Generation runs on the visitor's own API key, and the demo uses an openly licensed OpenStax statistics textbook instead of my private notes.",
    impact:
      "Retrieval matches the 2024 Python on 10 of 10 sample queries · Every item cites its passages · Reviewed before export",
    demo: "https://lecture-revision-lab.vercel.app",
    tour: "https://lecture-revision-lab.vercel.app/tour",
  },
  {
    id: "moodist",
    title: "Moodist",
    subtitle: "Mental Health Mobile Application",
    zh: { subtitle: "心理健康手机应用" },
    org: "University of Melbourne — Psychiatry",
    period: "Aug 2024 – Feb 2026",
    tag: "Mobile Dev",
    domain: "Research",
    status: "Handed to a software team",
    stack: ["Expo", "React Native", "Flask", "Python", "AWS RDS", "LightSail", "CI/CD"],
    summary:
      "A clinician-facing and patient-facing mental health app for the University of Melbourne's Department of Psychiatry, built as sole developer. Rebuilt it from Uniapp to Expo React Native with a clinician dashboard on a Flask backend, kept hosting under $500 a month by running each service in its own Docker container on AWS LightSail, and kept its data handling privacy-first. Handed it to a professional software team in February 2026.",
    impact: "Sole developer · Hosting under $500/month · Cross-platform iOS + Android",
    caseStudy: "/projects/moodist",
    demo: "/projects/moodist#daybook",
  },
  {
    id: "wehi-flow",
    title: "Genomics Metadata Multiplexing",
    subtitle: "Sample-sheet tooling for plate-based single-cell sequencing",
    zh: { subtitle: "为孔板式单细胞测序整理样本表的工具" },
    org: "WEHI",
    period: "Feb 2024 – Jul 2024",
    tag: "Research Software",
    domain: ["Biotech", "Research"],
    status: "Completed",
    stack: [
      "R",
      "Shiny",
      "Python",
      "reticulate",
      "pandas",
      "fcsparser",
      "Bash",
      "Git",
      "Milton HPC (built to run on)",
    ],
    summary:
      "Worked on Genomics Metadata Multiplexing (GMM), an R Shiny tool that builds CEL-Seq2 sample sheets for plate-based single-cell sequencing. It merges flow-cytometry sort metadata from FACS index-sort files with the plate layout and primer indexes, so nobody has to stitch them together by hand. Wrote the Shiny side of the app, added test inputs with expected outputs, and contributed a column clean-up step to WEHIGenomicsRnD/celseq-sample-sheet-generator.",
    impact:
      "One sample sheet instead of a hand merge · Contribution merged into celseq-sample-sheet-generator",
    caseStudy: "/projects/wehi-genomics",
    demo: "/projects/wehi-genomics#gmm-demo",
  },
  {
    // Built in June 2024 while Rin was AI Product and LLM Prompt Specialist at
    // Psyckitchen (lib/career-data.js, psyckitchen-product). Both repositories
    // are private, so the card links no code. The demo is the scripted memory
    // demo on the write-up page, which calls no AI service.
    id: "psyckitchen-echo",
    title: "Psyckitchen Echo",
    subtitle: "Memory-Aware Companion Chatbot Prototype",
    zh: { subtitle: "会记事的陪伴型聊天机器人原型" },
    org: "Psyckitchen",
    period: "Jun 2024",
    tag: "Full Stack",
    domain: "AI / ML",
    status: "Prototype · Ended",
    stack: ["Python", "Flask", "MongoDB", "LLM", "Azure", "Next.js", "React", "Tailwind CSS"],
    summary:
      "A June 2024 prototype of Echo, a companion chatbot for Psyckitchen built to remember a person's profile and past conversations. A Flask backend on Azure App Service kept both in MongoDB and sent them to GPT-4o with every new message. A Next.js test page sat alongside it, with a chat box and a mock wearable display. The prototype has since ended.",
    impact:
      "Prototype, since ended · 8 to 14 June 2024 · Flask and MongoDB backend with a Next.js test page",
    caseStudy: "/projects/psyckitchen-echo",
    demo: "/projects/psyckitchen-echo#demo",
  },
  {
    id: "factcheck",
    coursework: "climate-claim-checker",
    title: "Climate Fact-Checker",
    subtitle: "Automated Fact-Checking for Climate Claims",
    org: "University of Melbourne",
    period: "Apr 2024 – May 2024",
    tag: "NLP / ML",
    domain: "Climate Research",
    status: "Completed",
    // The 2024 stack, as the lab records it: pretrained models and embeddings
    // were not allowed, so the Transformer was trained from scratch.
    stack: ["Python", "PyTorch", "NLTK", "Scikit-learn", "pandas", "TF-IDF", "Google Colab"],
    summary:
      "A two-stage fact-checker for climate-science claims, built for COMP90042 with Wei Zhao and Xuan Wang. TF-IDF retrieval pulls evidence from about 1.2 million Wikipedia passages, then a Transformer trained from scratch labels each claim as supported, refuted, disputed or not enough information. I worked on the system design, the preprocessing and the TF-IDF retrieval, and Wei built the classifiers. I revived it in 2026, with the original pipeline re-run as it was and the weak results shown.",
    impact:
      "TF-IDF retrieval over 1.19 million passages · Reported evidence score reproduced in 2026 · Weak spots stated plainly",
    link: "https://github.com/rNLKJA/Automated-Fact-Checking-System-for-Climate-Change-Claims",
  },
  {
    id: "hex",
    title: "HEX",
    subtitle: "Intern, Digital Content Library",
    org: "HEX",
    period: "Nov 2023 – Jun 2024",
    tag: "EdTech",
    domain: "Startup",
    stack: [
      "Content Design",
      "EdTech",
      "Market Research",
      "LLMs",
      "Instructional Design",
      "Curriculum Development",
      "Notion",
      "Interactive Content",
    ],
    summary:
      "Built and refined interactive digital educational content aimed at bridging the gap between education and professional success. Conducted market research on leveraging advanced technologies to improve course engagement and learner outcomes for students across Australia and beyond.",
    impact: "Content supported 80+ students · Research on how to improve course engagement",
    // A concept demo on a made-up module and synthetic learners.
    caseStudy: "/projects/hex-micro-course",
    demo: "/projects/hex-micro-course#demo",
    link: "https://www.startwithhex.com/",
    linkText: "Visit HEX homepage",
  },
  {
    id: "selfdriving-db",
    coursework: "self-driving-db-lab",
    title: "Self-Driving Databases",
    subtitle: "Workload-Driven Optimisation & Index Selection",
    org: "University of Melbourne",
    period: "Jun 2023 – Jul 2023",
    tag: "Research",
    domain: "AI / ML",
    status: "Completed",
    stack: [
      "Database systems",
      "ML optimisation",
      "Query planning",
      "PostgreSQL",
      "B-tree Indexing",
      "Cost Models",
      "Query Optimisation",
      "Literature Review",
    ],
    summary:
      "A survey of self-driving databases for COMP90050, written by Group 40 with Xiaoyi Liu, Runqiu Fei and Qingxuan Yang. Runqiu and I covered index selection, from heuristics to bandits, and Xiaoyi and Qingxuan covered workload-driven optimisation. I revived it in 2026 as Self-Driving DB Lab, where the index advisors the survey described race on a live SQLite database in the browser.",
    impact: "Group 40 survey · Five index advisors implemented in 2026 · Revived as a browser lab",
    link: "https://github.com/rNLKJA/Unimelb-Master-2023-COMP90050",
  },
  {
    id: "social-cloud",
    coursework: "social-sense",
    title: "Social Media Analytics",
    subtitle: "Australia on the Cloud",
    org: "University of Melbourne",
    period: "Apr 2023 – Jun 2023",
    tag: "Cloud / Analytics",
    domain: "Cloud / HPC",
    status: "Completed",
    stack: [
      "Python",
      "Mastodon API",
      "CouchDB",
      "Melbourne Research Cloud",
      "SUDO",
      "Pandas",
      "Folium",
      "Matplotlib",
      "Spatial Analysis",
      "REST APIs",
    ],
    summary:
      "A COMP90024 project with four classmates, where I led the front end and worked on data processing and API tools. We scored geotagged tweets from a corpus the University supplied, and Mastodon posts from our own harvesters, for sentiment. The Social Sense dashboard then compared the tone of each suburb with official income and crime data.",
    impact:
      "Team of five · 2.4 million geotagged tweets scored · Compared with official income and crime data",
    link: "https://github.com/rNLKJA/Australia-Social-Media-Analytics-on-the-Cloud",
  },
  {
    id: "twitter-hpc",
    coursework: "spartan-tweet-cruncher",
    title: "Twitter HPC Analysis",
    subtitle: "Big Data on SPARTAN",
    org: "University of Melbourne",
    period: "Mar 2023 – Apr 2023",
    tag: "HPC / Big Data",
    domain: "Cloud / HPC",
    status: "Completed",
    stack: ["Python", "MPI", "SPARTAN HPC", "Parallel computing", "Slurm"],
    summary:
      "A pair assignment for COMP90024. We processed 9.09 million geotagged tweets on the University of Melbourne's SPARTAN HPC cluster with MPI and Python, and showed how they were spread across Australian cities and which authors tweeted most.",
    impact: "HPC parallel processing · City-level tweet distribution insights",
    link: "https://github.com/rNLKJA/Twitter-Data-Analysis-with-HPC",
  },
  {
    // The MAST90106 and MAST90107 industry capstone hosted by CSIRO (Semesters 1
    // and 2, 2023). The demo is a clean-room revival on public data only (World
    // Bank, NOAA and FRED), with no CSIRO or team data, code or documents. It is
    // also listed on /projects/coursework (enso-commodity-prices). The repo is
    // private, so no repository link, and the site has no /tour page.
    id: "climate",
    title: "ENSO Climate Risk",
    subtitle: "Climate and Staple Food Prices, a Public-Data Revival",
    zh: { title: "ENSO 气候风险", subtitle: "气候与主粮价格：公开数据复活版" },
    org: "CSIRO × University of Melbourne",
    period: "Feb 2023 – Nov 2023",
    tag: "Data Science",
    domain: "Climate Research",
    status: "Revived in 2026",
    stack: [
      "Python",
      "AR time series",
      "Rolling window",
      "Statistical modelling",
      "Research Software Engineering",
      "Jupyter Notebook",
    ],
    summary:
      "This was our MAST90106 and MAST90107 industry capstone, hosted by CSIRO in 2023. I led Group 36, a team of five with Ritwik Giri, Jiaqi Hu, Xiangyi (Emma) He and Jihang (Jonathan) Yu. In 2026 I rebuilt it from scratch as a clean-room revival on public World Bank, NOAA and FRED data, with no CSIRO or team data, code or documents. It asks whether lagged climate indices such as El Niño help forecast next month's prices for wheat, maize, rice, soybeans, palm oil and sugar, comparing forecasts with and without the climate input on months the models never saw. None of the eight commodities forecast significantly better with it.",
    impact:
      "Team of five · 6 climate indices and 8 commodities tested · Public data only (World Bank, NOAA, FRED)",
    demo: "https://mds-capstone-enso-prices.vercel.app",
  },
  {
    // Private repo: it keeps the tutorial notebooks, so no repository link. The
    // projects follow a public tutorial series, credited here, and are not
    // original ideas. The stack is the 2022 one.
    id: "ml-gallery",
    title: "40 Reps, Re-checked",
    subtitle: "A Machine Learning Notebook Gallery, Audited",
    zh: { title: "40 Reps, Re-checked", subtitle: "机器学习笔记本合集与复查" },
    org: "Personal · Study log",
    period: "Nov 2022 – Dec 2022",
    tag: "Data Science",
    domain: ["AI / ML", "Personal"],
    status: "Revived in 2026",
    stack: [
      "Python",
      "pandas",
      "Scikit-learn",
      "TensorFlow",
      "Keras",
      "NLTK",
      "LightGBM",
      "Plotly",
      "Jupyter Notebook",
    ],
    summary:
      "Forty projects I worked through for practice in late 2022, one notebook each, following Aman Kharwal's 180 Data Science and Machine Learning Projects with Python series on thecleverprogrammer.com. The project ideas and methods come from his tutorials. In 2026 I turned them into a study log that records which notebooks ran, which broke and what each printed, plus eight audits that check the results with a little more rigour. Some conclusions change, such as stock forecasts that lose to a flat forecast once the split respects time, while the spam model holds up.",
    impact:
      "40 notebooks logged, 33 ran end to end · 8 audits against baselines and time-ordered splits · Tutorial source credited",
    demo: "https://ds-ml-tutorial-audit.vercel.app",
    tour: "https://ds-ml-tutorial-audit.vercel.app/tour",
  },
  {
    id: "cachex",
    coursework: "cachex-arena",
    title: "Cachex AI",
    subtitle: "Game-Playing AI Agent",
    org: "University of Melbourne",
    period: "Apr 2022 – Jun 2022",
    tag: "AI / Algorithms",
    domain: "AI / ML",
    status: "Completed",
    stack: [
      "Python",
      "A* pathfinding",
      "Heuristic search",
      "Game theory",
      "Game-playing agents",
      "Minimax",
      "Alpha-beta pruning",
      "Graph search",
    ],
    summary:
      "A pair project with Wei Zhao as team _4399 for COMP30024. Cachex is a two-player connection game like Hex, with captures and a steal rule. We wrote an A* solver for the search task and a minimax agent with alpha-beta pruning to play the full game. I revived it in 2026 as Cachex Arena, where you can play the agent or run a seeded tournament.",
    impact:
      "A* solver · Minimax agent with alpha-beta pruning · Pair project, revived as a playable arena",
    link: "https://github.com/rNLKJA/Cachex-AI",
  },
  {
    // Private repos (the 2022 originals and the 2026 revival), so no repository
    // link. The stack is the 2022 one. The revival has a guided tour.
    id: "project-cradle",
    title: "Project Cradle",
    subtitle: "Invite-Only Member Hub",
    zh: { title: "Project Cradle", subtitle: "邀请制会员社区" },
    org: "Personal · with Jiahong Zheng",
    period: "Jan 2022 – Mar 2022",
    tag: "Full Stack",
    domain: "Personal",
    status: "Revived in 2026",
    stack: ["TypeScript", "Express.js", "MongoDB", "Mongoose", "Next.js", "Chakra UI", "JWT Auth"],
    summary:
      "A small community you can only join with an invite code from a member, where each member holds at most two unused codes. Jiahong Zheng and I built it in early 2022 to learn a full stack, with an Express and MongoDB API behind a Next.js front end. The database is long gone, so in 2026 I revived it as one Next.js app on SQLite (Turso), with the 2022 invite rules ported and checked by parity tests, an invite tree, demo logins and a guided tour.",
    impact:
      "Pair project with Jiahong Zheng · 2022 invite rules ported with parity tests · Demo logins and a guided tour",
    demo: "https://project-cradle.vercel.app",
    tour: "https://project-cradle.vercel.app/tour",
  },
  {
    // The MAST30034 industry capstone with CSL (2021 Semester 2), dated by the
    // team's meeting minutes (31 Aug to 20 Oct 2021) and commits. The live demo
    // and case study come from its lab, HPLC QC Lab, which runs on synthetic
    // data only. The repo is private, so no repository link.
    id: "hplc",
    coursework: "hplc-qc-lab",
    title: "HPLC Pipeline",
    subtitle: "Lab-Data Quality, an Industry Capstone with CSL",
    zh: { title: "HPLC 数据管线", subtitle: "与 CSL 合作的实验室数据质量毕业项目" },
    org: "University of Melbourne × CSL",
    period: "Aug 2021 – Oct 2021",
    tag: "Data Science",
    domain: "Biotech",
    status: "Completed",
    stack: [
      "Python",
      "pandas",
      "Scikit-learn",
      "PCA",
      "t-SNE",
      "UMAP",
      "K-Means",
      "DBSCAN",
      "Control charts",
      "FAIR Data",
      "Jupyter Notebook",
    ],
    summary:
      "This was our MAST30034 industry capstone with CSL. I worked in Group 07 (Team 4399) with Yuchen (Cynthia) Cai, Rongshun Li, Zhiliang (Tommy) Tang and Quzihan (Martin) Wu, and was the team's Scrum Master. We parsed free-text HPLC lab-result spreadsheets into tidy records in the spirit of the FAIR principles, rebuilt control charts for four assays to find out-of-control runs, and compared PCA, t-SNE and UMAP with K-Means and DBSCAN as an aid for spotting unusual runs. I revived it in 2026 as HPLC QC Lab, which runs the team's methods on synthetic data, with no CSL data, code or documents.",
    impact:
      "Team of five · About 99.7% of lab-result records parsed in 2021 · Revived on synthetic data only",
  },
  {
    id: "pcrm",
    coursework: "personal-crm",
    title: "PCRM",
    subtitle: "Personal Customer Relationship Management",
    org: "University of Melbourne",
    period: "Aug 2021 – Nov 2021",
    tag: "Full Stack",
    domain: "Research",
    status: "Completed",
    stack: [
      "Node.js",
      "React.js",
      "Express.js",
      "MongoDB",
      "HTML/CSS",
      "REST API",
      "JWT Auth",
      "Mongoose",
      "Agile",
    ],
    summary:
      "A mobile-first personal CRM built by Team 4399 for the COMP30022 IT Project, with Bin Liang, Hongji (Harrison) Huang, Wei Zhao and Yixiao Tian. It has a React front end, an Express REST API and a MongoDB database. I was the team's Scrum Master and worked on the contacts, meeting records and map screens. I rebuilt it in 2026 as 4399 CRM, a single Next.js app with a guest sandbox.",
    impact: "Five-person Scrum team · Full-stack web app · Revived in 2026 as 4399 CRM",
    link: "https://github.com/rNLKJA/Personal-Customer-Relation-Management-PCRM",
  },
  {
    id: "nyc-taxi",
    coursework: "nyc-taxi-2019",
    title: "NYC Taxi Analysis",
    subtitle: "Quantitative Analysis with Spark",
    org: "University of Melbourne",
    period: "Jul 2021 – Aug 2021",
    tag: "Data Science",
    domain: "Research",
    status: "Completed",
    stack: [
      "Python",
      "Apache Spark",
      "PySpark",
      "Spark MLlib",
      "Regression",
      "Pandas",
      "Folium",
      "Jupyter Notebook",
    ],
    summary:
      "My individual project for MAST30034 Applied Data Science. I cleaned every 2019 New York yellow-cab trip in PySpark, more than 84 million records, and fitted an elastic-net regression to estimate trip times. I revived it in 2026 as NYC Taxi 2019, with zone maps, weather, events and collisions, and the 2021 regression running in the browser.",
    impact:
      "84 million trips cleaned in PySpark · Elastic-net regression of trip times · Revived as a live demo",
    link: "https://github.com/rNLKJA/Unimelb-undergraduate-2021-MAST30034-Project-1",
  },
  {
    id: "portfolio",
    title: "rin.contact",
    subtitle: "Personal Portfolio, v6",
    org: "Personal Project",
    period: "Oct 2021 – Present",
    tag: "Web Dev",
    domain: "Personal",
    status: "Live · v6.0",
    stack: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Vercel",
      "JavaScript",
      "SEO",
      "Schema.org",
      "JSON-LD",
      "CSS Animations",
      "GitHub Actions",
    ],
    summary:
      "My own website, now on its sixth version. The English homepage is a small game in which a cat chases a dot through seven stops in my career since 2023. The pages behind it keep the black, white and red design I started in version five.",
    impact: "6 major versions · rin.contact",
    // The site is its own demo.
    demo: "/",
    current: true,
  },
  {
    // Twelve Forage job simulations grouped into one low-priority card, kept last.
    // The card has no repository link: one GitHub link cannot stand for twelve
    // programmes. Four of them have public repos with only my own work, and
    // /projects/virtual-internships links each one from its programme. It is the one
    // card without a live demo: its page says what each simulation involved and
    // what I delivered, and the button reads Impact (Rin, 9 Oct 2026).
    id: "virtual-internships",
    title: "Virtual internships (Forage)",
    subtitle: "Twelve Company-Designed Job Simulations",
    zh: { title: "虚拟实习（Forage）", subtitle: "十二个由企业设计的工作模拟" },
    org: "Forage · KPMG, BCG, British Airways, PwC and others",
    period: "Oct 2022 – Aug 2023",
    tag: "Data Science",
    domain: "Personal",
    status: "Completed",
    stack: [
      "Python",
      "pandas",
      "scikit-learn",
      "SHAP",
      "SQL",
      "R",
      "Tableau",
      "Power BI",
      "Excel",
      "PowerPoint",
    ],
    summary:
      "I worked through twelve self-paced job simulations on Forage, each designed by the company that set the brief. The companies were KPMG, BCG, British Airways, Quantium, Tata, Cognizant, GE Aviation, Accenture, Red Bull, PwC (two) and Standard Bank. The work covered customer analytics, churn and booking models, dashboards and data joins.",
    impact: "12 job simulations · Oct 2022 – Aug 2023 · analytics, ML and visualisation",
    caseStudy: "/projects/virtual-internships",
    caseStudyKind: "impact",
  },
];

/**
 * The anchor a card answers to on /projects (#<id>), or null. Cards with their
 * own case-study page link there instead, and the featured card sits in the
 * spotlight rather than the list. The page index links every other card here,
 * and ProjectsSection opens the card the hash names.
 */
export function projectAnchor(project) {
  return project.caseStudy || project.featured ? null : project.id;
}
