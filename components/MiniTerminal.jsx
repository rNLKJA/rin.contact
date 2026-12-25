/**
 * MiniTerminal — floating interactive terminal widget
 *
 * Open:  press  `  (backtick)  or click the >_ button
 * Close: press  Esc  or click the ✕
 * Navigate history: ↑ / ↓ arrows
 * Clear:  Ctrl+L  or  clear
 * Exit:   exit | q
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useI18n } from "@/contexts/I18nContext";
import { ROLES, CERTS } from "@/lib/career-data";

// ── Colour helpers ────────────────────────────────────────────────────────────
const CLS = {
  normal: "text-[#B0B0B0]",
  white: "text-white font-medium",
  red: "text-[#CC0000] dark:text-[#FF3C3C]",
  dim: "text-[#585858]",
  green: "text-[#4ADE80]",
  error: "text-[#FF6B6B]",
};

function Line({ c = "normal", t }) {
  return (
    <div className={`font-mono text-xs leading-relaxed whitespace-pre ${CLS[c] ?? CLS.normal}`}>
      {t === "" ? "\u00A0" : t}
    </div>
  );
}

// ── Command registry ─────────────────────────────────────────────────────────
const L = (c, t) => ({ c, t });
const N = (t) => L("normal", t);
const W = (t) => L("white", t);
const R = (t) => L("red", t);
const D = (t) => L("dim", t);
const G = (t) => L("green", t);
const E = (t) => L("error", t);
const BR = () => L("normal", "");

// PROJECTS.length in lib/projects-data.js. Hard-coded so the
// terminal chunk does not pull in the whole project list; update both together.
const PROJECT_COUNT = 39;

const BANNER = [
  D("┌─────────────────────────────────────────────────┐"),
  D("│   rin.contact  ·  interactive terminal  v6     │"),
  D("└─────────────────────────────────────────────────┘"),
  D('Type "help" for available commands.'),
  BR(),
];

const HELP = [
  R("▸  COMMANDS"),
  BR(),
  D("  whoami         personal profile & bio"),
  D("  ls             list site sections"),
  D("  skills         skill domains overview"),
  D(`  projects       ${PROJECT_COUNT} selected projects`),
  D("  resume         current roles & resume link"),
  D("  contact        how to reach me"),
  D("  curl           ascii art profile"),
  D("  neofetch       system info panel"),
  D("  history        command history"),
  D("  clear          clear the terminal"),
  D("  exit / q       close terminal"),
  BR(),
  D("  Easter eggs hidden throughout. Explore freely."),
  BR(),
];

const WHOAMI = [
  W("Rin Huang  ·  黄孙创宇  ·  Sunchuangyu Huang"),
  D("Senior Data Analyst  ·  Adelaide & Melbourne, AU  ·  he/him"),
  BR(),
  N("From climate risk models at CSIRO to ministerial dashboards for the"),
  N("SA Government, from genomics software at WEHI to a mental health"),
  N("app at UniMelb — I work where data, strategy, and engineering meet."),
  N("Generalist by nature, specialist by discipline."),
  BR(),
  D("  web     https://rin.contact"),
  D("  github  https://github.com/rNLKJA"),
  D("  email   huang@rin.contact"),
  BR(),
];

// The two homepages have different sections: `ls` lists the ones on this page.
const SECTIONS = [
  ["hero", "Profile & introduction"],
  ["career", "Career since 2023, as a small game"],
  ["signal", "Signal, my AI governance product"],
  ["people", "What people say about my work"],
  ["featured", "Signal, my AI governance product"],
  ["explore", "Ways into the rest of the site"],
  ["testimonials", "What people say about my work"],
  ["contact", "Get in touch"],
];
const listSections = () => {
  const here = SECTIONS.filter(([id]) => document.getElementById(id));
  return [
    R("▸  SECTIONS"),
    BR(),
    ...here.map(([id, what]) => W(`  #${id.padEnd(12)}${what}`)),
    BR(),
    D(`  Tip: type "cd #${here[1]?.[0]}" to navigate there.`),
    BR(),
  ];
};

const SKILLS = [
  R("▸  SKILL DOMAINS"),
  BR(),
  W("  01  Strategic Thinking & Leadership"),
  D("      First-principles · Risk frameworks · Intelligence design"),
  W("  02  Continuous Improvement"),
  D("      Adaptability · Critical thinking · Learnability"),
  W("  03  Data Science & Intelligence"),
  D("      Python · R · SQL · Power BI · GIS · Stat Modelling"),
  W("  04  Web Development"),
  D("      Next.js · React · Node.js · AWS · Tailwind CSS"),
  W("  05  Mobile Development"),
  D("      Expo · React Native · iOS · Android · CI/CD"),
  W("  06  Research Engineering"),
  D("      R Shiny · Milton HPC (built to run on) · Bioinformatics"),
  W("  07  Cloud & Infrastructure"),
  D("      AWS · Azure · Docker · Infrastructure cost optimisation"),
  BR(),
  W("  Every skill, with its evidence → rin.contact/skills"),
  BR(),
];

const FEATURED_PROJECT_LINES = [
  W("  ● Signal                AI Gov · Governed data product · FastAPI"),
  W("  ● Mapiva               Mobile · Map-first social discovery"),
  D("               Co-founded · Dev Lead · Alpha test build, Oct 2026"),
  W("  ● SAPOL EPSB           Analytics · Complaints API tooling · Gov"),
  W("  ● CBS Intelligence     Analytics · Ministerial dashboards · Gov"),
  W("  ● Moodist              Mobile · Mental health · UniMelb Psychiatry"),
  D("  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─"),
  N("  ○ SA Address Generator    Mock test data · Personal"),
  N("  ○ US Political Data        Scraper · 7,556 documents"),
  N("  ○ Genomics Metadata Multiplexing  R Shiny · Single-cell · WEHI"),
  N("  ○ Climate Fact-Checker     NLP · TF-IDF · Transformer"),
  N("  ○ ENSO Climate Risk        Time series · CSIRO × UniMelb"),
  N("  ○ Cachex AI                A* · Minimax · Game theory"),
];
const LISTED_PROJECTS = FEATURED_PROJECT_LINES.filter((l) => /^ {2}[●○] /.test(l.t)).length;

const PROJECTS = [
  R(`▸  SELECTED PROJECTS  (${PROJECT_COUNT} total)`),
  BR(),
  ...FEATURED_PROJECT_LINES,
  D(`  ○ ...and ${PROJECT_COUNT - LISTED_PROJECTS} more at rin.contact/projects`),
  BR(),
];

const CONTACT = [
  R("▸  CONTACT"),
  BR(),
  W("  web     https://rin.contact"),
  W("  github  https://github.com/rNLKJA"),
  W("  linked  https://linkedin.com/in/sunchuangyuhuang"),
  W("  email   huang@rin.contact"),
  BR(),
  D("  Always open to interesting problems. Get in touch."),
  BR(),
];

const CURL_OUTPUT = [
  D("· · · · · · · · · · · · · · · · · · · · · · · · · · · · ·"),
  BR(),
  W("  Rin Huang  ·  黄孙创宇  ·  Sunchuangyu Huang"),
  D("  Senior Data Analyst  ·  Adelaide & Melbourne, AU"),
  BR(),
  D('  "I work where data, strategy, and engineering meet.'),
  D('   Generalist by nature, specialist by discipline."'),
  BR(),
  R("  ▸  CAREER TIMELINE"),
  BR(),
  W("  2026  ─●─  ASO7 Senior Data Analyst             South Australia Police"),
  D("         │   EPSB  ·  Adelaide, SA  ·  2026 → present"),
  D("         │"),
  N("  2025  ─○─  Co-Founder & Dev Lead                Mapiva"),
  N("  2025  ─○─  Intelligence & Coordination Officer  CBS · AGD SA"),
  N("  2024  ─○─  Cloud Engineer                       Psyckitchen"),
  N("        ─○─  Research Assistant (RA.1)            UniMelb Psychiatry"),
  N("        ─○─  Operating Officer & Organisational Development Lead"),
  D("         │   Psyckitchen"),
  N("        ─○─  AI Product and LLM Prompt Specialist Psyckitchen"),
  N("        ─○─  Software Engineer Intern, then open-source contributor"),
  D("         │   WEHI"),
  N("  2023  ─○─  Data Science Industrial Consultant   CSIRO"),
  BR(),
  R("  ▸  SKILLS"),
  BR(),
  N("  Python  ·  SQL  ·  R  ·  Power BI  ·  Strategy"),
  D("  Every skill, with its evidence → rin.contact/skills"),
  BR(),
  D("· · · · · · · · · · · · · · · · · · · · · · · · · · · · ·"),
  D("  $ curl rin.contact"),
  BR(),
];

const NEOFETCH = [
  BR(),
  R("  ██████╗ ██╗███╗   ██╗"),
  R("  ██╔══██╗██║████╗  ██║"),
  R("  ██████╔╝██║██╔██╗ ██║"),
  N("  ██╔══██╗██║██║╚██╗██║"),
  D("  ██║  ██║██║██║ ╚████║"),
  D("  ╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝"),
  BR(),
  W("  rin@contact"),
  D("  ─────────────────────────────────"),
  D("  OS         rin.contact v6"),
  D("  Host       Vercel Edge Network"),
  D("  Kernel     Next.js 16.2.7"),
  D("  Shell      React 19 + Tailwind"),
  D("  WM         Nothing OS Design System"),
  D("  Role       Senior Data Analyst"),
  D("  Org        South Australia Police"),
  D("  Location   Adelaide, SA, Australia"),
  D("  Uptime     2020 → present  (6+ years)"),
  D("  CPU        Generalist × Specialist"),
  D(`  Memory     ${CERTS.length} certs · 2 degrees · ${PROJECT_COUNT} projects`),
  BR(),
  L("red", "  ████"),
  BR(),
];

// Current roles (no end date) from the single career source, newest first.
const CURRENT_ROLES = ROLES.filter((r) => !r.end);
const ROLE_WIDTH = Math.max(0, ...CURRENT_ROLES.map((r) => r.en.role.length));
const RESUME = [
  R("▸  RESUME"),
  BR(),
  ...CURRENT_ROLES.map((r) => W(`  ${r.en.role.padEnd(ROLE_WIDTH)}  ·  ${r.en.org}`)),
  BR(),
  D("  open rin.contact/resume"),
  BR(),
];

// Easter eggs
const EASTER_EGGS = {
  "sudo rm -rf /": [E("Permission denied."), D("(Nice try.)"), BR()],
  "cat .hidden": [
    D("Decrypting .hidden..."),
    BR(),
    W('  "The best interface is the one that disappears."'),
    D("  — probably Rin"),
    BR(),
  ],
  "git log --oneline": [
    G("75e5560  feat(curl): add strategic thinking & cont. learning"),
    G("a3d1f82  feat(terminal): redesign curl page for creativity"),
    N("9c4e1a7  feat(seo): strengthen entity primacy schema graph"),
    N("1f2e3b4  feat: add Baidu/Bing optimisation & IndexNow"),
    D("...and many more at github.com/rNLKJA"),
    BR(),
  ],
  "ls -la": [
    D("total 48"),
    W("drwxr-xr-x  rin  contact  pages/"),
    W("drwxr-xr-x  rin  contact  components/"),
    N("-rw-r--r--  rin  contact  package.json  (v6)"),
    D("-rw-r--r--  rin  contact  .env          [classified]"),
    R("-rw-------  rin  contact  .hidden       (try: cat .hidden)"),
    BR(),
  ],
  pwd: [D("/home/rin/contact"), BR()],
  "uname -a": [D("RinOS rin.contact v6 Next.js #1 SMP Vercel x86_64"), BR()],
  "ping rin.contact": [
    D("PING rin.contact — 56 data bytes"),
    G("64 bytes from rin.contact: icmp_seq=0 time=0.042 ms"),
    G("64 bytes from rin.contact: icmp_seq=1 time=0.039 ms"),
    D("2 packets transmitted, 2 received, 0% packet loss"),
    BR(),
  ],
  vim: [
    E("VIM — there's no escape from here either."),
    D("(Press :q! if you dare — it won't work.)"),
    BR(),
  ],
  emacs: [
    D('"Emacs is a great operating system, lacking only a decent editor."'),
    D("— A fellow Vim user, probably"),
    BR(),
  ],
  python: [
    G("Python 3.12.0 (main, Oct 2023)"),
    D("[Clang 15.0.0] on darwin"),
    G(">>> print('Hello from rin.contact')"),
    W("Hello from rin.contact"),
    D(">>> # Use Ctrl+D to exit"),
    BR(),
  ],
  fortune: [
    BR(),
    W('  "Messy data is a sign of interesting reality."'),
    BR(),
    D("  — Data Analyst Proverbs, vol. III"),
    BR(),
  ],
  42: [W("The answer to life, the universe, and everything."), D("(You already knew that.)"), BR()],
  date: [], // dynamic, handled separately
};

// ── Command resolver ──────────────────────────────────────────────────────────
function resolve(raw, inputHistory) {
  const cmd = raw.trim().toLowerCase();
  const first = cmd.split(" ")[0];

  if (cmd === "date") return [D(new Date().toString()), BR()];
  if (EASTER_EGGS[cmd]) return EASTER_EGGS[cmd];

  switch (first) {
    case "help":
      return HELP;
    case "whoami":
      return WHOAMI;
    case "ls":
      return cmd === "ls"
        ? listSections()
        : (EASTER_EGGS[cmd] ?? [E(`Unknown flag for ls.`), BR()]);
    case "skills":
      return SKILLS;
    case "projects":
      return PROJECTS;
    case "resume":
      return RESUME;
    case "contact":
      return CONTACT;
    case "curl":
      return CURL_OUTPUT;
    case "neofetch":
      return NEOFETCH;
    case "history":
      return inputHistory.length === 0
        ? [D("No history yet."), BR()]
        : [
            R("▸  HISTORY"),
            BR(),
            ...inputHistory.map((h, i) => D(`  ${String(i + 1).padStart(3, " ")}  ${h}`)),
            BR(),
          ];
    case "cd": {
      const target = raw.trim().split(" ")[1];
      if (!target) return [E("Usage: cd #section"), BR()];
      if (!document.getElementById(target.replace(/^#/, "")))
        return [E(`No such section: ${target}`), D('Type "ls" to see them.'), BR()];
      return [G(`Navigating to ${target}…`), BR(), L("__navigate__", target)];
    }
    case "clear":
      return [L("__clear__", "")];
    case "exit":
    case "q":
      return [L("__exit__", "")];
    default:
      return [
        E(`Command not found: ${raw.trim()}`),
        D('  Type "help" for available commands.'),
        BR(),
      ];
  }
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function MiniTerminal({ onClose }) {
  const { t } = useI18n();
  const [lines, setLines] = useState(BANNER);
  const [input, setInput] = useState("");
  const [histIdx, setHistIdx] = useState(-1);
  const [inputHist, setInputHist] = useState([]);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new output
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  // Focus input whenever terminal is mounted
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = useCallback(() => {
    const raw = input.trim();
    if (!raw) return;

    const newHist = [raw, ...inputHist].slice(0, 50);
    setInputHist(newHist);
    setHistIdx(-1);
    setInput("");

    const cmdLine = L("dim", `$ ${raw}`);
    const output = resolve(raw, newHist);

    // Handle special meta-lines
    if (output.some((l) => l.c === "__clear__")) {
      setLines([]);
      return;
    }
    if (output.some((l) => l.c === "__exit__")) {
      onClose?.();
      return;
    }
    if (output.some((l) => l.c === "__navigate__")) {
      const target = output.find((l) => l.c === "__navigate__")?.t;
      if (target) {
        const id = target.replace(/^#/, "");
        // On V6 the career is a level that scrolling plays, so the page's own link goes there.
        // Pressed as if by a mouse (detail 1), it leaves the focus here.
        const level = id === "career" && document.querySelector('.bar a[href="#level"]');
        if (level)
          level.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })
          );
        else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
      setLines((prev) => [...prev, cmdLine, G(`Navigated to ${target}`), BR()]);
      return;
    }

    setLines((prev) => [...prev, cmdLine, ...output]);
  }, [input, inputHist, onClose]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter") {
        submit();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const next = Math.min(histIdx + 1, inputHist.length - 1);
        setHistIdx(next);
        if (inputHist[next] !== undefined) setInput(inputHist[next]);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = Math.max(histIdx - 1, -1);
        setHistIdx(next);
        setInput(next === -1 ? "" : inputHist[next]);
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        setLines([]);
      } else if (e.key === "Escape") {
        onClose?.();
      }
    },
    [submit, histIdx, inputHist, onClose]
  );

  return (
    <div
      className="flex flex-col border border-[#3D3D3D] bg-[#0C0C0C]
                  w-[min(600px,calc(100vw-2rem))] h-[420px] rounded-none select-none
                  transition-all duration-150"
      onClick={() => inputRef.current?.focus()}
      role="dialog"
      aria-label={t("miniTerminal.ariaLabel")}
      aria-modal="true"
    >
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2A2A2A] bg-[#111111] flex-shrink-0">
        <div className="flex items-center gap-2.5">
          {/* Traffic lights */}
          <span
            className="w-3 h-3 rounded-full bg-[#FF5F57] hover:opacity-80 cursor-pointer"
            onClick={onClose}
            title={t("miniTerminal.closeTitle")}
            aria-label={t("miniTerminal.closeLabel")}
          />
          <span className="w-3 h-3 rounded-full bg-[#2A2A2A]" />
          <span className="w-3 h-3 rounded-full bg-[#2A2A2A]" />
        </div>
        <span className="font-mono text-xs text-[#585858] tracking-wider">rin@contact — bash</span>
        <span className="w-[60px]" />
      </div>

      {/* Output area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-0 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#2A2A2A]"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#2A2A2A transparent" }}
      >
        {lines.map((line, i) => (
          <Line key={i} c={line.c} t={line.t} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-[#1E1E1E] flex-shrink-0">
        <span className="font-mono text-xs text-[#CC0000] dark:text-[#FF3C3C] flex-shrink-0">
          $
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          className="flex-1 bg-transparent font-mono text-xs text-[#D4D4D4] outline-none caret-[#FF3C3C] placeholder:text-[#3D3D3D]"
          placeholder={t("miniTerminal.inputPlaceholder")}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={t("miniTerminal.inputLabel")}
        />
      </div>
    </div>
  );
}
