/**
 * The homepage's hidden extras: the Konami code, and a small terminal opened
 * with the backtick key. Pages under /fun send people here to look for them,
 * so every version of the homepage renders this. V6 fills the screen, so there
 * the key opens the terminal and the floating button stays away (`launcher`).
 */
import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import ConfettiBurst from "@/components/ui/ConfettiBurst";

const MiniTerminal = dynamic(() => import("@/components/MiniTerminal"), { ssr: false });

// ── Konami sequence ───────────────────────────────────────────────────────────
const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

// ── Glitch overlay ────────────────────────────────────────────────────────────
function GlitchOverlay({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
      {/* Scanline sweep */}
      <div
        className="absolute left-0 w-full h-1 bg-[#FF3C3C] opacity-60"
        style={{ animation: "glitch-scan 0.6s linear infinite", top: 0 }}
        aria-hidden="true"
      />
      {/* Dark vignette */}
      <div className="absolute inset-0 bg-black/40" />
      {/* Centre message */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="border border-[#FF3C3C] bg-black/90 px-8 py-5 text-center animate-glitch-shake">
          <p className="font-mono text-[#FF3C3C] text-xs tracking-widest uppercase mb-1">
            ↑↑↓↓←→←→BA · UNLOCKED
          </p>
          <p className="font-mono text-white text-sm font-bold tracking-wider">
            You found the easter egg.
          </p>
          <p className="font-mono text-[#9A9A9A] text-xs mt-1">
            Achievement: 30 extra years of curiosity.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HomeExtras({ launcher = true }) {
  const [termOpen, setTermOpen] = useState(false);
  const [glitchOn, setGlitchOn] = useState(false);
  const [konamiConfetti, setKonamiConfetti] = useState(null);
  const konamiRef = useRef([]);

  // Backtick toggles terminal; Escape closes it
  const handleKeyDown = useCallback((e) => {
    // Konami code tracking
    const next = [...konamiRef.current, e.key].slice(-KONAMI.length);
    konamiRef.current = next;
    if (next.join(",") === KONAMI.join(",")) {
      konamiRef.current = [];
      setGlitchOn(true);
      setKonamiConfetti(Date.now());
      return;
    }
    // Terminal toggle
    if (e.key === "`" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setTermOpen((o) => !o);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      {glitchOn && <GlitchOverlay onDone={() => setGlitchOn(false)} />}
      <ConfettiBurst trigger={konamiConfetti} size="big" />

      {/* Floating terminal trigger — bottom-right, from xl only: between md and
          xl it would sit over the content column. The panel still opens with
          the backtick key from md. Neutral ink at rest: red is kept for what is
          live; the red focus ring stays, as it shows on light and dark bands. */}
      {launcher && (
        <button
          onClick={() => setTermOpen((o) => !o)}
          aria-label={termOpen ? "Close terminal" : "Open terminal (or press `)"}
          title={termOpen ? "Close terminal" : "Open terminal  ·  press `"}
          className="hidden xl:flex fixed bottom-6 right-6 z-40 w-11 h-11 border border-[#3D3D3D] bg-[#0C0C0C]
                   items-center justify-center text-[#E0E0E0] font-mono text-sm
                   hover:border-white hover:text-white hover:bg-[#111111] transition-colors duration-200
                   focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF3C3C]"
          style={{ borderRadius: 0 }}
        >
          {termOpen ? "✕" : ">_"}
        </button>
      )}

      {/* Terminal panel */}
      {termOpen && (
        <div className="hidden md:block fixed bottom-20 right-6 z-40 animate-fade-up">
          <MiniTerminal onClose={() => setTermOpen(false)} />
        </div>
      )}
    </>
  );
}
