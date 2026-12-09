/**
 * Dynamic sitemap for rin.contact — v5.22.1
 * Excludes all pages with <meta name="robots" content="noindex">
 */

import { KNOWLEDGE_NOTES, noteHref } from "@/lib/knowledge-notes";
import { getAllPosts } from "@/lib/posts";

const BASE_URL = "https://rin.contact";

// ── Image sitemap (Google Image Search) ───────────────────────────────────────
const IMAGES = [
  {
    loc: `${BASE_URL}/images/meta-image.png`,
    title: "Rin Huang — Portfolio",
    caption: "Senior Data Analyst & Research Software Engineer, Adelaide, Australia",
    license: BASE_URL,
  },
  // Blog post cover images
  {
    loc: `${BASE_URL}/images/blog/coursework-audit/cover.webp`,
    title: "Coursework Audit: How the Data Science Degree Evolved",
    caption: "Blog post cover featuring NYC taxi dataset analysis",
    license: BASE_URL,
  },
  // Career organization logos
  {
    loc: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Coat_of_arms_of_the_South_Australia_Police.svg",
    title: "South Australia Police",
    caption:
      "ASO7 Senior Data Analyst, Ethical and Professional Standards Branch, SA Police, since Mar 2026",
    license: "https://www.police.sa.gov.au",
  },
  {
    loc: "https://media.licdn.com/dms/image/v2/C560BAQEbZveHn7HVCQ/company-logo_200_200/company-logo_200_200/0/1630651674988/attorney_generals_logo?e=2147483647&v=beta&t=V5cMKtM1QRUW0fqwpysEvD4iHxPO5FmaPoXIJpNQs5c",
    title: "CBS — Attorney-General's Department SA",
    caption: "ASO4 Intelligence & Coordination Officer, Jan 2025–Mar 2026",
    license: "https://www.agd.sa.gov.au",
  },
  {
    loc: "https://yt3.googleusercontent.com/wD1YaCDSytQDbDcSAkR21j8IQTl9lyC6LDr3p5ZC2yGX-RzU1ayGmn6swOS_LLzMKpvyA--UJQY=s176-c-k-c0x00ffffff-no-rj-mo",
    title: "University of Melbourne",
    caption:
      "Master of Data Science, Bachelor of Science (Data Science), RA.1 Research Assistant (digital mental health), STEM Mentor",
    license: "https://www.unimelb.edu.au",
  },
  {
    loc: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjRIgIQHaq6ZhUDwJUqfFa5xZJ9Tn5f6YLBA&s",
    title: "WEHI — Biomedical Research",
    caption: "Research Software Engineer, Feb–Jul 2024",
    license: "https://www.wehi.edu.au",
  },
  {
    loc: "https://upload.wikimedia.org/wikipedia/en/thumb/9/92/CSIRO_Logo.svg/120px-CSIRO_Logo.svg.png",
    title: "CSIRO",
    caption: "Data Science Industrial Consultant, Feb–Nov 2023",
    license: "https://www.csiro.au",
  },
  {
    loc: "https://media.licdn.com/dms/image/v2/C560BAQHbsXv7y0802A/company-logo_200_200/company-logo_200_200/0/1630627937392/trinityunimelb_logo?e=2147483647&v=beta&t=L-l1ISC0casA8uKqb1QYyFZWMyfe9n8A_tuT_MyOG_c",
    title: "Trinity College, Unimelb",
    caption: "Foundation Studies Programme, 2018–2019",
    license: "https://www.trinity.unimelb.edu.au",
  },
];

