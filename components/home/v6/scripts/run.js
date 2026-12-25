/*
 * The opening and the career level, one continuous shot on one canvas.
 *
 *   title   "Rin Huang" fills a red screen, the cat sits on it
 *   pull    the red drains into the dot on the "i" while the camera pulls back
 *   run     the dot leaves, the cat follows it through 48 months of real dates,
 *           and each click makes it pounce on to the next question
 *   fall    the dot drops through a month that has not happened yet, and lands
 *           on the "i" of Signal, which is the next section's heading
 *
 * Everything is a function of scroll position (U, in screens), so it runs
 * backwards, never blocks the page and never makes anyone wait. The words live
 * in the HTML: this file only decides which career stop is showing.
 */
export default function run() {
  const V6 = window.V6;
  const D = V6.data;
  const { clamp, lerp, smooth, span } = V6;

  const section = document.getElementById("career");
  const stage = section.querySelector(".stage");
  const canvas = stage.querySelector("canvas");
  const titleBox = stage.querySelector(".title-text");
  const levelBox = stage.querySelector(".level-text");
  const stopEls = [...stage.querySelectorAll(".stop")];
  const dateEl = stage.querySelector(".date");
  const countEl = stage.querySelector(".count");
  const mapEl = stage.querySelector(".map");
  const bar = document.querySelector(".bar");
  const word = document.querySelector(".word");
  const landing = word.querySelector("circle");

  // ── Timeline, in screens of scroll ────────────────────────────────────────
  const T = {
    words: 0.56,
    pullA: 0.12,
    pullB: 0.95,
    hopA: 0.8,
    run: 1.0,
    runEnd: 5.7,
    fall: 5.78,
    land: 6.44,
    end: 6.5,
  };

  const LANES = ["government", "research", "engineering"];
  // In lane gaps above the ground. The lowest lane sits close to it, which
  // leaves room above every other lane for the cat, its jump and a block.
  const LEVEL = { research: 0.55, engineering: 1.55, government: 2.55 };
  // Under all three, just off the ground, runs "side": part-time work, which the cat never visits.
  const ROWS = [...LANES, "side"];
  const lit = Object.fromEntries(ROWS.map((k) => [k, new Set(D.lanes[k])]));
  const START = -2.2; // month position of the cat on the opening screen
  const LAST = D.months - 0.55; // the cat stops in the current month
  const LEDGE = D.months + 1.5; // the dot goes on, to a month that is not built yet
  const HW = 0.7; // half the length of a lane change, in months
  const MOUTH = 7; // level pixels from the middle of the cat to where it picks up a dot

  // Where the cat changes lane, one entry per career stop plus the study gap.
  // It waits 2.1 months past each, or at rest, which keeps the dot, a little
  // ahead, from stopping on top of the next block.
  const JUMPS = [
    { at: 0.6, lane: "research", stop: 0 },
    { at: 11, lane: null },
    { at: 13, lane: "research", stop: 1, rest: 2.7 },
    { at: 17.3, lane: "engineering", stop: 2 },
    { at: 20.4, lane: "research", stop: 3 },
    { at: 24, lane: "government", stop: 4 },
    { at: 31, lane: "engineering", stop: 5 },
    { at: 38, lane: "government", stop: 6 },
  ];
  const hits = JUMPS.filter((j) => j.stop !== undefined);

  // Scroll is shared out half equally per stop and half by the months it covers.
  const edges = [START, ...hits.slice(1).map((j) => j.at - HW), LAST];
  const total = LAST - START;
  const cuts = [0];
  for (let i = 1; i < edges.length; i++)
    cuts.push(cuts[i - 1] + 0.5 / hits.length + (0.5 * (edges[i] - edges[i - 1])) / total);
  const monthAt = (u) => {
    const s = clamp((u - T.run) / (T.runEnd - T.run));
    for (let i = 1; i < cuts.length; i++)
      if (s <= cuts[i] || i === cuts.length - 1)
        return lerp(edges[i - 1], edges[i], clamp((s - cuts[i - 1]) / (cuts[i] - cuts[i - 1])));
    return LAST;
  };
  /** The career stop whose words show when the cat is at month m. */
  const stopOf = (m) => edges.slice(1, hits.length).filter((e) => m >= e + HW * 0.8).length;
  /** Scroll position, in screens, at which the cat has just settled at stop i. */
  const unitsAtStop = (i) => {
    const s = (hits[i].at + (hits[i].rest ?? 2.1) - edges[i]) / (edges[i + 1] - edges[i]);
    return T.run + (T.runEnd - T.run) * lerp(cuts[i], cuts[i + 1], clamp(s, 0.2, 0.8));
  };

  // ── The "?" blocks. Scrolling past one opens it quietly. One the visitor goes
  //    to, by a pounce, a button or a key, bursts and counts as theirs. ───────
  const LEAP = 0.6; // seconds in the air
  const asked = new Set(); // the stops they set off for
  const opened = new Set(); // and the ones they got to
  V6.pounces = 0; // tries at catching the dot, which always just gets away
  const leap = (counts) => {
    hop = LEAP;
    happy = LEAP + 0.5;
    nudged = performance.now() / 1000;
    if (counts) V6.pounces++;
    V6.sound?.("jump");
  };

  V6.level = {
    stops: hits.length,
    unitsAtStop,
    /** The stop at u: -1 on the opening screen, one past the last in the fall. */
    stopAt: (u) => (u < T.words ? -1 : u > T.fall ? hits.length : stopOf(monthAt(u))),
    /** The first block the cat has not reached at scroll position u, or -1. */
    nextAt: (u) => hits.findIndex((j) => monthAt(u) < j.at - 0.14),
    ask: (i) => asked.add(i),
    opened: () => opened.size,
    leap,
    nudge: () => (nudged = performance.now() / 1000),
    end: T.end,
    scene: () => scene,
    units: () => U ?? 0,
    pose: () => pose,
  };

  // ── State ─────────────────────────────────────────────────────────────────
  let U = null; // smoothed scroll position the dot follows
  let C = null; // the same, a little later: the cat
  let scene = "title";
  let pose = "idle"; // the sprite drawn last, for the tests
  let settle = 0; // months the cat runs on by itself to finish a jump
  let prevM = 0;
  let facing = 1;
  let stillFor = 1;
  let hop = 0; // seconds left of a leap
  let happy = 0;
  let burst = null; // the last block the visitor opened, and when
  let behind = 0; // blocks the cat has passed
  let nudged = -9; // when something last made the dot on the title jump
  let rest = 0; // seconds the cat has been sitting still in the level
  let born = null; // when the opening screen first drew
  let activeStop = -2;
  let shownDate = "";
  let shownCount = -1;
  const mouse = { x: 0, y: 0, on: false, sx: 0, sy: 0 };

  const palette = () => {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return {
      sky: v("--sky"),
      tone: v("--tone"),
      off: v("--off"),
      fg: v("--fg"),
      band: v("--band"),
      bandFg: v("--band-fg"),
      red: v("--red"),
    };
  };
  let P = palette();
  V6.onTheme = () => {
    P = palette();
    V6.nightfall();
    loop.redraw();
    V6.endLoop.redraw();
  };

  const MONTH = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const dateOf = (m) => {
    const i = clamp(Math.floor(m), 0, D.months - 1);
    return `${MONTH[i % 12]} ${D.origin + Math.floor(i / 12)}`;
  };

  /** The red screen closing in on the dot, as a circle of large pixels. */
  const iris = (ctx, cx, cy, R, w, bottom, q) => {
    if (R <= 0) return; // the last frame, when the page is hidden behind "For AI"
    ctx.fillStyle = P.red;
    if (R < q * 7) {
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const c = clamp(Math.round(R / (q * 15)), 1, 5) * q;
    const band = c * 4;
    const y0 = Math.max(0, Math.floor((cy - R - band) / c) * c);
    for (let y = y0; y < Math.min(bottom, cy + R + band); y += c) {
      const dy = y + c / 2 - cy;
      const inner = R * R - dy * dy;
      const half = inner > 0 ? Math.sqrt(inner) : -1;
      if (half > 0) {
        const x0 = Math.floor((cx - half) / c) * c;
        const x1 = Math.ceil((cx + half) / c) * c;
        ctx.fillRect(Math.max(0, x0), y, Math.min(w, x1) - Math.max(0, x0), c);
      }
      const outer = Math.sqrt(Math.max(0, (R + band) ** 2 - dy * dy));
      const gx0 = Math.max(0, Math.floor((cx - outer) / c));
      const gx1 = Math.min(Math.ceil(w / c), Math.ceil((cx + outer) / c));
      for (let gx = gx0; gx < gx1; gx++) {
        const d = Math.hypot(gx * c + c / 2 - cx, dy) - R;
        if (d < 0) continue;
        if (V6.dither(gx, Math.round(y / c), 0.8 * (1 - d / band))) ctx.fillRect(gx * c, y, c, c);
      }
    }
  };

  /**
   * How high the loose dot is above its "i" on the opening screen, in dots. It
   * drops in, hops to be noticed and then waits, because nothing should keep
   * moving beside words. Reaching for the button makes it hop again. No hop is
   * higher than the room under the bar, and a lower hop is a quicker one.
   */
  const arc = (x, height) => (x > 0 && x < 1 ? 4 * height * x * (1 - x) : 0);
  const dotHop = (t, room) => {
    if (V6.isStill() || V6.paused) return 0;
    born ??= t;
    const age = t - born;
    if (age < 0.34) return 7 * (1 - (age / 0.34) ** 2);
    const up = (since, height) => {
      const to = Math.min(height, room);
      return arc(since / (0.5 * Math.sqrt(to)), to);
    };
    return Math.max(
      up(age - 0.34, 1.2),
      up(age - 2.2, 1.3),
      up(age - 2.65, 0.8),
      up(age - 4, 1.3),
      up(age - 4.45, 0.8),
      up(t - nudged, 1.7)
    );
  };

  // ── One frame ─────────────────────────────────────────────────────────────
  const frame = (dt, t) => {
    if (!P.sky) P = palette(); // the stylesheet can arrive after the scripts
    const { ctx, w, h } = V6.fit(canvas);
    const top = bar.offsetHeight;
    const wide = w >= 720;
    const target = V6.isStill() ? 0 : clamp(-section.getBoundingClientRect().top / h, 0, T.end);
    const ease = (from, to, rate) =>
      from === null || V6.paused || V6.isStill() || Math.abs(to - from) > 1.4
        ? to
        : from + (to - from) * (1 - Math.exp(-dt * rate));
    U = ease(U, target, 14);
    C = ease(C, target, 8);

    const zoomed = smooth(span(U, T.pullA, T.pullB)); // 0 on the title, 1 in the level
    const dive = span(U, T.fall, T.end - 0.12); // the camera following the dot down
    const groundTitle = V6.isStill() ? h : h - titleBox.offsetHeight; // the calm layout puts the words below
    const groundLevel = h - levelBox.offsetHeight;
    // The panel is in place before its words appear, then rises with the fall.
    const ground = lerp(lerp(groundTitle, groundLevel, clamp(zoomed * 1.7)), -h * 0.25, dive);

    // World units are level pixels: x from January 2023, y up from the ground.
    const sky = groundLevel - top;
    const q = V6.pixel(w, sky);
    const bw = (wide ? 16 : 14) * q;
    const gap = clamp(Math.floor((sky * 0.25) / q), 16, 24); // in level pixels: a 12-pixel cat and a 3-pixel platform fit
    const poster = V6.poster(["Rin", "Huang"], { w, top, ground: groundTitle });
    const zoom0 = poster.cat.px / q;
    const zoom = Math.exp(lerp(Math.log(zoom0), 0, zoomed));
    const catX0 = START * bw;
    const perch = (groundTitle - poster.cat.foot) / zoom0; // the cat starts on top of the letters
    const thick = 3 * q; // a platform
    const small = Math.max(15, Math.round(2.4 * q)); // the words under the cat's feet
    const words = thick + small * 1.05; // from the top of a platform down to their baseline
    const lowest = Math.round(LEVEL.research * gap) * q;
    const side = q + thick; // the part-time line, just off the ground: once lit, both are black
    // Even the lowest lane is high enough for the words to fit between it and that line.
    const below = words + small * 0.24 + Math.max(3, q * 0.6);
    const raise = Math.max(0, Math.ceil(below + side - lowest));
    const height = (lane) =>
      lane === "side" ? side : lane ? Math.round(LEVEL[lane] * gap) * q + raise : 0;
    const legs = [
      { at: -99, y: perch },
      { at: -1.3, y: 0 },
      ...JUMPS.map((j) => ({ at: j.at, y: height(j.lane) })),
    ];
    const path = (m) => {
      for (let i = legs.length - 1; i > 0; i--) {
        const { at, y } = legs[i];
        if (m < at - HW) continue;
        if (m >= at + HW) return { y, air: 0 };
        const e = (m - at + HW) / (2 * HW);
        const from = legs[i - 1].y;
        return {
          y: lerp(from, y, smooth(e)) + 4 * e * (1 - e) * (7 * q + Math.abs(y - from) * 0.25),
          air: e,
          at,
        };
      }
      return { y: legs[0].y, air: 0 };
    };

    // If the scroll stops halfway through a jump, the cat finishes it anyway. It
    // aims a touch past the edge, because easing never quite reaches its target.
    const raw = monthAt(C);
    const over = path(raw);
    const idle = Math.abs(target - C) < 0.012 && !V6.keyRun && C > T.run;
    const wish = idle && over.air ? over.at + (over.air > 0.4 ? 1 : -1) * (HW + 0.03) - raw : 0;
    if (!V6.paused) settle += (wish - settle) * (1 - Math.exp(-dt * 9));
    const mC = raw + settle;
    const mU = monthAt(U);

    const camX = mC * bw;
    // Where the cat runs. On a phone that is just past the widest caption, 104px.
    const anchor = lerp(poster.cat.cx, wide ? w * 0.37 : poster.pad + 104 + 6 * q, zoomed);
    const X = (wx) => (wx - camX) * zoom + anchor;
    const Y = (wy) => ground - wy * zoom;
    const worldX = (sx) => catX0 + (sx - poster.cat.cx) / zoom0;
    const worldY = (sy) => (groundTitle - sy) / zoom0;

    // ── Sky and years ──
    ctx.fillStyle = P.sky;
    ctx.fillRect(0, 0, w, h);
    if (zoomed > 0) {
      const yp = (12 * bw) / 24.5;
      const base = Math.max(q * 3, (sky - 6 * yp) * 0.42);
      const years = [];
      for (let y = 0; y < Math.ceil(D.months / 12); y++) {
        const x0 = (y * 12 + 0.35) * bw;
        if (X(x0 + 12 * bw) < 0 || X(x0) > w) continue;
        for (const [gx, gy] of D.glyphs[String(D.origin + y)].dots)
          years.push({
            x: X(x0 + (gx + 0.5) * yp),
            y: Y(base + (5.5 - gy) * yp),
            r: yp * 0.47 * zoom,
          });
      }
      V6.discs(ctx, years, P.tone);
    }

    // ── The loose dot: where it is now ──
    const home = {
      x: worldX(poster.tittle.x),
      y: worldY(poster.tittle.y),
      r: poster.tittle.r / zoom0,
    };
    const lead = wide ? 2.35 : 2.05;
    const dotR = 3.1 * q;
    const idleBob = stillFor > 0.25 && !V6.paused ? Math.abs(Math.sin(t * 3.2)) * q * 1.6 : 0;
    const mDot = Math.min(mU + lead, LEDGE);
    const bounce = Math.abs(Math.sin(mDot * 2.6)) * 7 * q * (1 - span(mDot, LEDGE - 1.5, LEDGE));
    const dodge = arc(1 - hop / LEAP, 7 * q); // it springs up as the cat comes
    const flown = { x: mDot * bw, y: path(mDot).y + dotR + bounce + idleBob + dodge };
    const off = span(U, T.hopA, T.run + 0.12); // 0 on the "i", 1 in the level
    const headroom = Math.max(0.3, (poster.tittle.y - top - 4) / poster.tittle.r - 1); // the room above it
    const lift = (1 - zoomed) * dotHop(t, headroom) * home.r;
    const dot = {
      x: lerp(home.x, flown.x, off),
      y: lerp(home.y + lift, flown.y, off) + 4 * off * (1 - off) * 15 * q,
      r: lerp(home.r, dotR, off),
    };

    // ── Red screen, then the name on it ──
    const homeS = { x: X(home.x), y: Y(home.y), r: home.r * zoom };
    const shut = 1 - clamp((U - T.pullA) / (T.pullB - 0.04 - T.pullA));
    const far = Math.max(
      ...[
        [0, 0],
        [w, 0],
        [0, ground],
        [w, ground],
      ].map(([x, y]) => Math.hypot(x - homeS.x, y - homeS.y))
    );
    const R = shut >= 1 ? far * 1.2 : homeS.r + (far * 1.05 - homeS.r) * Math.pow(shut, 1.7);
    if (shut > 0) iris(ctx, homeS.x, homeS.y, R, w, ground, q);
    if (U < T.pullA)
      V6.stars(ctx, poster, { w, top, ground: groundTitle, t, shown: 1 - U / T.pullA });

    // The name stays behind on the road, small, and fades out as the run gets going.
    const left = 1 - span(mC, -0.6, 1.8);
    if (X(worldX(poster.right)) > -20 && left > 0) {
      ctx.globalAlpha = left;
      const reach = poster.pitch * 3.4;
      const live = mouse.on && zoomed < 0.05;
      const onRed = [];
      const onSky = [];
      for (const d of poster.dots) {
        const p = { x: X(worldX(d.x)), y: Y(worldY(d.y)), r: (d.r / zoom0) * zoom };
        if (live) {
          const dx = p.x - mouse.sx;
          const dy = p.y - mouse.sy;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < reach) {
            const k = (1 - dist / reach) ** 2;
            p.x += (dx / dist) * k * poster.pitch * 1.1;
            p.y += (dy / dist) * k * poster.pitch * 1.1;
            p.r *= 1 - k * 0.35;
          }
        }
        (Math.hypot(p.x - homeS.x, p.y - homeS.y) < R ? onRed : onSky).push(p);
      }
      V6.discs(ctx, onSky, P.fg);
      V6.discs(ctx, onRed, V6.COL.ink);
      ctx.globalAlpha = 1;
    }

    // ── Platforms: one block per month worked, lit once the cat has passed ──
    const catLane = [...JUMPS].reverse().find((j) => mC >= j.at + HW * 0.4)?.lane;
    if (zoomed > 0.3) {
      ctx.font = `700 ${Math.round(q * 2.2 + 1)}px "DM Sans Variable", sans-serif`;
      ctx.textBaseline = "middle";
      for (const lane of ROWS) {
        for (const m of lit[lane]) {
          const x = X(m * bw);
          if (x > w || x + bw * zoom < 0) continue;
          const on = m + 0.35 < mC;
          const under = lane === catLane && Math.floor(mC) === m;
          const k = clamp((mC - m) / 0.5);
          const pop = on && k < 1 ? Math.sin(k * Math.PI) * q : 0;
          ctx.fillStyle = under ? P.red : on ? P.fg : P.off;
          ctx.fillRect(
            Math.round(x),
            Math.round(Y(height(lane) + pop)),
            Math.ceil(bw * zoom) - q,
            Math.round(thick * zoom)
          );
        }
      }
      for (const s of D.stops) {
        const x = X(s.from * bw);
        if (x > w || x < -bw * 2) continue;
        const done = s.from + 0.35 < mC;
        const under = s.track === catLane && Math.floor(mC) === s.from;
        // On a phone a long name is wider than its month, so its block grows to hold it.
        const block = Math.ceil(bw * zoom) - q;
        const more = Math.ceil(ctx.measureText(s.short).width + q * 2.8) - block;
        if (more > 0) {
          ctx.fillStyle = under ? P.red : done ? P.fg : P.off;
          ctx.fillRect(
            Math.round(x) + block - 1,
            Math.round(Y(height(s.track))),
            more + 1,
            Math.round(thick * zoom)
          );
        }
        ctx.fillStyle = under ? V6.COL.ink : done ? P.sky : P.fg;
        ctx.fillText(s.short, x + q * 1.4, Y(height(s.track)) + thick / 2 + 1);
      }
      // No stop tells the story of the part-time line, so its name stays in view: it
      // waits at the edge of the screen until the end of the line takes it along.
      const long = Math.ceil(ctx.measureText(D.side.name).width + q * 2.8);
      const sideEnd = X((D.side.to + 1) * bw) - q;
      const sideX = Math.min(Math.max(X(D.side.from * bw), poster.pad), sideEnd - long);
      if (sideX < w && sideEnd > 0) {
        const done = D.side.from + 0.35 < mC;
        ctx.fillStyle = done ? P.fg : P.off;
        ctx.fillRect(Math.round(sideX), Math.round(Y(side)), long, Math.round(thick * zoom));
        ctx.fillStyle = done ? P.sky : P.fg;
        ctx.fillText(D.side.name, sideX + q * 1.4, Y(side) + thick / 2 + 1);
      }

      // One small dot for each month still ahead. Running through them picks
      // them up, and they also show which way the path goes.
      const ahead = [];
      const reach = mC + (facing * MOUTH * q) / bw;
      for (let m = 0; m < D.months; m++) {
        const x = X((m + 0.5) * bw);
        if (x < -bw || x > w + bw) continue;
        const y = Y(path(m + 0.5).y + 6 * q);
        const since = reach - (m + 0.5);
        if (since < 0) ahead.push({ x, y, r: 1.1 * q * zoom });
        else if (since < 0.45 && stillFor < 0.15) {
          const d = (2 + since * 12) * q;
          ctx.fillStyle = P.fg;
          for (const [i, j] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ])
            ctx.fillRect(x + i * d - q / 2, y + j * d * 0.7 - q / 2, q, q);
        }
      }
      V6.discs(ctx, ahead, P.fg);
    }

    // ── Question blocks: the cat's head knocks a figure out of each one ──
    if (zoomed > 0.6) {
      const size = 9 * q;
      const boxY = (j) => Math.max(top + 2 * q, Y(path(j.at - 0.1).y + 11.5 * q) - size);
      for (const j of hits) {
        const x = X((j.at - 0.1) * bw) - size / 2;
        const since = mC - (j.at - 0.1);
        if (x > w + 40 || since > 0.3) continue; // a block is gone once it is hit
        const knock = since > 0 ? (since / 0.3) * 4 * q : 0;
        const s = size * (1 - smooth(clamp(since / 0.3)));
        ctx.fillStyle = P.red;
        ctx.fillRect(
          Math.round(x + (size - s) / 2),
          Math.round(boxY(j) - knock + (size - s) / 2),
          s,
          s
        );
        if (since > 0) continue;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "center";
        ctx.fillStyle = V6.COL.ink;
        ctx.font = `600 ${7.4 * q}px Bitcount, monospace`;
        ctx.fillText("?", x + size / 2, boxY(j) + size * 0.76);
        ctx.textAlign = "left";
      }

      const since = burst ? (t - burst.at) / 0.55 : 1;
      if (since < 1) {
        const at = { x: X((burst.j.at - 0.1) * bw), y: boxY(burst.j) + size / 2 };
        const d = (5 + 13 * (1 - (1 - since) ** 2)) * q;
        const s = Math.max(2, 2.4 * q * (1 - since));
        ctx.fillStyle = P.red;
        for (let k = 0; k < 8; k++) {
          const turn = (k * Math.PI) / 4 + 0.2;
          ctx.fillRect(at.x + Math.cos(turn) * d - s / 2, at.y + Math.sin(turn) * d - s / 2, s, s);
        }
      }

      // It flies to the top corner and stays there until the next one pushes it off
      // the screen. The cat on the top platform comes closest to it: under a low sky
      // it first moves up and then shrinks, so that neither it nor its caption touches.
      let k = -1;
      hits.forEach((j, i) => mC > j.at - 0.1 && (k = i));
      const most = Math.min((wide ? 15 : 11) * q, w * 0.12); // any wider and it meets the next block
      const note = Math.max(14, Math.round(most * 0.2));
      const roof = sky - height("government"); // the room above the top platform
      ctx.font = `500 ${most}px Bitcount, monospace`;
      const long = Math.max(
        ...hits
          .filter((j) => j.lane === "government")
          .map((j) => ctx.measureText(D.stops[j.stop].figure).width)
      );
      const beside = (most * (anchor - 7 * q - poster.pad)) / long; // this size ends before the cat
      const above = (roof - 15 * q) / 0.62; // and this one fits over its ears
      const atop = Math.min(most, above) > beside;
      const under = roof - q - note * 1.7; // the lowest line on which the caption clears the platform
      const fits = Math.round(Math.min(most, (under - 2 * q) / 0.62, atop ? above : beside));
      const big = Math.max(14, fits); // no window is this low, but the canvas ignores a size below 0
      const line = Math.min((wide ? 4 : 3) * q + big * 0.62, under, atop ? roof - 13 * q : under);
      const corner = { x: poster.pad, y: top + line };
      const figure = (i, since) => {
        const e = smooth(clamp(since / 0.9));
        const from = { x: X((hits[i].at - 0.1) * bw) - size / 2, y: boxY(hits[i]) + size * 0.4 };
        ctx.font = `500 ${lerp(big * 0.45, big, e)}px Bitcount, monospace`;
        ctx.fillText(
          D.stops[hits[i].stop].figure,
          lerp(from.x, corner.x, e),
          lerp(from.y, corner.y, e)
        );
        if (e < 0.9) return;
        ctx.font = `700 ${note}px "DM Sans Variable", sans-serif`; // what it counts, once it has settled
        ctx.fillText(D.stops[hits[i].stop].unit, corner.x, corner.y + note * 1.45);
      };
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = P.fg;
      if (k >= 0) {
        ctx.save();
        ctx.translate(0, ground - groundLevel); // it leaves with the level when the dot falls
        const since = mC - (hits[k].at - 0.1);
        figure(k, since);
        if (k > 0 && since < 0.4) {
          ctx.translate(0, -(big + note * 2 + 3 * q) * smooth(since / 0.4));
          figure(k - 1, 9);
        }
        ctx.restore();
      }

      // This month, and three after it that nobody has built yet.
      const fx = X(D.months * bw);
      if (fx < w + 60) {
        const fy = Y(height("government"));
        ctx.fillStyle = P.fg;
        ctx.fillRect(Math.round(fx - 1.5 * q), Math.round(fy - 17 * q), q, 17 * q);
        ctx.font = `500 ${9 * q}px Bitcount, monospace`;
        ctx.fillText("Now", fx + q, fy - 11 * q);
        ctx.strokeStyle = P.fg;
        ctx.lineWidth = Math.max(1.5, q * 0.4);
        ctx.setLineDash([q * 1.5, q * 1.5]);
        for (let k = 0; k < 3; k++) {
          const gone = k === 1 ? clamp((U - T.fall) * 9) : 0; // the dot falls through this one
          if (gone >= 1) continue;
          ctx.strokeRect(
            Math.round(fx + k * bw) + 1,
            Math.round(fy + gone * 10 * q) + 1,
            bw - q - 2,
            thick - 2
          );
        }
        ctx.setLineDash([]);
      }
    }

    // ── The cat ──
    const here = path(mC);
    const v = (mC - prevM) / Math.max(dt, 1e-3);
    prevM = mC;
    const running = Math.abs(v) > 0.2 && C > T.run - 0.02;
    stillFor = running ? 0 : stillFor + dt;
    if (running) facing = v < 0 ? -1 : 1;
    hop = Math.max(0, hop - dt);
    happy = Math.max(0, happy - dt);
    const cq = q * zoom;
    const room = Math.max(0, (Y(here.y) - 12.5 * cq - top) / zoom); // it never jumps behind the header
    const up = Math.min(arc(1 - hop / LEAP, here.air ? 3 * q : 10 * q), room);
    const feet = { x: mC * bw, y: here.y + up };
    let name;
    if (running || here.air || (hop > 0 && C > T.run)) {
      name = here.air || hop > 0 ? "runA" : Math.floor(mC * 3.4) % 2 ? "runB" : "runA";
    } else {
      const eye = { x: X(feet.x), y: Y(feet.y) - 7 * cq };
      const look =
        C > T.hopA
          ? { x: X(dot.x), y: Y(dot.y) }
          : mouse.on
            ? { x: mouse.sx, y: mouse.sy }
            : { x: X(dot.x), y: Y(dot.y) };
      const blinking = !V6.paused && !V6.isStill() && t % 3.7 < 0.13;
      name = happy > 0 ? "happy" : blinking ? "blink" : V6.look(look.x - eye.x, look.y - eye.y);
    }
    pose = name;
    const size = V6.spriteSize(name);
    const catAt = { x: X(feet.x) - (size.w * cq) / 2, y: Y(feet.y) - size.h * cq };

    // Dust, and the dot's trail, then the dot in front of everything but the cat.
    if (running && !here.air) {
      ctx.fillStyle = P.fg;
      for (let k = 0; k < 3; k++) {
        const n = Math.floor(mC * 7) + k;
        ctx.fillRect(
          X(feet.x) - facing * (12 + k * 3.5 + (n % 3)) * q,
          Y(feet.y) - (1 + (n % 2)) * q,
          q * (k ? 1 : 1.5),
          q
        );
      }
    }
    const fall = clamp((U - T.fall) / (T.land - T.fall)); // 0 on the ledge, 1 on Signal's "i"
    if (off >= 1 && !fall && Math.abs(target - U) > 0.004) {
      const trail = [];
      for (let k = 1; k <= 3; k++) {
        const m = mDot - k * 0.2;
        trail.push({
          x: X(m * bw),
          y: Y(path(m).y + dotR + Math.abs(Math.sin(m * 2.6)) * 7 * q),
          r: dotR * (0.62 - k * 0.14),
        });
      }
      V6.discs(ctx, trail, P.red);
    }
    if (!fall) {
      const white = clamp(shut * 1.6 - 0.35); // the dot is paper on red, then red on paper
      const at = { x: X(dot.x), y: Y(dot.y), r: dot.r * zoom };
      // Passing a "?" block, red on red needs an edge.
      if (off >= 1 && hits.some((j) => Math.abs(mDot - j.at) < 0.7))
        V6.discs(ctx, [{ ...at, r: at.r + q }], P.sky);
      V6.discs(ctx, [at], P.red);
      if (white > 0) V6.discs(ctx, [{ ...at, r: at.r * white }], V6.COL.paper);
    }
    V6.sprite(ctx, name, catAt.x, catAt.y, Math.max(1, cq), { flip: facing < 0 });

    // The count goes under the cat's feet, the one spot no figure, block or other
    // lane ever covers. Until the visitor has moved on by themselves, a hint there
    // says how, except at the last stop, which has no ? after it.
    rest = scene === "level" && !running && !here.air && !hop ? rest + dt : 0;
    const hint =
      asked.size < 2 && !V6.pounces && rest > 1 && !V6.paused && stopOf(mC) < hits.length - 1;
    const say =
      burst && t - burst.at < 1.5 ? `${opened.size} of ${hits.length} open` : hint ? V6.howTo : "";
    if (say && scene === "level") {
      ctx.font = `700 ${small}px "DM Sans Variable", sans-serif`;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = P.fg;
      const long = ctx.measureText(say).width;
      const free = X(dot.x) - dotR - q - long; // it stops short of the dot
      // Before the first block the cat is still on the name or the ground, with no
      // room under its feet, so the hint takes the corner where the answers will go.
      if (mC < hits[0].at - 0.1) ctx.fillText(say, poster.pad, top + 4 * q + small);
      else
        ctx.fillText(
          say,
          Math.max(poster.pad, Math.min(X(feet.x) - long / 2, free)),
          Y(here.y) + words
        );
    }

    // ── Ground, and the dot falling through it to the next section ──
    ctx.fillStyle = P.band;
    ctx.fillRect(0, Math.round(ground), w, h - ground + 1);
    // Until it lands, the heading's own dot is hidden. The class goes on only
    // while this canvas is on screen, so the heading is whole in every other case.
    const flying = !V6.isStill() && fall < 1 && target < T.end;
    word.classList.toggle("flying", flying);
    if (fall > 0 && flying) {
      const s = stage.getBoundingClientRect();
      const g = landing.getBoundingClientRect();
      const x = lerp(X(flown.x), g.left - s.left + g.width / 2, smooth(fall));
      const y = lerp(groundLevel - flown.y, g.top - s.top + g.height / 2, fall ** 1.8);
      V6.discs(ctx, [{ x, y, r: lerp(dotR, g.width / 2, smooth(fall)) }], P.red);
    }

    scene = U < T.words ? "title" : dive > 0.04 ? "fall" : "level";
    if (stage.dataset.scene !== scene) stage.dataset.scene = scene;

    // ── Minimap: the site's career lights, one per month ──
    if (scene === "level") {
      const s = stage.getBoundingClientRect();
      const m0 = mapEl.getBoundingClientRect();
      const cw = m0.width / D.months;
      const ch = m0.height / ROWS.length;
      ["government", "engineering", "research", "side"].forEach((lane, row) => {
        for (let m = 0; m < D.months; m++) {
          const has = lit[lane].has(m);
          const on = has && m + 0.35 < mC;
          ctx.fillStyle = on ? P.bandFg : has ? "#6F6A60" : "#2C2A27";
          if (lane === catLane && Math.floor(mC) === m) ctx.fillStyle = P.red;
          ctx.fillRect(
            m0.left - s.left + m * cw,
            m0.top - s.top + row * ch,
            Math.max(1, cw - 1.5),
            Math.max(1, ch - (ch < 4 ? 1 : 2))
          );
        }
      });
    }

    // ── Which words are showing ──
    const now = scene === "level" ? stopOf(mC) : -1;
    if (now !== activeStop) {
      if (now >= 0 && activeStop >= -1) V6.sound?.("stop", now);
      activeStop = now;
      stopEls.forEach((el, i) => el.classList.toggle("on", i === now));
    }

    // ── A question the visitor went for is theirs once the cat hits its block ──
    if (scene === "level") {
      const passed = hits.filter((j) => mC >= j.at - 0.1).length;
      const last = passed - 1;
      if (asked.has(last) && (passed > behind || !opened.has(last))) {
        opened.add(last);
        burst = { j: hits[last], at: t };
        V6.tally?.();
      }
      behind = passed;
    }
    const label = dateOf(mC);
    if (label !== shownDate) dateEl.textContent = shownDate = label;
    const count = clamp(Math.floor(mC + 0.5 + (MOUTH * q) / bw), 0, D.months);
    if (count !== shownCount) countEl.textContent = `${(shownCount = count)}/${D.months} months`;

    // ── Held arrow keys run the level by scrolling the page. A question they reach
    //    is the visitor's. That goes by where the page is, not where the dot is,
    //    because the dot and the cat both glide on after the key is let go. ──
    if (V6.keyRun) {
      V6.scrollBy(V6.keyRun * h * 0.85 * dt);
      const coming = stopOf(monthAt(-section.getBoundingClientRect().top / h));
      if (V6.keyRun > 0 && scene === "level" && mC < hits[coming].at - 0.1) asked.add(coming);
    }
    if (mouse.on) {
      const k = 1 - Math.exp(-dt * 16);
      mouse.sx += (mouse.x - mouse.sx) * k;
      mouse.sy += (mouse.y - mouse.sy) * k;
    }
  };

  const loop = V6.loop(canvas, frame);
  V6.runLoop = loop;

  // ── Input ─────────────────────────────────────────────────────────────────
  V6.listenTo(stage, "pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    if (!mouse.on) {
      mouse.sx = e.clientX - r.left;
      mouse.sy = e.clientY - r.top;
    }
    Object.assign(mouse, {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      on: e.pointerType !== "touch",
    });
    if (V6.isStill() || V6.paused) loop.redraw();
  });
  V6.listenTo(stage, "pointerleave", () => (mouse.on = false));
  document.fonts?.ready.then(loop.redraw);
}
