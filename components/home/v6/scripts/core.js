/*
 * V6 core: colours, small maths, the frame loop, sprites and hashing.
 * The scripts share one object, window.V6. scripts/index.js runs them in order.
 */
export default function core() {
  window.V6?.leave?.(); // run a second time, the scripts clear up and start afresh
  const V6 = (window.V6 = {});

  V6.COL = { paper: "#F6F1E7", ink: "#0B0B0C", red: "#FF3C3C" };

  /**
   * For a site that changes pages without a reload: call V6.leave() when this page
   * goes. It takes V6's listeners off the window and stops the drawings, the glide
   * and the sound, so none of them carries on over the next page.
   */
  const page = new AbortController();
  V6.leave = () => page.abort();
  V6.onLeave = (fn) => page.signal.addEventListener("abort", fn);
  /** Listen on the window until then. */
  V6.listen = (type, fn, options) =>
    addEventListener(type, fn, { ...options, signal: page.signal });
  /** The same for one part of the page, so a second start doesn't answer every press twice. */
  V6.listenTo = (el, type, fn) => el.addEventListener(type, fn, { signal: page.signal });

  /** Scroll at once, even in a site whose own styles make every scroll a smooth one. */
  V6.scroll = (y) => scrollTo({ left: 0, top: y, behavior: "instant" });
  /** An absolute move too: Firefox adds a relative one to a smooth scroll that is still running. */
  V6.scrollBy = (dy) => V6.scroll(scrollY + dy);

  V6.clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
  V6.lerp = (a, b, t) => a + (b - a) * t;
  V6.smooth = (t) => t * t * (3 - 2 * t);
  /** 0 before a, 1 after b, eased between. */
  V6.span = (t, a, b) => V6.smooth(V6.clamp((t - a) / (b - a || 1e-9)));

  /**
   * Still means the calm version: the same words and drawings, laid out as a
   * normal page. A script in <head> sets the class before anything paints.
   */
  V6.isStill = () => document.documentElement.classList.contains("still");
  V6.paused = false;
  V6.play = {}; // what the visitor has done in the games, for the score
  /** What this visitor does to a button, for the hints. */
  const pointer = matchMedia("(hover: hover)").matches;
  V6.press = pointer ? "Click" : "Tap";
  V6.howTo = `${V6.press} to open the next ?${pointer ? ", or hold the right arrow key" : ""}`;

  /**
   * One "world pixel" in CSS px, whole so that edges stay crisp. The level is
   * at least 64 of them tall, and a phone still sees five months at once.
   */
  V6.pixel = (w, sky) => V6.clamp(Math.floor(Math.min(w / 78, sky / 64)), 3, 12);

  /** Size a canvas to its box at up to 2x density and return a CSS-px context. */
  V6.fit = (canvas) => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return { ctx, w, h };
  };

  /**
   * Run frame(dt, t) while the canvas is on screen and the tab is visible.
   * With reduced motion or Pause it never free-runs: it redraws on scroll,
   * resize and when the scene calls redraw() after input.
   */
  V6.loop = (canvas, frame) => {
    let raf = 0;
    let last = 0;
    let visible = false;
    const run = (now) => {
      raf = 0;
      if (!canvas.isConnected) return; // the page went a moment before leave() was called
      const t = now / 1000;
      const dt = Math.min(0.05, last ? t - last : 1 / 60);
      last = t;
      frame(dt, t);
      if (visible && !document.hidden && !V6.isStill() && !V6.paused)
        raf = requestAnimationFrame(run);
    };
    const redraw = () => {
      if (!raf && !page.signal.aborted) raf = requestAnimationFrame(run);
    };
    const wake = () => {
      last = 0;
      redraw();
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: "80px" }
    );
    watch.observe(canvas);
    const size = new ResizeObserver(redraw); // also when the stylesheet arrives late
    size.observe(canvas);
    document.addEventListener("visibilitychange", wake, { signal: page.signal });
    V6.listen("resize", redraw, { passive: true });
    V6.listen("scroll", () => visible && redraw(), { passive: true });
    V6.onLeave(() => {
      watch.disconnect();
      size.disconnect();
      cancelAnimationFrame(raf);
    });
    redraw();
    return { redraw };
  };

  // ── Sprites ───────────────────────────────────────────────────────────────
  // Pawsibly, the site's 12x12 cat (components/guide/PixelCat.jsx), plus a
  // side-on run cycle in the same hand. K outline, W body, R red.
  const FACE = [
    ".KK......KK.",
    ".KWK....KWK.",
    ".KWWKKKKWWK.",
    "KWWWWWWWWWWK",
    "KWWKWWWWKWWK",
    "KWWKWWWWKWWK",
    "KWWWWRRWWWWK",
  ];
  const SIT = [
    ...FACE,
    ".KWWWWWWWWK.",
    "..KKKRRKKK..",
    ".KWWWWWWWWKK",
    ".KWWKWWKWWKK",
    ".KKKKKKKKKK.",
  ];
  const swap = (rows, o) => rows.map((r, i) => o[i] ?? r);
  const side = (left, legs) => [...FACE.map((r, i) => left[i] + r), ...legs];

  V6.SPRITES = {
    idle: SIT,
    blink: swap(SIT, { 4: "KWWWWWWWWWWK", 5: "KWKKWWWWKKWK" }),
    happy: swap(SIT, { 4: "KWWKWWWWKWWK", 5: "KWKWKWWKWKWK" }),
    face: [...FACE, ".KWWWWWWWWK.", "..KKKKKKKK.."],
    runA: side(
      [
        "...........",
        "...........",
        "KK.........",
        "KWKK.......",
        ".KWWKKKKKKK",
        "..KWWWWWWWW",
        "...KWWWWWWW",
      ],
      [
        "...KWWWWWWWWKWWWWWWWWK.",
        "...KWWWWWWWWWKKKRRKKK..",
        "..KWWWKKKKKWWWK........",
        ".KWWKK.....KWWWK.......",
        "KKKK........KKKK.......",
      ]
    ),
    runB: side(
      [
        "...........",
        "...........",
        "...........",
        "KK.........",
        "KWKKKKKKKKK",
        ".KWWWWWWWWW",
        "..KWWWWWWWW",
      ],
      [
        "..KWWWWWWWWWKWWWWWWWWK.",
        "..KWWWWWWWWWWKKKRRKKK..",
        "...KWWKKKWWKWK.........",
        "....KWWK.KWWK..........",
        ".....KKK..KKK..........",
      ]
    ),
    sleep: [
      "..KK......KK..",
      "..KWK....KWK..",
      "..KWWKKKKWWK..",
      ".KWWWWWWWWWWK.",
      "KWWKKWWWWKKWWK",
      "KWWWWWRRWWWWWK",
      "KWWWWWWWWWWWWK",
      ".KKKKKKKKKKKK.",
    ],
  };
  V6.spriteSize = (name) => ({ w: V6.SPRITES[name][0].length, h: V6.SPRITES[name].length });

  /** Draw a sprite with its top-left at x, y. px is the size of one sprite pixel. */
  V6.sprite = (
    ctx,
    name,
    x,
    y,
    px,
    { flip = false, W = V6.COL.paper, K = V6.COL.ink, R = V6.COL.red } = {}
  ) => {
    const rows = V6.SPRITES[name];
    const w = rows[0].length;
    // Snap every edge to a device pixel, or large sprites show hairline seams.
    const d = ctx.getTransform().a || 1;
    const snap = (v) => Math.round(v * d) / d;
    rows.forEach((row, j) => {
      const y0 = snap(y + j * px);
      const y1 = snap(y + (j + 1) * px);
      let i = 0;
      while (i < w) {
        const c = row[i];
        let e = i + 1;
        while (e < w && row[e] === c) e++;
        if (c !== ".") {
          ctx.fillStyle = c === "K" ? K : c === "R" ? R : W;
          const x0 = snap(x + (flip ? w - e : i) * px);
          ctx.fillRect(x0, y0, snap(x + (flip ? w - i : e) * px) - x0, y1 - y0);
        }
        i = e;
      }
    });
  };

  /** A sprite as inline SVG, for the header and other DOM spots. */
  V6.spriteSVG = (name) => {
    const rows = V6.SPRITES[name];
    const fill = { K: "var(--cat-line, #0B0B0C)", W: "#F6F1E7", R: "#FF3C3C" };
    let out = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        let e = x + 1;
        while (e < row.length && row[e] === row[x]) e++;
        if (row[x] !== ".")
          out += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${fill[row[x]]}"/>`;
        x = e;
      }
    });
    return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${out}</svg>`;
  };

  /** Ordered 4x4 dither: true where a world pixel should be lit at this shade. */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  V6.dither = (x, y, shade) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < shade;

  /** Real SHA-256 as hex. */
  V6.sha = async (text) => {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };
}
