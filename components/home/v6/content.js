/**
 * Every word and number on V6, the English homepage, apart from the fixed
 * lines in V6Home.jsx. Dates and contact details come from lib/career-data.js,
 * quotes are checked against the testimonials, and counts come from the pages
 * they link to. The job titles and stories are written here, so a change to a job
 * belongs in both files. The build stops when a job is added, a stop's first month
 * moves, the current title changes or the tutoring gets other dates; other titles
 * and stories are not compared.
 * Runs only on the server: the homepage builds from it, and so do /llms.txt,
 * /index.md and `curl rin.contact`.
 */
import { getKeyCredentials, getProfile, getRoles, TUTORING } from "@/lib/career-data";
import { linePixels, lineWidth } from "@/lib/dotmatrix/font";
import { TESTIMONIALS } from "@/components/sections/TestimonialsSection";

const ORIGIN = 2023;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/** Months since January 2023, from "2026-03". */
const monthOf = (iso) => {
  const [y, m] = iso.split("-").map(Number);
  return (y - ORIGIN) * 12 + (m - 1);
};
const longMonth = (iso) => `${MONTH_NAMES[Number(iso.split("-")[1]) - 1]} ${iso.slice(0, 4)}`;
const shortMonth = (iso) =>
  `${MONTH_NAMES[Number(iso.split("-")[1]) - 1].slice(0, 3)} ${iso.slice(0, 4)}`;
const periodOf = (start, end) => `${shortMonth(start)} to ${end ? shortMonth(end) : "now"}`;

/**
 * The stops, oldest first. Each is headed by the question that job had to
 * answer, in two lines of up to 13 characters. `figure` and `unit` are what the
 * cat knocks out of the block, and the words in **bold** carry the evidence.
 */
const STOPS = [
  {
    ids: ["csiro"],
    short: "CSIRO",
    org: "CSIRO",
    title: "Data science consultant, master's capstone",
    chapter: ["Does El Niño", "move prices?"],
    figure: "Not clearly",
    unit: "no large effect in current data",
    line: "For my master's capstone, I led a team of five. We built time-series models of El Niño and commodity prices, and found that **current data does not support a large effect** on food prices.",
  },
  {
    ids: ["wehi"],
    short: "WEHI",
    org: "WEHI, medical research institute",
    title: "Research software, then open source contributions",
    chapter: ["Which cell", "is which?"],
    figure: "One sheet",
    unit: "from three lab files",
    line: "I led a three-person student team, and wrote the web app for a genomics tool. It merges **three kinds of lab file into one sample sheet**, which is how each reading is traced back to its cell.",
  },
  {
    ids: ["psyckitchen-product", "psyckitchen-ops", "psyckitchen-cloud"],
    short: "Psyckitchen",
    org: "Psyckitchen, startup",
    title: "AI product, operations and cloud",
    chapter: ["What do you", "ask an AI?"],
    figure: "Prompts",
    unit: "written and tested",
    line: "I took on three roles at this startup, in product, operations and cloud. In product, I **wrote and tested the prompts** for its AI features, including Echo, a companion chatbot prototype.",
  },
  {
    ids: ["unimelb-psychiatry"],
    short: "UniMelb",
    org: "University of Melbourne",
    fullOrg: "University of Melbourne, Department of Psychiatry",
    title: "Research assistant, digital mental health",
    chapter: ["How are you", "feeling?"],
    figure: "An app",
    unit: "that asks you",
    line: "Over three contracts, I was **the only developer of a clinical mood-tracking app**, with one side for patients and one for clinicians. I then handed it to a professional team.",
  },
  {
    ids: ["cbs"],
    short: "CBS",
    org: "Consumer and Business Services",
    fullOrg: "Consumer and Business Services, SA Attorney-General's Department",
    title: "Intelligence and coordination officer (ASO4)",
    chapter: ["Where do we", "inspect next?"],
    figure: "1,500+",
    unit: "licensed sites",
    line: "I added data analysis to a compliance team's work. I designed the inspection schedule for **more than 1,500 licensed tobacco and vape sites**, and answered at least 24 urgent ministerial and Cabinet requests, each within 72 hours.",
  },
  {
    ids: ["mapiva"],
    short: "Mapiva",
    org: "Mapiva, startup",
    title: "Co-founder and development lead",
    chapter: ["Can we", "build it?"],
    figure: "Alpha",
    unit: "a working build",
    line: "I co-founded a startup for finding people and events nearby, and led its development, with a small part-time team, from architecture to **a working alpha**. We paused it in October 2026.",
  },
  {
    ids: ["sapol"],
    short: "SAPOL",
    org: "South Australia Police",
    title: "Senior Data Analyst (ASO7)",
    chapter: ["Can a script", "check this?"],
    figure: "1,100+",
    unit: "API endpoints",
    line: "I lead data analysis for the Ethical and Professional Standards Branch, including its quarterly Use of Force report. I also built a Python client for its complaint system, covering **more than 1,100 API endpoints**, so records can be checked by script instead of by hand.",
  },
];

