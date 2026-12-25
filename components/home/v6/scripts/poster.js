/*
 * A poster is two words set in the site's own dot letters, standing on a ground
 * line, with the cat beside them and one loose dot on the "i". The opening
 * screen ("Rin Huang") and the last one ("Hire me") are both posters.
 */
export default function poster() {
  const V6 = window.V6;
  const isTittle = ([, y]) => y < 0;

  /** The page's side margin (--edge), so that drawn words line up with written ones. */
  let edge = 0;
  let edgeAt = 0;
  V6.edge = (w) => {
    if (w !== edgeAt) {
      edgeAt = w;
      edge = Math.round(parseFloat(getComputedStyle(document.querySelector(".bar")).paddingLeft));
    }
    return edge;
  };

  /**
   * Screen geometry, in CSS px. w is the stage width, top and ground bound the
   * sky. Wide stages share one dot size and seat the cat beside the words.
   * Narrow ones set each word to the full width and put the cat underneath.
   */
  V6.poster = (words, { w, top, ground }) => {
    const [a, b] = words.map((t) => V6.data.glyphs[t]);
    const sky = ground - top;
    const wide = w >= 720 && w > sky * 1.35;
    const pad = V6.edge(w);
    const rowsB = 1 + Math.max(...b.dots.map(([, y]) => y));
    let pa, pb, ya, yb, cat;
    if (wide) {
      pa = pb = Math.max(
        7,
        Math.min(
          (w - 2 * pad) / Math.max(a.w + (b.w < a.w ? 11 : 0), b.w),
          (sky - 14) / (rowsB + 8.6)
        )
      );
      yb = ground - rowsB * pb;
      ya = yb - 7 * pa;
      const px = pa * 0.75;
      cat =
        b.w > a.w
          ? { px, cx: pad + (a.w + (b.w - a.w) / 2 + 0.6) * pa, foot: yb + pb } // on the lower word
          : { px, cx: pad + (a.w + 1.5) * pa + 6 * px, foot: ground }; // on the ground beside them
    } else {
      const fit = (sky * 0.64) / (7.6 + (0.6 + rowsB) * (a.w / b.w));
      pa = Math.min((w - 2 * pad) / a.w, fit);
      pb = (pa * a.w) / b.w;
      ya = top + 16 + pa * 1.5;
      yb = ya + 6 * pa + 1.1 * Math.min(pa, pb);
      const room = ground - (yb + rowsB * pb) - 10;
      const px = Math.max(5, Math.min(room / 12, 20, (w * 0.56) / 12));
      cat = { px, cx: w - pad - 6 * px, foot: ground };
    }
    const place = (g, x0, y0, p) =>
      g.dots
        .filter((d) => !isTittle(d))
        .map(([x, y]) => ({ x: x0 + (x + 0.5) * p, y: y0 + (y + 0.5) * p, r: p * 0.47 }));
    const loose = a.dots.filter(isTittle);
    const mean = loose.reduce((s, [x]) => s + x, 0) / loose.length;
    return {
      wide,
      pad,
      pitch: pa,
      cat,
      dots: [...place(a, pad, ya, pa), ...place(b, pad, yb, pb)],
      tittle: { x: pad + (mean + 0.5) * pa, y: ya - 0.55 * pa, r: pa * 0.92 },
      left: pad,
      right: pad + Math.max(a.w * pa, b.w * pb),
    };
  };

  /** Fill a list of circles in one path. */
  V6.discs = (ctx, list, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const { x, y, r } of list) {
      if (r <= 0) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  };

  // ── Night: in the dark theme, stars come out on the two red screens ────────
  let dusk = -9; // when the theme last changed
  V6.nightfall = () => (dusk = performance.now() / 1000);
  let skyFor = "";
  let sky = [];
  /** Stars in the open part of a poster's sky, always in the same places. */
  V6.stars = (ctx, p, { w, top, ground, t, shown = 1, clear = 0 }) => {
    if (document.documentElement.dataset.theme !== "dark" || shown <= 0) return;
    const key = [p.pitch, p.cat.cx, w, top, ground].map(Math.round).join();
    if (key !== skyFor) {
      skyFor = key;
      sky = [];
      let seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const { px, cx, foot } = p.cat;
      const loose = { ...p.tittle, r: p.tittle.r * 2 };
      const near = (x, y, d) => Math.hypot(d.x - x, d.y - y) < d.r + p.pitch * 0.42;
      const many = Math.max(20, (w * (ground - top)) / 15000);
      for (let tries = 0; tries < 900 && sky.length < many; tries++) {
        const x = random() * w;
        const y = top + 8 + random() * (ground - top - 16);
        const r = Math.max(
          1.6,
          Math.min(p.pitch, 40) * (0.05 + 0.06 * random()) + (w < 720 ? 0.7 : 0)
        );
        const cat = Math.abs(x - cx) < 9 * px && y > foot - 23 * px; // room for its jump and for words over it
        if (!cat && !near(x, y, loose) && !p.dots.some((d) => near(x, y, d))) sky.push({ x, y, r });
      }
    }
    const still = V6.isStill() || V6.paused;
    const out = sky.filter((s) => s.y < ground - clear);
    ctx.globalAlpha = shown;
    V6.discs(
      ctx,
      still ? out : out.map((s, i) => ({ ...s, r: s.r * V6.span(t - dusk - i * 0.012, 0, 0.35) })),
      V6.COL.paper
    );
    ctx.globalAlpha = 1;
  };

  /** The sitting cat with its eyes turned one pixel towards (dx, dy). */
  const looks = {};
  V6.look = (dx, dy) => {
    const d = Math.hypot(dx, dy) || 1;
    let x = Math.sign(Math.round((dx / d) * 1.2));
    let y = Math.sign(Math.round((dy / d) * 1.2));
    // Up and across at once would run an eye into the outline of its head.
    if (y < 0 && x) Math.abs(dx) > Math.abs(dy) ? (y = 0) : (x = 0);
    const key = `look${x}${y}`;
    if (!looks[key]) {
      const rows = V6.SPRITES.idle.slice();
      rows[4] = rows[5] = "KWWWWWWWWWWK";
      for (const r of [4 + y, 5 + y])
        rows[r] = [...rows[r]].map((c, i) => (i === 3 + x || i === 8 + x ? "K" : c)).join("");
      V6.SPRITES[key] = rows;
      looks[key] = true;
    }
    return key;
  };
}
