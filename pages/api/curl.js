import { buildV6 } from "@/components/home/v6/content";
import { getSiteCounts } from "@/lib/site-counts";
import pkg from "../../package.json";

/**
 * GET /api/curl  (internal — invoked via middleware rewrite for CLI clients)
 *
 * Serves a creative ANSI terminal profile when someone runs:
 *   curl rin.contact
 *
 * The career, Signal and the numbers come from the homepage's own content
 * (components/home/v6/content.js), so the two always agree.
 *
 * Creative elements:
 *   · Vertical timeline with ─●─ / ─○─ connectors and │ linking lines
 *   · Skills as plain groups, with the evidence for each on /skills
 *   · Proportional █ bar chart for stats
 *   · [[ system header ]] with live status
 *   · Block-quote style bio
 */

// ── ANSI palette ──────────────────────────────────────────────────────────────
const X = "\x1b[0m";
const W = "\x1b[97m";
const RED = "\x1b[38;2;255;60;60m";
const G = "\x1b[38;2;175;175;175m";
const M = "\x1b[38;2;120;120;120m";
const S = "\x1b[38;2;88;88;88m";
const D = "\x1b[38;2;65;65;65m";
const DIM = "\x1b[38;2;38;38;38m";

// ── Structural ────────────────────────────────────────────────────────────────
const DOTS =
  D + "· · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·" + X;
const RULE = D + "─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─" + X;
const H = (t) => `  ${RED}▸${X}  ${W}${t}${X}`;

// ── Timeline entry ────────────────────────────────────────────────────────────
//  Visual format:
//    2026  ─●─  Role Title
//          │    Org Name  ·  Period
//          │                                  ← omitted for last entry
//
function tEntry({ year, current, title, org, period }, isLast) {
  const PIPE = `${D}│${X}`;
  const HDASH = `${D}─${X}`;
  const dot = current ? `${RED}●${X}` : `${S}○${X}`;
  // year column is always 6 visible chars ("  2026" or "      ")
  const ycol = year ? `  ${current ? RED : S}${year}${X}` : "      ";
  const rows = [
    `${ycol}  ${HDASH}${dot}${HDASH}  ${W}${title}${X}`,
    `        ${isLast ? " " : PIPE}    ${G}${org}${X}  ${S}·  ${period}${X}`,
  ];
  if (!isLast) rows.push(`        ${PIPE}`);
  return rows.join("\n");
}

/** The stops, newest first. Each year shows once, beside its newest job. */
function timeline(stops) {
  const newest = [...stops].reverse();
  const yearOf = (stop) => stop.period.match(/\d{4}/)[0];
  return newest.map((stop, i) =>
    tEntry(
      {
        ...stop,
        current: stop.period.endsWith("now"),
        year: i === 0 || yearOf(stop) !== yearOf(newest[i - 1]) ? yearOf(stop) : null,
      },
      i === newest.length - 1
    )
  );
}

// ── Skill group — label column + plain list, no self-rated levels ────────────
function skillGroup(label, items) {
  return `  ${G}${label.padEnd(10)}${X}  ${W}${items.join("  ·  ")}${X}`;
}

// ── Explore — somewhere to go next, with the arrows in one column ─────────────
function explore(name, where, what) {
  return `  ${G}${name.padEnd(7)}${X}  ${W}${where.padEnd(30)}${X}  ${S}→ ${what}${X}`;
}

// ── Stat bar — proportional █ chart ──────────────────────────────────────────
function statBar({ n, what, more }, max) {
  const bar = "█".repeat(Math.max(1, Math.round((n / max) * 20)));
  return `  ${RED}${String(n).padStart(3)}${X}  ${RED}${bar}${X}  ${G}${what}${X}  ${M}${more}${X}`;
}