const SIGNAL = {
  page: "/projects/signal/",
  demo: "https://rnlkja--signal-api-api.modal.run",
  code: "https://github.com/rNLKJA/signal",
};
const DEGREES = ["Master of Data Science", "Bachelor of Science (Data Science)"];
/**
 * Part-time work beside the jobs. It has no stop and no question: the level draws it
 * as a line under the others with `name` on it, and `beside` says it in words for
 * the calm layout, print and screen readers. Its dates are TUTORING in lib/career-data.js.
 */
const TUTOR = {
  name: "ClassBro tutoring",
  org: "ClassBro",
  title: "Tutor, part-time",
  line: "I tutored university students one on one in programming, databases, statistics and machine learning.",
  beside:
    "Alongside these jobs, I **tutored university students one on one** through ClassBro from September 2024 to October 2026, in programming, databases, statistics and machine learning.",
};
const LANGUAGES = "English (full professional) and Mandarin (native)";
const TOOLS = "Python, SQL and Power BI";

/**
 * Word for word from the testimonials, cut only at sentence breaks. `lead` is
 * set small above the sentence that is set large.
 */
const QUOTES = [
  {
    name: "Dr Vassili Kitsios",
    who: "Climate AI and machine learning researcher, CSIRO, on my master's capstone",
    lead: "He is a very competent programmer, project manager and communicator.",
    said: "I would highly recommend him for any data science role.",
  },
  {
    name: "Jalal Hobbs",
    who: "Software Engineer, on our work at Consumer and Business Services",
    said: "He's direct, thoughtful and has a sharp eye for what's really going on in a problem.",
  },
  {
    name: "Rowland Mosbergen",
    who: "Data, AI and digital transformation leader, who supervised my project at WEHI",
    said: "He is highly collaborative, has a high tolerance for ambiguity and complexity, and is highly adaptable.",
  },
];
for (const { name, lead, said } of QUOTES) {
  const source = TESTIMONIALS.find((t) => t.name === name);
  for (const words of [lead, said])
    if (words && !source?.quote.includes(words))
      throw new Error(`V6 homepage: not in the testimonials: ${words}`);
}

/** The month each stop starts, counted from January 2023, as drawn in JUMPS in scripts/run.js. */
const DRAWN_AT = [1, 13, 17, 19, 24, 31, 38];
/** The current job: `title` as this page writes it, `role` as lib/career-data.js does. */
const CURRENT = {
  id: "sapol",
  title: "Senior Data Analyst (ASO7)",
  role: "ASO7 Senior Data Analyst",
};

/** Has lib/career-data.js moved on without this page? Then stop the build and say where. */
function fitsTheRecord(stops, roles, profile) {
  const wrong = [];
  const told = STOPS.flatMap((s) => s.ids);
  for (const { id } of roles) if (!told.includes(id)) wrong.push(`the role "${id}" has no stop`);
  if (stops.map((s) => s.from).join() !== DRAWN_AT.join())
    wrong.push(
      `the stops start in months ${stops.map((s) => s.from).join()}, but the level is drawn for ${DRAWN_AT.join()} (JUMPS in scripts/run.js)`
    );
  const current = roles.filter((r) => !r.end);
  if (current.length !== 1 || current[0].id !== CURRENT.id || current[0].role !== CURRENT.role)
    wrong.push(`the current job is no longer only "${CURRENT.role}"`);
  if (profile.openTo.length !== 3 || profile.openTo[2] !== "Adelaide or remote in Australia")
    wrong.push(
      "openTo changed: update the facts here and the last screen in V6Home.jsx, which name the place"
    );
  const tutored = TUTORING.end
    ? `from ${longMonth(TUTORING.start)} to ${longMonth(TUTORING.end)}`
    : `since ${longMonth(TUTORING.start)}`;
  if (!TUTOR.beside.includes(tutored))
    wrong.push(`TUTOR.beside no longer says "${tutored}" (check the tense of TUTOR.line too)`);
  if (wrong.length)
    throw new Error(
      `V6 homepage: components/home/v6/content.js needs an update:\n- ${wrong.join("\n- ")}`
    );
}