// ── Core pages ────────────────────────────────────────────────────────────────
const CORE = [
  { path: "/", priority: 1.0, freq: "weekly", hreflang: true },
  { path: "/career", priority: 0.9, freq: "monthly" },
  { path: "/strategic", priority: 0.9, freq: "monthly" },
  { path: "/projects", priority: 0.9, freq: "monthly" },
  { path: "/projects/signal", priority: 0.8, freq: "monthly" },
  { path: "/projects/order-system", priority: 0.7, freq: "monthly" },
  { path: "/projects/moodist", priority: 0.7, freq: "monthly" },
  { path: "/projects/wehi-genomics", priority: 0.7, freq: "monthly" },
  { path: "/projects/virtual-internships", priority: 0.5, freq: "monthly" },
  // Concept demos on synthetic data for employer, startup and client work.
  { path: "/projects/order-system-sandbox", priority: 0.6, freq: "monthly" },
  { path: "/projects/professional-standards-reporting", priority: 0.7, freq: "monthly" },
  // English-only case study, so it stays out of ZH_COVERED.
  { path: "/projects/epsb-data-leadership", priority: 0.7, freq: "monthly" },
  { path: "/projects/map-first-discovery", priority: 0.7, freq: "monthly" },
  { path: "/projects/regulatory-analytics-map", priority: 0.7, freq: "monthly" },
  { path: "/projects/hex-micro-course", priority: 0.6, freq: "monthly" },
  { path: "/projects/teaching", priority: 0.5, freq: "monthly" },
  { path: "/projects/psyckitchen-echo", priority: 0.6, freq: "monthly" },
  { path: "/projects/outlook-daily-summary", priority: 0.5, freq: "monthly" },
  { path: "/projects/coursework", priority: 0.8, freq: "monthly" },
  { path: "/projects/ethical-standing", priority: 0.7, freq: "monthly" },
  { path: "/skills", priority: 0.8, freq: "monthly" },
  { path: "/about", priority: 0.8, freq: "monthly" },
  { path: "/lab", priority: 0.8, freq: "monthly" },
  { path: "/resume", priority: 0.9, freq: "monthly" },
  { path: "/cv", priority: 0.8, freq: "monthly" },
  { path: "/hire-me", priority: 0.7, freq: "monthly" },
  { path: "/tools/card", priority: 0.7, freq: "monthly" },
  { path: "/blog", priority: 0.8, freq: "weekly" },
  { path: "/fun/art", priority: 0.4, freq: "monthly" },
];

// ── zh-Hans pages (Tier 1 translations) ───────────────────────────────────────
const ZH_PAGES = [
  { path: "/", priority: 1.0, freq: "weekly" },
  { path: "/about", priority: 0.8, freq: "monthly" },
  { path: "/resume", priority: 0.9, freq: "monthly" },
  { path: "/hire-me", priority: 0.7, freq: "monthly" },
];

// ── Section index pages ───────────────────────────────────────────────────────
// No /knowledge: it redirects to the Knowledge tab of /skills, and /skills is
// listed above (its canonical URL leaves out ?tab).
const INDEXES = [
  { path: "/ds", priority: 0.6, freq: "monthly" },
  { path: "/info", priority: 0.5, freq: "monthly" },
  { path: "/tools", priority: 0.5, freq: "monthly" },
  { path: "/fun", priority: 0.4, freq: "monthly" },
];

