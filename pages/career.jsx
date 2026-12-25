import Head from "next/head";
import dynamic from "next/dynamic";
import PageHero from "@/components/layout/PageHero";
import ReadingProgress from "@/components/blog/ReadingProgress";
import BackToTop from "@/components/ui/BackToTop";
import Link from "next/link";
import { useI18n } from "@/contexts/I18nContext";
import { assertCareerData } from "@/lib/career-check";
import { ogImageUrl, ogPath } from "@/lib/og";

const TimelineSection = dynamic(() => import("@/components/sections/TimelineSection"), {
  loading: () => <div className="min-h-[480px]" />,
});
// Needs today's month, so it renders on the client; the timeline below carries
// the same information in the static HTML.
const CareerInstrument = dynamic(() => import("@/components/sections/CareerInstrument"), {
  ssr: false,
  loading: () => <div className="min-h-[520px]" aria-hidden="true" />,
});
const MetroMapSection = dynamic(() => import("@/components/sections/MetroMapSection"), {
  loading: () => <div className="min-h-[360px]" />,
});

// Fails the build if the shared career data is malformed or a known-wrong claim
// creeps back in (see lib/career-check.js).
export function getStaticProps() {
  assertCareerData();
  return { props: {} };
}

export default function CareerPage() {
  const { t, locale = "en-AU" } = useI18n();
  return (
    <>
      <ReadingProgress />
      <BackToTop />
      <Head>
        <title>Career — Rin Huang · rin.contact</title>
        <meta
          name="description"
          content="Rin Huang's career timeline: ASO7 Senior Data Analyst at SA Police, with earlier roles at Mapiva (which he co-founded), CBS, the University of Melbourne, Psyckitchen, WEHI and CSIRO. Interactive career metro map across Government, Research and Engineering."
        />
        <link rel="canonical" href="https://rin.contact/career/" />
        <meta property="og:title" content="Career — Sunchuangyu (Rin) Huang" />
        <meta
          property="og:description"
          content="Since 2023 across Government, Research and Engineering. Nine roles, one startup co-founded. ASO7 @ SAPOL, Mapiva, CBS, Psyckitchen, WEHI, CSIRO."
        />
        <meta property="og:url" content="https://rin.contact/career/" />
        <meta property="og:type" content="website" />
        <meta
          property="og:image"
          content={ogImageUrl({
            title: "Career Journey",
            subtitle: "9 roles across Government, Research & Engineering",
            section: "career",
            path: ogPath("/career/", locale),
          })}
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Career — Sunchuangyu (Rin) Huang" />
        <meta
          name="twitter:description"
          content="ASO7 @ SAPOL · WEHI · CSIRO · Mapiva. Interactive career metro map."
        />
        <meta
          name="twitter:image"
          content={ogImageUrl({
            title: "Career Journey",
            subtitle: "9 roles across Government, Research & Engineering",
            section: "career",
            path: ogPath("/career/", locale),
          })}
        />
      </Head>

      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        <PageHero
          label={t("career.sectionLabel")}
          heading={t("career.heading")}
          description={t("career.description")}
          backLabel={t("about.back")}
        />
        <p className="-mt-10 mb-10 text-xs tracking-widest uppercase">
          <Link
            href="/resume"
            className="text-[#CC0000] dark:text-[#FF3C3C] hover:text-black dark:hover:text-white transition-colors duration-200"
          >
            {t("career.resumeLink")} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>

      {/* Career signal — one light per month, per role */}
      <div className="bg-white dark:bg-[#0A0A0A]">
        <CareerInstrument />
      </div>

      {/* Timeline */}
      <div className="bg-[#F5F5F5] dark:bg-[#141414] relative overflow-hidden">
        <div className="max-w-[1100px] mx-auto px-6 md:px-12">
          <TimelineSection />
        </div>
      </div>

      {/* Metro Map */}
      <div className="bg-white dark:bg-[#0A0A0A] relative overflow-hidden">
        <div className="max-w-[1100px] mx-auto px-6 md:px-12">
          <MetroMapSection />
        </div>
      </div>
    </>
  );
}
