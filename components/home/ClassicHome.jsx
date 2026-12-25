/**
 * The homepage as it has been since V5: the hero, then one section per topic.
 */
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import GlyphCounters from "@/components/sections/GlyphCounters";
// Hero is above the fold — load immediately
import HeroSection from "@/components/sections/HeroSection";
import { SHELL } from "@/components/home/SectionHeader";
import MorseHello from "@/components/home/MorseHello";

// ── Crop mark (decorative): a thin plus at a container corner ──────────────
function ArtCross({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute w-5 h-5 pointer-events-none select-none ${className}`}
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-px bg-current" />
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-px bg-current" />
    </div>
  );
}

const SectionProgress = dynamic(() => import("@/components/layout/SectionProgress"), {
  ssr: false,
});
const ReadingToast = dynamic(() => import("@/components/ui/ReadingToast"), { ssr: false });
const PositioningStatement = dynamic(() => import("@/components/sections/PositioningStatement"), {
  loading: () => <div className="min-h-[260px]" aria-hidden="true" />,
});
const FeaturedWork = dynamic(() => import("@/components/sections/FeaturedWork"), {
  loading: () => <div className="min-h-[320px]" aria-hidden="true" />,
});
const MarqueeBand = dynamic(() => import("@/components/sections/MarqueeBand"), {
  loading: () => <div className="min-h-[80px]" aria-hidden="true" />,
});
const CareerInstrument = dynamic(() => import("@/components/sections/CareerInstrument"), {
  ssr: false,
  loading: () => (
    <div
      className="min-h-[452px] md:min-h-[424px] border-y border-[#E0E0E0] dark:border-[#3D3D3D]"
      aria-hidden="true"
    />
  ),
});
const SectionExplorer = dynamic(() => import("@/components/sections/SectionExplorer"), {
  loading: () => <div className="min-h-[640px]" aria-hidden="true" />,
});
const TestimonialsSection = dynamic(() => import("@/components/sections/TestimonialsSection"), {
  loading: () => <div className="min-h-[320px]" aria-hidden="true" />,
});
const ContactSection = dynamic(() => import("@/components/sections/ContactSection"), {
  loading: () => <div className="bg-[#1A1A1A] min-h-[1200px]" aria-hidden="true" />,
});

/** At most once in ten seconds, so that the page can never load itself in a circle. */
function mayReload() {
  try {
    if (Date.now() - Number(sessionStorage.getItem("rin_home_again")) < 10000) return false;
    sessionStorage.setItem("rin_home_again", String(Date.now()));
    return true;
  } catch {
    return false; // no storage, so no way to count
  }
}

/**
 * This design is only for Chinese, but Next.js can leave it up at the English homepage's address:
 * it ignores Back between the two languages of a page it has just loaded, and a Back pressed while
 * another page loads opens the homepage without its data. Loading the address again puts both right.
 */
function useChineseAddress() {
  const router = useRouter();
  useEffect(() => {
    let timer;
    let moving = false; // Next.js is on its way to another page, however slowly
    const look = () => {
      const english = /^\/(en-AU\/?)?$/i.test(window.location.pathname);
      if (english && !moving && mayReload()) window.location.reload();
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(look, 1000);
    };
    const start = () => (moving = true);
    const end = () => {
      moving = false;
      later();
    };
    look();
    window.addEventListener("popstate", later);
    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", end);
    router.events.on("routeChangeError", end);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", later);
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", end);
      router.events.off("routeChangeError", end);
    };
  }, [router.events]);
}

export default function ClassicHome({ glyphStats, explorerData = {} }) {
  useChineseAddress();
  return (
    <>
      <SectionProgress />
      {/* One container (SHELL) for every section; instrument bands run their
          hairlines full-bleed, editorial sections share the 12-column grid. */}
      <div className="relative">
        {/* ══ HERO ══ */}
        <div className="relative overflow-hidden">
          <div className={`${SHELL} relative`}>
            {/* Crop marks at the container's top corners (desktop, decorative) */}
            <div className="hidden md:block" aria-hidden="true">
              <ArtCross className="top-5 left-[38px] text-[#C8C8C8] dark:text-[#3D3D3D]" />
              <ArtCross className="top-5 right-[38px] text-[#C8C8C8] dark:text-[#3D3D3D]" />
            </div>
            <HeroSection />
          </div>
        </div>

        {/* ══ 01 BY THE NUMBERS — glyph counters, counted at build time ══ */}
        <GlyphCounters stats={glyphStats} />

        {/* ══ 02 OPERATING PRINCIPLE ══ */}
        <div>
          <div className={SHELL}>
            <PositioningStatement />
          </div>
        </div>

        {/* ══ 03 FLAGSHIP ══ */}
        <div className="border-t border-[#E0E0E0] dark:border-[#3D3D3D]">
          <div className={SHELL}>
            <FeaturedWork />
          </div>
        </div>

        {/* ══ 04 CAREER SIGNAL — one row per track, links to /career ══ */}
        <CareerInstrument compact />

        {/* ══ WORKED WITH + STATUS — one strip, two rows ══ */}
        <MarqueeBand />

        {/* ══ 05 EXPLORE ══ */}
        <div>
          <div className={SHELL}>
            <SectionExplorer
              postsByMonth={explorerData.postsByMonth}
              totalPosts={explorerData.totalPosts}
              careerMonths={explorerData.careerMonths}
              projectCount={explorerData.projectCount}
              roleCount={explorerData.roleCount}
              resumeYears={explorerData.resumeYears}
              resumeCount={explorerData.resumeCount}
            />
          </div>
        </div>

        {/* ══ 06 TESTIMONIALS ══ */}
        <div className="border-t border-[#E0E0E0] dark:border-[#3D3D3D]">
          <div className={SHELL}>
            <TestimonialsSection index="06" />
          </div>
        </div>

        {/* Reading nudge — desktop only, retires when Contact is on screen */}
        <ReadingToast threshold={0.55} />

        {/* ══ 07 CONTACT — always dark ══ */}
        <div className="bg-[#1A1A1A] relative overflow-hidden border-b border-[#2A2A2A]">
          {/* Dot patch + crop marks (decorative, desktop) */}
          <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden="true">
            <div
              className="absolute left-0 top-0 w-80 h-80 opacity-20"
              style={{
                backgroundImage: "radial-gradient(circle, #2E2E2E 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />
          </div>
          <div className={`${SHELL} relative z-10`}>
            <div className="hidden md:block" aria-hidden="true">
              <ArtCross className="top-5 left-[38px] text-[#3D3D3D]" />
              <ArtCross className="top-5 right-[38px] text-[#3D3D3D]" />
            </div>
            <ContactSection />
            <MorseHello />
          </div>
        </div>
      </div>
    </>
  );
}
