/**
 * MetroMapSection — Career as a metro / subway map
 *
 * Three domain lines (Government, Research, Engineering) run along a time axis
 * from 2023 to present. Stations = organisations (Psyckitchen's three 2024
 * roles share one station). Where multiple lines are active
 * simultaneously, a vertical connector marks the interchange period.
 *
 * Hover any station to read its record in the info panel below.
 */

import React, { useState, useRef, useEffect, useCallback, useSyncExternalStore } from "react";
import { useI18n } from "@/contexts/I18nContext";

// ── Layout constants ──────────────────────────────────────────────────────────
const VW = 900;
const VH = 300;
const MARGIN_L = 108; // room for line-name labels
const MARGIN_R = 12;
const MARGIN_T = 28; // year labels
const PLOT_W = VW - MARGIN_L - MARGIN_R; // 780 px
const YEAR_START = 2023;
const YEAR_END = 2027;
const SCALE = PLOT_W / (YEAR_END - YEAR_START); // 195 px / yr

const toX = (yr) => MARGIN_L + (yr - YEAR_START) * SCALE;

// ── Domain lines ──────────────────────────────────────────────────────────────
const LINES = [
  { id: "gov", label: "GOVT", y: 78, color: "#FF3C3C" },
  { id: "research", label: "RESEARCH", y: 162, color: "#AAAAAA" },
  { id: "eng", label: "ENGINEER", y: 246, color: "#686868" },
];

// ── Active rail segments (solid portions of each line) ────────────────────────
const RAILS = [
  // Government
  { line: "gov", x1: toX(2025.0), x2: toX(2026.2) }, // CBS
  { line: "gov", x1: toX(2026.2), x2: toX(2027) + 8 }, // SAPOL → ongoing
  // Research
  { line: "research", x1: toX(2023.1), x2: toX(2023.92) }, // CSIRO
  { line: "research", x1: toX(2024.1), x2: toX(2024.5) }, // WEHI
  { line: "research", x1: toX(2024.6), x2: toX(2026.1) }, // UniMelb Psychiatry
  // Engineering
  { line: "eng", x1: toX(2024.42), x2: toX(2025.0) }, // Psyckitchen
  // Mapiva wrapped in Oct 2026: the rail stops inside October, as CBS stops
  // inside March, so it does not run on to the NOW marker.
  { line: "eng", x1: toX(2025.6), x2: toX(2026.79) }, // Mapiva, to Oct 2026
];

// ── Stations ──────────────────────────────────────────────────────────────────
const STATIONS = [
  {
    id: "csiro",
    line: "research",
    x: toX(2023.5),
    y: 162,
    label: "CSIRO",
    labelAbove: false,
    period: "Feb – Nov 2023",
    role: "Data Science Industrial Consultant",
    detail:
      "My Master's industry capstone, with CSIRO's Dr Vassili Kitsios. I led a five-person University of Melbourne team. We built autoregressive time-series models and found that current data does not support a large El Niño effect on food prices. CSIRO is Australia's national science agency.",
    current: false,
  },
  {
    id: "wehi",
    line: "research",
    x: toX(2024.3),
    y: 162,
    label: "WEHI",
    labelAbove: true,
    period: "Feb – Jul 2024",
    role: "Software Engineer Intern, then open-source contributor",
    detail:
      "Research Computing Platform at the Walter and Eliza Hall Institute. I led a three-person student team on GMM, an R Shiny tool that builds CEL-Seq2 sample sheets and merges FACS index-sort metadata with plate layouts. It later ran on WEHI's server. I also contributed to celseq-sample-sheet-generator.",
    current: false,
  },
  {
    id: "moodist",
    line: "research",
    x: toX(2025.3),
    y: 162,
    label: "UniMelb RA",
    labelAbove: false,
    period: "Aug 2024 – Feb 2026",
    role: "Research Assistant · UniMelb Psychiatry",
    detail:
      "Sole developer of a clinical mood-tracking app for the Department of Psychiatry, over three fixed-term contracts. Rebuilt it from Uniapp to Expo React Native, built the clinician dashboard on a Flask backend, and kept hosting under $500/mo by running each service in its own Docker container on AWS LightSail. Data handling was privacy-first. I then handed the app to a professional software team.",
    current: false,
  },
  {
    id: "psyckitchen",
    line: "eng",
    x: toX(2024.7),
    y: 246,
    label: "Psyckitchen",
    labelAbove: true,
    period: "Jun – Dec 2024",
    role: "AI Product and LLM Prompt Specialist · Operating Officer & Organisational Development Lead · Cloud Engineer",
    detail:
      "Three roles at a small Melbourne team behind a Chinese-language psychology and wellbeing brand. Product ideas and prompt writing, including Echo, a June 2024 companion chatbot prototype that has since ended. Worked with a team of 20 on structure, free tools and a training program, then looked after its Azure web services.",
    current: false,
  },
  {
    id: "cbs",
    line: "gov",
    x: toX(2025.6),
    y: 78,
    label: "CBS / AGD",
    labelAbove: true,
    period: "Jan 2025 – Mar 2026",
    role: "ASO4 Intelligence & Coordination Officer",
    detail:
      "Added data analysis to the Prevention Team's work at Consumer and Business Services, part of the Attorney-General's Department SA. Designed the inspection schedule for 1,500+ licensed sites, built Power BI dashboards and ArcGIS maps, answered ministerial and Cabinet requests, and set up data-sharing MOUs.",
    current: false,
  },
  {
    id: "mapiva",
    line: "eng",
    x: toX(2026.15),
    y: 246,
    label: "Mapiva",
    labelAbove: true,
    period: "Aug 2025 – Oct 2026",
    role: "Co-founder · Dev Lead",
    detail:
      "Melbourne startup behind a map-first social discovery app. As Dev Lead I set the architecture and led a small part-time team. The app is an Expo React Native client on a Django, Rust and PostgreSQL backend, with GitHub Actions for CI/CD. We paused development in October 2026, with a working alpha test build.",
    current: false,
  },
  {
    id: "sapol",
    line: "gov",
    x: toX(2026.6),
    y: 78,
    label: "SAPOL",
    labelAbove: true,
    period: "Mar 2026 – present",
    role: "ASO7 Senior Data Analyst",
    detail:
      "Intelligence & Probity Unit, Ethical and Professional Standards Branch, South Australia Police. Quarterly Use of Force and annual Vehicle Pursuit reports, a review of the complaint administration workflow, an expiation notices analysis and API tooling for the complaint-management system.",
    current: true,
  },
];