/**
 * @param {{ projects: number, demos: number, skills: number, coursework: number, writing: number }} counts
 * @param {Date} now the career level ends in this month
 */
export function buildV6(counts, now = new Date()) {
  const profile = getProfile("en-AU");
  const roles = getRoles("en-AU");
  const role = (id) => {
    const found = roles.find((r) => r.id === id);
    if (!found) throw new Error(`V6 homepage: no role "${id}" in lib/career-data.js`);
    return found;
  };
  const months = (now.getFullYear() - ORIGIN) * 12 + now.getMonth() + 1;

  // One lit block per month in each lane. "side" is the part-time line under them.
  const lit = {
    research: new Set(),
    engineering: new Set(),
    government: new Set(),
    side: new Set(),
  };
  for (const r of [...roles, { ...TUTORING, track: "side" }])
    for (let m = monthOf(r.start); m <= Math.min(r.end ? monthOf(r.end) : months, months - 1); m++)
      lit[r.track].add(m);
  const lanes = Object.fromEntries(
    Object.entries(lit).map(([track, set]) => [track, [...set].sort((a, b) => a - b)])
  );

  const stops = STOPS.map((s) => {
    const held = s.ids.map(role);
    const start = held.map((r) => r.start).sort()[0];
    const end = held.some((r) => !r.end)
      ? null
      : held
          .map((r) => r.end)
          .sort()
          .at(-1);
    return {
      ...s,
      fullOrg: s.fullOrg ?? s.org,
      track: held[0].track,
      from: monthOf(start),
      period: periodOf(start, end),
      // The two read out as one: "One sheet from three lab files", but "Alpha, a working build".
      said: `${s.figure}${/^(from|that) /.test(s.unit) || /\d/.test(s.figure) ? "" : ","} ${s.unit}`,
    };
  });

  fitsTheRecord(stops, roles, profile);

  // The stops and the part-time work in one list, newest first, for the plain text versions.
  const tutor = {
    ...TUTOR,
    fullOrg: TUTOR.org,
    from: monthOf(TUTORING.start),
    period: periodOf(TUTORING.start, TUTORING.end),
  };
  const jobs = [...stops, tutor].sort((a, b) => b.from - a.from);

  // The letters and years the level draws, from the site's Bitcount glyph table.
  const years = Array.from({ length: Math.ceil(months / 12) }, (_, i) => String(ORIGIN + i));
  const glyphs = Object.fromEntries(
    ["Rin", "Huang", "Signal", "Hire", "me", ...years].map((word) => [
      word,
      {
        w: lineWidth(word),
        dots: linePixels(word).map((p) => (Array.isArray(p) ? p : [p.x, p.y])),
      },
    ])
  );

  const since = longMonth(role("sapol").start);
  const facts = [
    { what: "Now", value: `${CURRENT.title}, South Australia Police, since ${since}` },
    { what: "Open to", value: `${profile.openTo[0]}, and work in ${profile.openTo[1]}` },
    { what: "Where", value: "Adelaide, and open to roles here or remote in Australia" },
    { what: "Degrees", value: `${DEGREES.join(" and ")}, University of Melbourne` },
    { what: "Tools", value: TOOLS.replace("Power BI", "Power\u00a0BI") },
    { what: "Languages", value: LANGUAGES },
    { what: "Contact", value: profile.email, href: `mailto:${profile.email}` },
    { what: "Résumé", value: "Read it, or save it as a PDF", href: "/resume/" },
  ];
  const score = [
    {
      n: counts.projects,
      what: "projects",
      more: `${counts.demos} have a live demo you can open`,
      href: "/projects/",
    },
    { n: counts.skills, what: "skills", more: "each linked to its evidence", href: "/skills/" },
    {
      n: counts.coursework,
      what: "coursework labs",
      more: "university work and practice tasks, rebuilt so you can play with them",
      href: "/projects/coursework/",
    },
    {
      n: counts.writing,
      what: "essays",
      more: "on data, AI and the work around them",
      href: "/blog/",
    },
  ];

  // What an AI should be able to read in one request. Only the credentials a
  // hirer asks for first: the résumé page has the full list.
  const credentials = getKeyCredentials("en-AU").filter(
    (c) => !/VETASSESS|IELTS|NAATI/.test(c.name)
  );
  const markdown = `# Rin Huang (${profile.nameZh})

> ${profile.headline}, in Adelaide. Outside that job, Rin makes Signal, an AI governance product.

## Key facts

- Full name: ${profile.name}
- Current role: ${CURRENT.title} at South Australia Police, since ${since}. Leads data analysis for the Ethical and Professional Standards Branch.
- Based in: ${profile.location}
- Open to: ${profile.openTo.join(", ")}
- Main tools: ${TOOLS}
- Languages: ${LANGUAGES}
- Contact: ${profile.email} · ${profile.linkedin} · ${profile.github}

## Strongest evidence

- AI governance: Signal, Rin's own product, built on public open data and live now. It is an AI governance layer for government data. Asked about a crime trend, it checks every figure in the AI's answer against the computed numbers. It keeps tamper-evident, hash-chained audit logs, and generates the records the Australian Government (DTA) AI policy asks for, with an EU AI Act risk tier on every decision. [Case study](https://rin.contact${SIGNAL.page}), [live demo](${SIGNAL.demo}), [code](${SIGNAL.code}).
- Regulation: added data analysis to a compliance team, designed the inspection schedule for more than 1,500 licensed tobacco and vape sites, and answered at least 24 urgent ministerial and Cabinet requests, each within 72 hours (Consumer and Business Services, 2025 to 2026).
- Police analytics: leads the branch's data analysis, including its quarterly Use of Force report, and built a Python client and web console covering more than 1,100 endpoints of its complaint-management system, so records can be checked by script instead of by hand (South Australia Police, 2026).
- Clinical software: the only developer of a mood-tracking app with a patient side and a clinician side, handed to a professional team (University of Melbourne, 2024 to 2026).
- Leading people: led a five-person capstone team with CSIRO, a three-person student team at WEHI, and a small part-time team at Mapiva.

## Career, newest first, in Rin's words

${jobs
  .map((s) => `- ${s.period}: ${s.title}, ${s.fullOrg}. ${s.line.replaceAll("**", "")}`)
  .join("\n")}

## Education and credentials

- ${DEGREES[0]}, University of Melbourne, completed 2024
- ${DEGREES[1]}, University of Melbourne, completed 2022
${credentials.map((c) => `- ${c.name}: ${c.note}`).join("\n")}

## What people say

${QUOTES.map(
  (q) =>
    `- "${[q.lead, q.said].filter(Boolean).join(" ")}" ${q.name}, ${q.who
      .replace(/\bmy\b/g, "Rin's")
      .replace("our work", "their work")}`
).join("\n")}

## Where to look next

- [Résumé](https://rin.contact/resume/): a short summary you can save as a PDF
- [Career](https://rin.contact/career/): the main roles and the tutoring, with dates and evidence
- [Projects](https://rin.contact/projects/): ${counts.projects}, of which ${counts.demos} have a live demo
- [Skills](https://rin.contact/skills/): ${counts.skills}, each linked to its evidence
- [Writing](https://rin.contact/blog/): ${counts.writing} essays
`;

  return {
    signal: SIGNAL,
    stops: stops.map(({ chapter, title, org, period, line }) => ({
      chapter,
      title,
      org,
      period,
      line,
    })),
    beside: TUTOR.beside,
    jobs: jobs.map(({ title, org, period }) => ({ title, org, period })),
    facts,
    quotes: QUOTES.map((q) => ({ ...q, lead: q.lead ?? null })),
    score,
    markdown,
    email: profile.email,
    linkedin: profile.linkedin,
    github: profile.github,
    // What the scripts draw from.
    level: {
      origin: ORIGIN,
      months,
      lanes,
      stops: stops.map(({ short, track, from, figure, unit, said }) => ({
        short,
        track,
        from,
        figure,
        unit,
        said,
      })),
      side: { name: TUTOR.name, from: tutor.from, to: lanes.side.at(-1) },
      glyphs,
    },
  };
}
