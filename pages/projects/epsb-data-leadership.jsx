/**
 * /projects/epsb-data-leadership: a case study of how Rin leads data work in
 * the Ethical and Professional Standards Branch of South Australia Police
 * without formal line authority. Written as evidence for manager-level
 * applications. It shares the 'sapol-epsb' card, cover and OG image with
 * /projects/professional-standards-reporting, which covers the reporting side.
 *
 * Copy lives in lib/demos/epsb-data-leadership-data.js. It is English only for
 * now, so every locale falls back to en and the zh route marks the body as
 * English. The page names no internal system and uses only the figures listed
 * at the top of the copy file.
 */
import Head from "next/head";
import Link from "next/link";
import SeoHead from "@/components/seo/SeoHead";
import ArchFrame from "@/components/covers/ArchFrame";
import { useI18n } from "@/contexts/I18nContext";
import { projectBreadcrumb } from "@/lib/project-breadcrumb";
import { COPY } from "@/lib/demos/epsb-data-leadership-data";

const BASE = "https://rin.contact";
const PATH = "/projects/epsb-data-leadership";
// The OG image renderer only loads Latin fonts, so the share card stays in English.
const OG_TITLE = "Leading without authority";
const OG_SUBTITLE = "Data leadership at SAPOL EPSB";

const META = "text-[10px] tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A]";
const BODY = "text-[15px] text-[#3D3D3D] dark:text-[#9A9A9A] leading-relaxed";
const H2 =
  "text-xl md:text-2xl font-semibold tracking-tight text-[#1A1A1A] dark:text-[#EEEEEE] flex items-baseline gap-3";
const OUTLINE_BTN =
  "inline-flex items-center gap-2 min-h-[40px] border border-[#E0E0E0] dark:border-[#3D3D3D] px-4 text-xs tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] rounded-full hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors duration-200 motion-reduce:transition-none";
const SOLID_BTN =
  "inline-flex items-center gap-2 min-h-[40px] rounded-full px-5 text-xs tracking-widest uppercase bg-[#1A1A1A] text-white dark:bg-[#EEEEEE] dark:text-black hover:bg-[#CC0000] dark:hover:bg-[#FF3C3C] transition-colors duration-200 motion-reduce:transition-none";

function Notice({ children, className = "" }) {
  return (
    <p
      role="note"
      className={`max-w-[680px] border-l-2 border-[#CC0000] dark:border-[#FF3C3C] pl-4 text-sm text-[#3D3D3D] dark:text-[#9A9A9A] leading-relaxed ${className}`}
    >
      {children}
    </p>
  );
}

function SectionTitle({ n, children, id }) {
  return (
    <h2 id={id} className={`${H2} mb-5`}>
      <span className="font-mono text-xs text-[#CC0000] dark:text-[#FF3C3C]" aria-hidden="true">
        {String(n).padStart(2, "0")}
      </span>
      {children}
    </h2>
  );
}

function Paragraphs({ items, L }) {
  return (
    <div className={`max-w-[680px] space-y-4 ${BODY}`}>
      {items.map((p, i) => (
        <p key={i}>{L(p)}</p>
      ))}
    </div>
  );
}

