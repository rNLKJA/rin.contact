#!/usr/bin/env node
/**
 * npm run check:career
 *
 * 1. Runs the lib/career-check.js assertions on lib/career-data.js.
 * 2. Runs the lib/coursework-check.js assertions on lib/coursework-data.js and
 *    the courseworkPage locale strings (site rules for /projects/coursework: no
 *    marks or grades, GitHub linked only for repos marked public, en and zh in step).
 * 3. Runs the lib/history-check.js assertions on lib/history-data.js
 *    (/info/history), checks both locales carry the infoHistory strings, and
 *    checks every history screenshot exists and stays under 250 KB.
 * 4. Searches the site's source for claims that were once published and are
 *    false (BANNED), so they cannot quietly come back through another file.
 * 5. Runs the lib/skills-check.js assertions for /skills: the taxonomy, every
 *    stack token mapping to a skill, the subject list, the built atlas in both
 *    locales (evidence for every skill, source-only links, props budget, no
 *    marks, grades, self-rated levels or SAPOL system names), the copy rules
 *    and a scan of the knowledge notes for marks.
 * 6. Checks the page index behind the ⌘K palette and /info/site-map
 *    (scripts/page-index.mjs): every page indexed, no easter egg listed, every
 *    link real, and the palette and site-map strings in both locales.
 * 7. Runs the lib/knowledge-notes-check.js assertions on the concept notes
 *    registry (lib/knowledge-notes.js): a live parent topic for every note, a
 *    page and a content module for every live note, a registry entry for every
 *    page, and no marks or em dashes in the note content.
 * 8. Searches the same source for internal links to a path next.config.js
 *    redirects. A client-side navigation to a redirected path shows the error
 *    page, so links name where the page lives (/skills/?tab=notes, not /knowledge).
 * 9. Checks the ClassBro card and page give the dates of the homepage's tutoring
 *    line (TUTORING in lib/career-data.js), in both languages.
 * Exits non-zero on any problem. Node 22, no dependencies.
 */
/* eslint-disable no-console -- a CLI reports to the console */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { BANNED, careerDataProblems } from "../lib/career-check.js";
import { courseworkDataProblems } from "../lib/coursework-check.js";
import { readPostsMeta, skillsDataProblems } from "../lib/skills-check.js";
import {
  HISTORY_IMAGE_MAX_BYTES,
  historyDataProblems,
  historyImagePaths,
} from "../lib/history-check.js";
import { knowledgeNoteProblems } from "../lib/knowledge-notes-check.js";
import { buildPageIndex, pageIndexProblems } from "./page-index.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const SCAN = ["components", "pages", "lib", "locales", "posts", "public/rin.json"];
const EXT = /\.(jsx?|mjs|json|md|txt|xml)$/;
const SKIP = new Set(["lib/career-check.js"]);