// ── Knowledge topic pages (thorough, indexable explainers) ────────────────────
const KNOWLEDGE = [
  { path: "/knowledge/natural-language-processing", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/linear-algebra", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/probability", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/statistics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/calculus-optimisation", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/statistical-machine-learning", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/linear-statistical-models", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/database-systems", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/bayesian-statistics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/artificial-intelligence", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/pca-dimensionality-reduction", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/clustering", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/web-information-technology", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/operations-research", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/cluster-cloud-computing", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/elements-of-data-processing", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/statistical-modelling", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/applied-data-science", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/computational-statistics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/advanced-database-systems", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/science-communication", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/business-intelligence-dashboards", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/geospatial-analysis", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/data-science-mentoring", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/intelligence-analysis", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/data-governance", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/time-series-analysis", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/anomaly-detection", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/edtech-digital-learning", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/causal-inference", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/data-visualisation", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/deep-learning", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/network-graph-analysis", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/feature-engineering", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/reproducibility", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/sampling-survey-methodology", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/sql-querying-data", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/reinforcement-learning", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/ensemble-methods", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/model-evaluation", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/mlops-monitoring", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/explainable-ai", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/fairness-bias", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/recommender-systems", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/differential-privacy", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/survival-analysis", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/information-retrieval", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/large-language-models", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/topic-modelling", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/knowledge-graphs", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/ai-agents", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/spatial-statistics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/streaming-analytics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/conformal-prediction", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/causal-discovery", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/data-architecture", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/kalman-filter", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/active-semi-supervised-learning", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/statistical-process-control", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/extreme-value-theory", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/hierarchical-models", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/optimisation-methods", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/gaussian-processes", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/robust-statistics", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/quantile-regression", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/graph-neural-networks", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/probabilistic-graphical-models", priority: 0.6, freq: "monthly" },
  { path: "/knowledge/federated-learning", priority: 0.6, freq: "monthly" },
];

// ── Knowledge concept notes (lib/knowledge-notes.js), bilingual ───────────────
const NOTES = KNOWLEDGE_NOTES.filter((n) => n.status === "live").map((n) => ({
  path: noteHref(n.slug),
  priority: 0.5,
  freq: "monthly",
}));

// ── Info sub-pages (all indexable — no noindex meta) ──────────────────────────
const INFO = [
  { path: "/info/now", priority: 0.6, freq: "weekly" },
  { path: "/info/accessibility", priority: 0.6, freq: "monthly" },
  { path: "/info/uses", priority: 0.5, freq: "monthly" },
  { path: "/info/api", priority: 0.5, freq: "monthly" },
  { path: "/info/roadmap", priority: 0.5, freq: "monthly" },
  { path: "/info/changelog", priority: 0.4, freq: "monthly" },
  { path: "/info/history", priority: 0.4, freq: "monthly" },
  { path: "/info/colophon", priority: 0.4, freq: "monthly" },
  { path: "/info/references", priority: 0.4, freq: "monthly" },
  { path: "/info/thank-you", priority: 0.4, freq: "monthly" },
  { path: "/info/site-map", priority: 0.3, freq: "monthly" },
  { path: "/info/manifest", priority: 0.3, freq: "yearly" },
];

// ── zh-Hans coverage ──────────────────────────────────────────────────────────
// Mirrors i18n progress so crawlers index the /zh-Hans/ URL with hreflang
// alternates. Knowledge pages still awaiting a zh content module are excluded
// below — as each is translated, delete its slug from NOT_ZH_KNOWLEDGE.
const NOT_ZH_KNOWLEDGE = new Set([]);

// Every /info/* page and the listed /knowledge/* articles have full zh-Hans
// content; /cv, /projects/signal, /projects/order-system, /projects/moodist,
// /projects/wehi-genomics, /projects/virtual-internships, /projects/psyckitchen-echo,
// the concept demo pages, /projects/coursework, /skills and /tools/card are
// bilingual. /blog has zh-Hans chrome; its posts are added per slug in
// generateSitemap().
const ZH_COVERED = [
  ...ZH_PAGES,
  { path: "/blog", priority: 0.8, freq: "weekly" },
  { path: "/cv", priority: 0.8, freq: "monthly" },
  { path: "/projects/signal", priority: 0.8, freq: "monthly" },
  { path: "/projects/order-system", priority: 0.7, freq: "monthly" },
  { path: "/projects/moodist", priority: 0.7, freq: "monthly" },
  { path: "/projects/wehi-genomics", priority: 0.7, freq: "monthly" },
  { path: "/projects/virtual-internships", priority: 0.5, freq: "monthly" },
  // Concept demos on synthetic data for employer, startup and client work.
  { path: "/projects/order-system-sandbox", priority: 0.6, freq: "monthly" },
  { path: "/projects/professional-standards-reporting", priority: 0.7, freq: "monthly" },
  { path: "/projects/map-first-discovery", priority: 0.7, freq: "monthly" },
  { path: "/projects/regulatory-analytics-map", priority: 0.7, freq: "monthly" },
  { path: "/projects/hex-micro-course", priority: 0.6, freq: "monthly" },
  { path: "/projects/teaching", priority: 0.5, freq: "monthly" },
  { path: "/projects/psyckitchen-echo", priority: 0.6, freq: "monthly" },
  { path: "/projects/outlook-daily-summary", priority: 0.5, freq: "monthly" },
  { path: "/projects/coursework", priority: 0.8, freq: "monthly" },
  { path: "/projects/ethical-standing", priority: 0.7, freq: "monthly" },
  { path: "/skills", priority: 0.8, freq: "monthly" },
  { path: "/tools/card", priority: 0.7, freq: "monthly" },
  { path: "/info", priority: 0.5, freq: "monthly" },
  { path: "/fun/art", priority: 0.4, freq: "monthly" },
  ...INFO,
  ...KNOWLEDGE.filter((p) => !NOT_ZH_KNOWLEDGE.has(p.path)),
  ...NOTES,
];
const ZH_PATHS = new Set(ZH_COVERED.map((p) => p.path));

// ── XML helpers ────────────────────────────────────────────────────────────────
function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function imageXml(img) {
  return [
    "    <image:image>",
    `      <image:loc>${esc(img.loc)}</image:loc>`,
    `      <image:title>${esc(img.title)}</image:title>`,
    `      <image:caption>${esc(img.caption)}</image:caption>`,
    `      <image:license>${esc(img.license)}</image:license>`,
    "    </image:image>",
  ].join("\n");
}

// The site is trailingSlash:true, so the canonical URL for every page ends with
// a "/". Emit that form here so crawlers index the real URL instead of following
// a 308 redirect from the slash-less variant.
function withTrailingSlash(path) {
  return path.endsWith("/") ? path : `${path}/`;
}

function absolute(path) {
  return `${BASE_URL}${withTrailingSlash(path)}`;
}

// hreflang must be reciprocal: the English and the /zh-Hans/ entry of a page
// both list the same set of alternates.
function alternates(path) {
  return [
    `    <xhtml:link rel="alternate" hreflang="en-AU" href="${absolute(path)}"/>`,
    `    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${absolute(`/zh-Hans${path}`)}"/>`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(path)}"/>`,
  ].join("\n");
}