// ── Content ───────────────────────────────────────────────────────────────────
const lines = ({ stops, score, signal, email, linkedin, github }) => [
  "",

  // System header bar
  `  ${D}[[${X} ${M}rin.contact${X} ${D}]]${X}    ${D}[[${X} ${RED}●${X} ${W}ONLINE${X} ${D}]]${X}    ${D}[[${X} ${M}Adelaide, AU${X} ${D}]]${X}    ${D}[[${X} ${M}v${pkg.version}${X} ${D}]]${X}`,
  "",
  DOTS,
  "",

  // Identity
  `  ${W}Rin Huang${X}  ${RED}·${X}  ${M}黄孙创宇  ·  Sunchuangyu Huang${X}`,
  `  ${M}Senior Data Analyst  ·  Adelaide, Australia  ·  he/him${X}`,
  "",
  `  ${D}"${X}${M}I work where data, strategy, and engineering meet.${X}`,
  `   ${M}Generalist by nature, specialist by discipline.${X}${D}"${X}`,
  "",
  DOTS,
  "",

  // Career
  H("CAREER TIMELINE"),
  "",
  ...timeline(stops),
  "",
  RULE,
  "",

  // Signal
  H("ONE OF MY OWN"),
  "",
  `  ${W}Signal${X}  ${M}An AI governance layer for government data. Ask it about a${X}`,
  `          ${M}crime trend and it checks every figure in the AI's answer.${X}`,
  "",
  `  ${G}about ${X}  ${W}https://rin.contact${signal.page}${X}`,
  `  ${G}demo  ${X}  ${signal.demo}`,
  `  ${G}code  ${X}  ${signal.code}`,
  "",
  RULE,
  "",

  // Skills
  H("SKILLS"),
  `  ${S}Every skill, with its evidence →${X} ${W}https://rin.contact/skills${X}`,
  "",
  skillGroup("languages", ["Python", "SQL", "R"]),
  skillGroup("analytics", ["Power BI", "GIS / ArcGIS", "Statistical modelling"]),
  skillGroup("building", ["Next.js", "React Native", "AWS"]),
  "",
  RULE,
  "",

  // Stats
  H("BY THE NUMBERS"),
  "",
  ...score.map((row) => statBar(row, Math.max(...score.map(({ n }) => n)))),
  "",
  RULE,
  "",

  // Education
  H("EDUCATION"),
  "",
  `  ${W}Master of Data Science${X}              ${G}University of Melbourne${X}  ${S}2023 – 24${X}`,
  `  ${W}Bachelor of Science (Data Science)${X}  ${G}University of Melbourne${X}  ${S}2019 – 22${X}`,
  "",
  RULE,
  "",

  // Connect
  H("CONNECT"),
  "",
  `  ${G}web   ${X}  ${W}https://rin.contact${X}`,
  `  ${G}github${X}  ${github}`,
  `  ${G}linked${X}  ${linkedin}`,
  `  ${G}email ${X}  ${email}`,
  "",
  DOTS,
  "",

  // Easter eggs
  H("EXPLORE"),
  "",
  explore("card", "https://rin.contact/tools/card", "digital business card + .vcf"),
  explore("text", "https://rin.contact/llms.txt", "the plain facts, for an AI assistant"),
  explore("map", "https://rin.contact/career/", "career as a metro map"),
  explore("ping", "curl -L rin.contact/api/ping", "pong"),
  explore("hire", "https://rin.contact/hire-me", "the honest pitch"),
  explore("secret", "https://rin.contact/fun/secret", "take a look"),
  "",
  // Morse code hint — the answer is hidden on the homepage
  `  ${DIM}.... . .-.. .-.. ---${X}`,
  `  ${S}↑ decode this at${X} ${W}https://rin.contact/fun/secret${X}`,
  "",
  DOTS,
  `  ${S}$ curl -L rin.contact${X}`,
  "",
];

// ── Handler ───────────────────────────────────────────────────────────────────
let text;

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end("Method Not Allowed");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
  text ??= lines(buildV6(await getSiteCounts())).join("\n");
  res.status(200).send(text);
}