// Paths next.config.js redirects (plain sources, no :params), without the
// trailing slash. An href or a Markdown link to one of them fails (step 8).
const REDIRECTED = new Set(
  (await createRequire(import.meta.url)("../next.config.js").redirects())
    .map((r) => r.source)
    .filter((source) => !/[:(*]/.test(source))
    .map((source) => source.replace(/(.)\/$/, "$1"))
);
const INTERNAL_LINK = /\bhref"?\s*[:=]\s*\{?\s*["'`](\/[^"'`?#\s]*)|\]\((\/[^)?#\s]*)/g;

// Site rule: no emoji anywhere on rin.contact. The design uses text glyphs
// (■ ● → ↗ ✕), so any pictographic character fails the build. A few symbols
// that Unicode classes as pictographic are plain typography here and allowed.
const EMOJI = /\p{Extended_Pictographic}|\u{FE0F}/u;
const EMOJI_ALLOWED = new Set(["↗", "↔", "©"]);

// Privacy rule: no personal phone numbers on the site. Fails on any Australian
// mobile number or tel: link, except public crisis and support lines.
const PHONE = /(?:\+?61[\s-]?4|\b04)\d{2}[\s-]?\d{3}[\s-]?\d{3}\b|tel:(?!131114|1800|13\d{4}\b)/;

function* walk(path) {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) yield* walk(join(path, name));
  } else if (EXT.test(path)) {
    yield path;
  }
}

const courseworkCopy = ["en-AU", "zh-Hans"].map(
  (locale) =>
    JSON.parse(readFileSync(join(root, "locales", `${locale}.json`), "utf8")).courseworkPage
);
const dicts = Object.fromEntries(
  [
    ["en", "en-AU"],
    ["zh", "zh-Hans"],
  ].map(([key, locale]) => [
    key,
    JSON.parse(readFileSync(join(root, "locales", `${locale}.json`), "utf8")),
  ])
);
// Frontmatter only, read without gray-matter: CI runs this script on bare Node.
const posts = readPostsMeta(root);
const problems = [
  ...careerDataProblems(),
  ...courseworkDataProblems(courseworkCopy),
  ...historyDataProblems(),
  ...skillsDataProblems({ dicts, posts, root }),
  ...pageIndexProblems({ dicts, root }),
  ...knowledgeNoteProblems(root),
];

// /info/history: screenshots exist and fit the budget; both locales have the page strings.
for (const src of historyImagePaths()) {
  try {
    const { size } = statSync(join(root, "public", src));
    if (size > HISTORY_IMAGE_MAX_BYTES) {
      problems.push(`public${src} is ${Math.round(size / 1024)} KB (limit 250 KB)`);
    }
  } catch {
    problems.push(`public${src} is missing`);
  }
}
const historyKeys = Object.keys(
  JSON.parse(readFileSync(join(root, "locales", "en-AU.json"), "utf8")).infoHistory || {}
);
for (const locale of ["en-AU", "zh-Hans"]) {
  const dict = JSON.parse(readFileSync(join(root, "locales", `${locale}.json`), "utf8"));
  if (!dict.infoHistory) problems.push(`locales/${locale}.json has no infoHistory`);
  else {
    for (const key of historyKeys) {
      if (!(key in dict.infoHistory))
        problems.push(`locales/${locale}.json misses infoHistory.${key}`);
    }
  }
  if (!dict.guide?.launch || !dict.guide?.pressStart) {
    problems.push(`locales/${locale}.json misses guide.launch or guide.pressStart`);
  }
}

for (const entry of SCAN) {
  const start = join(root, entry);
  try {
    statSync(start);
  } catch {
    continue;
  }
  for (const file of walk(start)) {
    const rel = relative(root, file);
    if (SKIP.has(rel)) continue;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const b of BANNED) {
        if (line.includes(b)) problems.push(`${rel}:${i + 1} contains "${b}"`);
      }
      if (PHONE.test(line)) {
        problems.push(
          `${rel}:${i + 1} contains a phone number or tel: link; personal numbers stay off the site`
        );
      }
      for (const m of line.matchAll(INTERNAL_LINK)) {
        const path = (m[1] || m[2]).replace(/(.)\/$/, "$1");
        if (REDIRECTED.has(path)) {
          problems.push(
            `${rel}:${i + 1} links to ${path}, which next.config.js redirects; link to where it goes`
          );
        }
      }
      for (const ch of line) {
        if (EMOJI.test(ch) && !EMOJI_ALLOWED.has(ch)) {
          const code = ch.codePointAt(0).toString(16).toUpperCase();
          problems.push(
            `${rel}:${i + 1} contains an emoji (U+${code}); the site uses text glyphs only`
          );
        }
      }
    });
  }
}

// Hard-coded project totals must match the real project list.
{
  const { PROJECTS } = await import("../lib/projects-data.js");
  const n = PROJECTS.length;
  const term = readFileSync(join(root, "components/MiniTerminal.jsx"), "utf8").match(
    /const PROJECT_COUNT = (\d+);/
  );
  if (!term || Number(term[1]) !== n)
    problems.push(
      `components/MiniTerminal.jsx PROJECT_COUNT is ${term?.[1]} but PROJECTS has ${n}`
    );
  for (const locale of ["en-AU", "zh-Hans"]) {
    const dict = JSON.parse(readFileSync(join(root, `locales/${locale}.json`), "utf8"));
    const shown = dict.ds.modelCard.performance[0].value;
    if (Number(shown) !== n)
      problems.push(
        `locales/${locale}.json model card says ${shown} projects but PROJECTS has ${n}`
      );
  }
  const rj = JSON.parse(readFileSync(join(root, "public/rin.json"), "utf8"));
  const rjn = rj.projects ?? rj.stats?.projects;
  if (rjn !== n) problems.push(`public/rin.json reports ${rjn} projects but PROJECTS has ${n}`);
  const listed = new Set(rj.entries.map((entry) => entry.href));
  const missing = buildPageIndex(root)
    .entries.map((entry) => entry.href)
    .filter((href) => !listed.has(href));
  if (missing.length) problems.push(`public/rin.json leaves out ${missing.join(", ")}`);
}

// The ClassBro card and page must give the dates of the homepage's tutoring line.
{
  const { PROJECTS } = await import("../lib/projects-data.js");
  const { TUTORING } = await import("../lib/career-data.js");
  const { CLASSBRO_DATA } = await import("../lib/demos/classbro-data.js");
  const { formatMonth } = await import("../lib/career-format.js");
  const { id, start, end } = TUTORING;
  const dates = (locale, now) =>
    `${formatMonth(start, locale)} – ${end ? formatMonth(end, locale) : now}`;
  const en = dates("en-AU", "Present");
  const zh = dates("zh-Hans", "至今");
  const card = PROJECTS.find((p) => p.id === id);
  const page = ["label", "status"].flatMap((k) => [
    [`lib/demos/classbro-data.js ${k}.en`, CLASSBRO_DATA[k].en, en],
    [`lib/demos/classbro-data.js ${k}.zh`, CLASSBRO_DATA[k].zh, zh],
  ]);
  for (const [where, says, want] of [
    [`lib/projects-data.js ${id}.period`, card.period, en],
    ...page,
  ])
    if (!says.includes(want))
      problems.push(`${where} says "${says}" but TUTORING in lib/career-data.js says "${want}"`);
  if (Boolean(card.current) === Boolean(end))
    problems.push(`lib/projects-data.js ${id}.current disagrees with TUTORING.end`);

  // The page's introduction writes the months out in full, and the Chinese has spaces in it.
  const long = (iso) =>
    new Date(`${iso}-01T00:00:00Z`).toLocaleDateString("en-AU", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const [intro] = CLASSBRO_DATA.intro.body;
  const longEn = end ? `from ${long(start)} to ${long(end)}` : `since ${long(start)}`;
  const longZh = end
    ? `${formatMonth(start, "zh-Hans")}至${formatMonth(end, "zh-Hans")}`
    : `从${formatMonth(start, "zh-Hans")}`;
  if (!intro.en.includes(longEn))
    problems.push(`lib/demos/classbro-data.js intro.en does not say "${longEn}"`);
  if (!intro.zh.replace(/\s/g, "").includes(longZh))
    problems.push(`lib/demos/classbro-data.js intro.zh does not say "${longZh}"`);
}

if (problems.length) {
  console.error(`Career content check failed (${problems.length}):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Career content check passed.");