export default function EpsbDataLeadershipPage() {
  const { t, locale = "en-AU" } = useI18n();
  // English only for now: every string falls back to en.
  const L = (o) => o.en;
  const isZh = locale === "zh-Hans";

  const pageUrl = `${BASE}${PATH}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${OG_TITLE}: ${L(COPY.fullName)}`,
        description: L(COPY.metaDescription),
        url: pageUrl,
        inLanguage: "en-AU",
        author: { "@type": "Person", name: "Sunchuangyu (Rin) Huang", url: BASE },
      },
      projectBreadcrumb({ t, locale, path: PATH, name: OG_TITLE }),
    ],
  };

  return (
    <>
      <SeoHead
        title={L(COPY.metaTitle)}
        description={L(COPY.metaDescription)}
        path={PATH}
        ogType="article"
        ogTitle="Leading without authority · Rin Huang"
        ogImage={{
          title: OG_TITLE,
          subtitle: OG_SUBTITLE,
          section: "projects",
          project: "sapol-epsb",
        }}
        locale={locale}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div
        className="max-w-[960px] mx-auto px-6 md:px-12 py-16 md:py-24"
        lang={isZh ? "en" : undefined}
      >
        <Link
          href="/projects"
          className="inline-block text-[10px] tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] hover:text-black dark:hover:text-white transition-colors mb-8"
        >
          ← {L(COPY.back)}
        </Link>

        {/* Hero */}
        <header className="mb-16 md:mb-20">
          <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,260px)] md:gap-12 md:items-start">
            <div className="min-w-0">
              <p className="text-[10px] tracking-widest uppercase text-[#CC0000] dark:text-[#FF3C3C] font-mono mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF3C3C]" aria-hidden="true" />
                {L(COPY.label)}
              </p>
              <h1 className="mb-6">
                <span className="block font-display text-5xl sm:text-6xl lg:text-7xl leading-none tracking-tight text-[#1A1A1A] dark:text-[#EEEEEE]">
                  {L(COPY.title)}
                </span>
                <span className="mt-3 block font-mono text-xs md:text-sm tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A]">
                  {L(COPY.fullName)}
                </span>
              </h1>
              <p className="max-w-[680px] text-lg md:text-2xl font-light text-[#3D3D3D] dark:text-[#CCCCCC] leading-snug mb-6">
                {L(COPY.tagline)}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <p className="inline-flex items-center gap-2 border border-[#E0E0E0] dark:border-[#3D3D3D] rounded-full px-3 py-1.5 text-xs text-[#3D3D3D] dark:text-[#9A9A9A]">
                  <span
                    className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#1A1A1A] dark:bg-[#EEEEEE]"
                    aria-hidden="true"
                  />
                  {L(COPY.status)}
                </p>
                <a
                  href="#cases"
                  className="text-xs tracking-widest uppercase text-[#1A1A1A] dark:text-[#EEEEEE] underline underline-offset-4 decoration-[#BDBDBD] hover:decoration-current"
                >
                  {L(COPY.jump)} ↓
                </a>
              </div>
            </div>
            <ArchFrame
              id="sapol-epsb"
              className="mt-10 md:mt-0 w-full max-w-[300px] mx-auto md:mx-0"
            />
          </div>

          <Notice className="mt-8">{L(COPY.notice)}</Notice>
        </header>

        {/* 01 The position */}
        <section className="mb-16" aria-labelledby="lead-position">
          <SectionTitle n={1} id="lead-position">
            {L(COPY.position.title)}
          </SectionTitle>
          <Paragraphs items={COPY.position.body} L={L} />
        </section>

        {/* 02 Approach */}
        <section className="mb-16" aria-labelledby="lead-approach">
          <SectionTitle n={2} id="lead-approach">
            {L(COPY.approach.title)}
          </SectionTitle>
          <ol className="grid sm:grid-cols-2 gap-px bg-[#F0F0F0] dark:bg-[#3D3D3D] border border-[#F0F0F0] dark:border-[#3D3D3D] rounded-lg overflow-hidden">
            {COPY.approach.items.map((s, i) => (
              <li key={i} className="bg-white dark:bg-[#0A0A0A] p-5 md:p-6">
                <p className="font-display text-3xl leading-none text-[#1A1A1A] dark:text-[#EEEEEE] mb-4">
                  {i + 1}
                </p>
                <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-[#EEEEEE] mb-2">
                  {L(s.title)}
                </h3>
                <p className="text-sm text-[#3D3D3D] dark:text-[#9A9A9A] leading-relaxed">
                  {L(s.body)}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 03 Three cases */}
        <section className="mb-16 scroll-mt-24" id="cases" aria-labelledby="lead-cases">
          <SectionTitle n={3} id="lead-cases">
            {L(COPY.cases.title)}
          </SectionTitle>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-px mb-10 border border-[#F0F0F0] dark:border-[#3D3D3D] bg-[#F0F0F0] dark:bg-[#3D3D3D] rounded-lg overflow-hidden">
            {COPY.cases.glance.map((m) => (
              <div
                key={m.value.en}
                className="bg-white dark:bg-[#0A0A0A] px-4 py-5 flex flex-col min-w-0"
              >
                <dt className="order-2 text-sm text-[#3D3D3D] dark:text-[#9A9A9A] leading-snug">
                  {L(m.label)}
                </dt>
                <dd className="order-1 font-display text-2xl sm:text-3xl leading-none text-[#1A1A1A] dark:text-[#EEEEEE] mb-3 break-words">
                  {L(m.value)}
                </dd>
              </div>
            ))}
          </dl>
          <div className="space-y-10">
            {COPY.cases.items.map((c, i) => (
              <article
                key={c.id}
                aria-labelledby={`case-${c.id}`}
                className="border-t border-[#F0F0F0] dark:border-[#3D3D3D] pt-6"
              >
                <h3
                  id={`case-${c.id}`}
                  className="text-lg font-semibold text-[#1A1A1A] dark:text-[#EEEEEE] mb-4 flex items-baseline gap-3"
                >
                  <span className="font-mono text-xs text-[#6B6B6B] dark:text-[#9A9A9A]">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {L(c.title)}
                </h3>
                <dl className="max-w-[680px] space-y-4">
                  {c.rows.map(({ k, v }) => (
                    <div key={k.en}>
                      <dt className={`${META} mb-1`}>{L(k)}</dt>
                      <dd className={BODY}>{L(v)}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        {/* 04 Owning system change */}
        <section className="mb-16" aria-labelledby="lead-change">
          <SectionTitle n={4} id="lead-change">
            {L(COPY.change.title)}
          </SectionTitle>
          <p className={`${BODY} max-w-[680px] mb-5`}>{L(COPY.change.intro)}</p>
          <ol className="flex flex-wrap gap-1.5 mb-8" aria-label="Change cycle">
            {COPY.change.steps.map((s, i) => (
              <li
                key={s.en}
                className="border border-[#E0E0E0] dark:border-[#3D3D3D] px-2.5 py-0.5 text-xs text-[#3D3D3D] dark:text-[#9A9A9A] rounded-full"
              >
                <span className="font-mono text-[#6B6B6B] mr-1.5" aria-hidden="true">
                  {i + 1}
                </span>
                {L(s)}
              </li>
            ))}
          </ol>
          <Paragraphs items={COPY.change.body} L={L} />
        </section>

        {/* 05 Where things stand */}
        <section className="mb-16" aria-labelledby="lead-status">
          <SectionTitle n={5} id="lead-status">
            {L(COPY.standing.title)}
          </SectionTitle>
          <Paragraphs items={COPY.standing.body} L={L} />
          <p className={`${BODY} max-w-[680px] mt-6`}>
            {L(COPY.related)}{" "}
            <Link
              href="/projects/professional-standards-reporting"
              className="underline underline-offset-4 decoration-[#BDBDBD] hover:decoration-current text-[#1A1A1A] dark:text-[#EEEEEE]"
            >
              {L(COPY.relatedLink)} →
            </Link>
          </p>
        </section>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-[#F0F0F0] dark:border-[#3D3D3D]">
          <p className="max-w-[680px] text-sm text-[#6B6B6B] dark:text-[#9A9A9A] leading-relaxed mb-4">
            {L(COPY.footerNote)}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/#contact" className={SOLID_BTN}>
              {L(COPY.contact)} →
            </Link>
            <Link href="/projects" className={OUTLINE_BTN}>
              {L(COPY.back)}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