// An English entry carries alternates when the page also has zh-Hans content.
function enUrlXml(page, today) {
  return urlXml(page, today, ZH_PATHS.has(page.path) ? alternates(page.path) : "");
}

function urlXml({ path, priority, freq }, today, extra = "") {
  return [
    "  <url>",
    `    <loc>${absolute(path)}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    `    <changefreq>${freq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    extra,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

// ── Generate ───────────────────────────────────────────────────────────────────
async function generateSitemap() {
  const today = new Date().toISOString().split("T")[0];

  const imageExtra = IMAGES.map(imageXml).join("\n");

  // Every post is built in both locales: the /zh-Hans/ version is the English
  // post in the zh-Hans chrome. List both, each carrying the reciprocal alternates.
  const posts = await getAllPosts();
  const blogPosts = posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.7, freq: "monthly" }));
  const blogPostUrls = blogPosts.map((p) => urlXml(p, today, alternates(p.path)));
  const zhBlogPostUrls = blogPosts.map(({ path, priority, freq }) =>
    urlXml({ path: `/zh-Hans${path}`, priority, freq }, today, alternates(path))
  );

  const urls = [
    // Homepage with hreflang + image sitemap
    urlXml(
      { path: "/", priority: 1.0, freq: "weekly" },
      today,
      [alternates("/"), imageExtra].join("\n")
    ),
    // Core pages
    ...CORE.filter((p) => p.path !== "/").map((p) => enUrlXml(p, today)),
    // Section indexes
    ...INDEXES.map((p) => enUrlXml(p, today)),
    // Info sub-pages
    ...INFO.map((p) => enUrlXml(p, today)),
    // Knowledge topic pages
    ...KNOWLEDGE.map((p) => enUrlXml(p, today)),
    // Knowledge concept notes
    ...NOTES.map((p) => enUrlXml(p, today)),
    // Blog posts
    ...blogPostUrls,
    // zh-Hans pages
    ...ZH_COVERED.map(({ path, priority, freq }) =>
      urlXml({ path: `/zh-Hans${path}`, priority, freq }, today, alternates(path))
    ),
    // zh-Hans blog posts
    ...zhBlogPostUrls,
  ].join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urls,
    "</urlset>",
    "",
  ].join("\n");
}

// ── Next.js handler ────────────────────────────────────────────────────────────
export default function Sitemap() {
  return null;
}

export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=43200");
  res.write(await generateSitemap());
  res.end();
  return { props: {} };
}