// ── Special markers ───────────────────────────────────────────────────────────
const CONNECTOR_X = toX(2025.75); // peak triple-concurrent period

// NOW follows today's date (to the month), capped at the axis end. Read through
// useSyncExternalStore so the server and the hydration pass render no marker
// and the client then draws it at its own date: the statically built HTML can
// never pin NOW to the build date.
const subscribeNoop = () => () => {};
const todayAsYear = () => {
  const d = new Date();
  return Math.min(d.getFullYear() + d.getMonth() / 12, YEAR_END);
};
const noYearOnServer = () => null;

// ── Component ─────────────────────────────────────────────────────────────────
export default function MetroMapSection() {
  const { t } = useI18n();
  const [hovered, setHovered] = useState(null);
  const active = STATIONS.find((s) => s.id === hovered);
  const nowYear = useSyncExternalStore(subscribeNoop, todayAsYear, noYearOnServer);
  const NOW_X = nowYear == null ? null : toX(nowYear);

  // Scroll-shadow state. The map is wider than a phone screen, so it scrolls
  // horizontally — and at scrollLeft 0 the most recent stations (the current
  // SAPOL role) sit off-screen to the right. Edge fades + a nudging chevron cue
  // that there is more to swipe to; both auto-hide on desktop (where the map
  // fits, so nothing is scrollable) and once scrolled to the end.
  const scrollRef = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true, scrollable: false });
  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollable = el.scrollWidth > el.clientWidth + 2;
    setEdges({
      scrollable,
      atStart: el.scrollLeft <= 2,
      atEnd: el.scrollLeft >= el.scrollWidth - el.clientWidth - 2,
    });
  }, []);
  useEffect(() => {
    updateEdges();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges]);
  const showRightCue = edges.scrollable && !edges.atEnd;

  return (
    <section id="career-map" className="py-20" aria-label="Career metro map">
      {/* Section header */}
      <div className="mb-8">
        <p className="text-xs tracking-widest uppercase text-accent-ink mb-3">◈ — Career Map</p>
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-2">
          {t("metroMap.heading")}
        </h2>
        <p className="text-sm font-light text-[#3D3D3D] dark:text-[#6B6B6B] dark:text-[#9A9A9A] max-w-xl leading-relaxed">
          {t("metroMap.description")}
        </p>
      </div>

      {/* Map and station panel; the site guide highlights both together. */}
      <div data-guide="career-map">
        {/* Map (horizontally scrollable on small screens) */}
        <div className="relative">
          <div ref={scrollRef} className="overflow-x-auto -mx-2 px-2">
            <div style={{ minWidth: 580 }}>
              <svg
                viewBox={`0 0 ${VW} ${VH}`}
                width="100%"
                aria-label="Interactive career metro map, 2023 to present"
                style={{ overflow: "visible" }}
              >
                {/* ── Year grid ────────────────────────────────────────────────── */}
                {[2023, 2024, 2025, 2026, 2027].map((yr) => (
                  <g key={yr}>
                    <line
                      x1={toX(yr)}
                      y1={MARGIN_T + 4}
                      x2={toX(yr)}
                      y2={VH - 20}
                      stroke="#F2F2F2"
                      className="dark:stroke-[#1E1E1E]"
                      strokeWidth={1}
                    />
                    <text
                      x={toX(yr)}
                      y={MARGIN_T - 4}
                      textAnchor="middle"
                      fontSize={10}
                      fill="#C0C0C0"
                      className="dark:fill-[#666666]"
                      fontFamily="ui-monospace,monospace"
                    >
                      {yr}
                    </text>
                  </g>
                ))}

                {/* ── Line name labels ─────────────────────────────────────────── */}
                {LINES.map((ln) => (
                  <text
                    key={ln.id}
                    x={MARGIN_L - 8}
                    y={ln.y + 4}
                    textAnchor="end"
                    fontSize={8}
                    fill={ln.color}
                    fontFamily="ui-monospace,monospace"
                    letterSpacing={1.2}
                  >
                    {ln.label}
                  </text>
                ))}

                {/* ── Background (ghost) rails ──────────────────────────────────── */}
                {LINES.map((ln) => (
                  <line
                    key={ln.id}
                    x1={MARGIN_L}
                    y1={ln.y}
                    x2={VW - MARGIN_R}
                    y2={ln.y}
                    stroke={ln.color}
                    strokeWidth={1}
                    strokeOpacity={0.1}
                    strokeDasharray="4,7"
                  />
                ))}

                {/* ── Active rail segments ──────────────────────────────────────── */}
                {RAILS.map((r, i) => {
                  const ln = LINES.find((l) => l.id === r.line);
                  return (
                    <line
                      key={i}
                      x1={r.x1}
                      y1={ln.y}
                      x2={r.x2}
                      y2={ln.y}
                      stroke={ln.color}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* ── Triple-convergence connector ──────────────────────────────── */}
                <line
                  x1={CONNECTOR_X}
                  y1={78}
                  x2={CONNECTOR_X}
                  y2={246}
                  stroke="#CCCCCC"
                  className="dark:stroke-[#555555]"
                  strokeWidth={1}
                  strokeDasharray="3,4"
                />
                <text
                  x={CONNECTOR_X + 4}
                  y={166}
                  fontSize={7.5}
                  fill="#C0C0C0"
                  className="dark:fill-[#666666]"
                  fontFamily="ui-monospace,monospace"
                >
                  3 concurrent
                </text>

                {/* ── NOW marker ───────────────────────────────────────────────── */}
                {NOW_X != null && (
                  <g>
                    <line
                      x1={NOW_X}
                      y1={MARGIN_T - 2}
                      x2={NOW_X}
                      y2={VH - 18}
                      stroke="#FF3C3C"
                      strokeWidth={1}
                      strokeDasharray="3,4"
                      strokeOpacity={0.45}
                    />
                    <text
                      x={NOW_X + 3}
                      y={MARGIN_T + 8}
                      fontSize={8}
                      fill="#FF3C3C"
                      fontFamily="ui-monospace,monospace"
                    >
                      NOW
                    </text>
                  </g>
                )}

                {/* ── Station dots ──────────────────────────────────────────────── */}
                {STATIONS.map((s) => {
                  const ln = LINES.find((l) => l.id === s.line);
                  const isHov = hovered === s.id;
                  const r = isHov ? 7 : s.current ? 5.5 : 5;
                  const fill = s.current ? ln.color : isHov ? ln.color : "#FFFFFF";
                  const sw = s.current ? 0 : 2;

                  return (
                    <g
                      key={s.id}
                      role="button"
                      onMouseEnter={() => setHovered(s.id)}
                      onMouseLeave={() => setHovered(null)}
                      // Tap to reveal the record on touch devices, where hover never
                      // fires — without this, mobile users cannot read any station.
                      onClick={() => setHovered(s.id)}
                      style={{ cursor: "pointer" }}
                      tabIndex={0}
                      onFocus={() => setHovered(s.id)}
                      onBlur={() => setHovered(null)}
                      aria-label={`${s.label}, ${s.role}, ${s.period}`}
                    >
                      {/* Pulse ring for live stations */}
                      {s.current && (
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r={12}
                          fill="none"
                          stroke={ln.color}
                          strokeWidth={1.5}
                          style={{ animation: "metroPulse 2.2s ease-out infinite" }}
                        />
                      )}

                      {/* Station circle */}
                      <circle
                        cx={s.x}
                        cy={s.y}
                        r={r}
                        fill={fill}
                        stroke={ln.color}
                        strokeWidth={sw}
                        style={{ transition: "r 0.12s ease, fill 0.12s ease" }}
                      />

                      {/* Station label */}
                      <text
                        x={s.x}
                        y={s.labelAbove ? s.y - 11 : s.y + 20}
                        textAnchor="middle"
                        fontSize={9}
                        fill={isHov ? ln.color : "#3D3D3D"}
                        className={isHov ? "" : "dark:fill-[#AAAAAA]"}
                        fontFamily="ui-monospace,monospace"
                        fontWeight={isHov ? "600" : "400"}
                        style={{ transition: "fill 0.12s ease" }}
                      >
                        {s.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Left fade — appears once the reader has scrolled away from the start */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white dark:from-[#0A0A0A] to-transparent transition-opacity duration-200 ${
              edges.scrollable && !edges.atStart ? "opacity-100 animate-enter" : "opacity-0"
            }`}
          />

          {/* Right fade + nudging chevron — cues that recent roles are off-screen */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white dark:from-[#0A0A0A] to-transparent transition-opacity duration-200 ${
              showRightCue ? "opacity-100 animate-enter" : "opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className={`metro-cue pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-accent-ink transition-opacity duration-200 ${
              showRightCue ? "cue-on opacity-100" : "opacity-0"
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M5 3.5L11 9L5 14.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <style jsx>{`
            @media (prefers-reduced-motion: no-preference) {
              .metro-cue {
                animation: metroNudge 1.4s ease-in-out infinite;
              }
              /* Shown: enter from 70% opacity (motion rules) alongside the ambient
               nudge. Lives here, not in animate-enter, because this scoped
               animation shorthand would override the Tailwind utility. */
              .metro-cue.cue-on {
                animation:
                  metroCueIn 150ms ease-out both,
                  metroNudge 1.4s ease-in-out infinite;
              }
            }
            @keyframes metroCueIn {
              from {
                opacity: 0.7;
              }
              to {
                opacity: 1;
              }
            }
            @keyframes metroNudge {
              0%,
              100% {
                transform: translate(0, -50%);
              }
              50% {
                transform: translate(4px, -50%);
              }
            }
          `}</style>
        </div>

        {/* Info panel */}
        <div
          className={`mt-4 border-l-2 pl-4 transition-transform duration-200 ${
            active
              ? "animate-enter"
              : "invisible pointer-events-none border-[#E0E0E0] dark:border-[#3D3D3D]"
          }`}
          style={
            active ? { borderColor: LINES.find((l) => l.id === active?.line)?.color } : undefined
          }
          aria-live="polite"
        >
          {active ? (
            <>
              <p className="text-[10px] tracking-widest uppercase text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A] mb-0.5">
                {active.period}
              </p>
              <p className="font-semibold text-sm mb-0.5">{active.label}</p>
              <p className="text-xs text-[#3D3D3D] dark:text-[#6B6B6B] dark:text-[#9A9A9A] mb-1">
                {active.role}
              </p>
              <p className="text-xs text-[#6B6B6B] dark:text-[#9A9A9A] dark:text-[#9A9A9A] leading-relaxed max-w-xl">
                {active.detail}
              </p>
              {active.current && (
                <span className="inline-block mt-1.5 text-[10px] tracking-widest uppercase text-accent-ink">
                  ● Live
                </span>
              )}
            </>
          ) : (
            <p className="text-xs text-[#6B6B6B] dark:text-[#9A9A9A] italic">
              Tap or hover a station to read its record.
            </p>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] text-[#6B6B6B] dark:text-[#9A9A9A] font-mono">
        {LINES.map((ln) => (
          <span key={ln.id} className="flex items-center gap-1.5">
            <span className="inline-block w-5 h-0.5" style={{ backgroundColor: ln.color }} />
            {ln.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full border border-[#AAAAAA]" />
          Completed role
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#FF3C3C]" />
          Live / ongoing
        </span>
        <span className="flex items-center gap-1.5">
          <span className="border-l border-dashed border-[#C0C0C0] h-3" />
          Concurrent roles
        </span>
      </div>

      <style>{`
        @keyframes metroPulse {
          0%   { opacity: 0.6; transform: scale(0.75); }
          55%  { opacity: 0;   transform: scale(1.6);  }
          100% { opacity: 0;   transform: scale(1.6);  }
        }
      `}</style>
    </section>
  );
}
