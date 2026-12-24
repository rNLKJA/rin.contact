/*
 * The last screen is the first one again, with new words: "Hire me". It arrives
 * with the dot missing from its "i". The dot drops in as you scroll, bounces
 * off the letters and lands. It has nowhere left to run, so the next pounce is
 * the one that works: the cat knocks it off the "i" and sits down with it.
 */
export default function end() {
  const V6 = window.V6;
  const { clamp, lerp, smooth, span } = V6;
  const section = document.getElementById("hire");
  const stage = section.querySelector(".stage");
  const canvas = stage.querySelector("canvas");
  const box = stage.querySelector(".title-text");
  const tell = stage.querySelector(".tries");
  const bar = document.querySelector(".bar");
  let S = null;

  // home: the dot is on its "i". catch: the cat is in the air. held: it has the
  // dot. free: another click let the dot go, and it is on its way back.
  const LENGTH = { catch: 1.05, free: 0.7 }; // seconds
  const HIT = 0.42; // how far into the catch the two meet
  let state = "home";
  let clock = 0;
  let rest = 0; // seconds since the dot landed, for the hint
  const line = () => ["Caught it,", V6.pounces === 1 ? "first try." : `on try ${V6.pounces}.`];

  const set = (next) => {
    state = next;
    clock = 0;
  };
  /** What a click does here. False means the dot has not landed yet. */
  V6.lastPounce = () => {
    if (S === null || span(S, 0.52, 0.9) < 1) return false;
    if (state === "home") {
      V6.pounces++;
      V6.sound?.("jump");
      set("catch");
    } else if (state === "held") {
      tell.textContent = "";
      set("free");
    }
    return true;
  };

  const frame = (dt, t) => {
    const { ctx, w, h } = V6.fit(canvas);
    const r = section.getBoundingClientRect();
    // 0 as the section reaches the top of the window, 1 when it lets go.
    const target = V6.isStill() ? 1 : clamp((h * 0.25 - r.top) / (r.height - h * 0.8));
    S =
      S === null || V6.paused || Math.abs(target - S) > 0.6
        ? target
        : S + (target - S) * (1 - Math.exp(-dt * 12));

    const ground = h - box.offsetHeight;
    const p = V6.poster(["Hire", "me"], { w, top: bar.offsetHeight, ground });
    ctx.fillStyle = V6.COL.red;
    ctx.fillRect(0, 0, w, h);
    // On a phone the cat's words sit on the row beside it, so that row stays clear.
    V6.stars(ctx, p, { w, top: bar.offsetHeight, ground, t, clear: p.wide ? 0 : 14 * p.cat.px });
    ctx.fillStyle = V6.COL.ink;
    ctx.fillRect(0, ground, w, h - ground);
    V6.discs(ctx, p.dots, V6.COL.ink);

    // Two arcs: in from the right over the cat, off the top of the last letter,
    // then home. The dot is paper-white, because the screen itself is red.
    const a = span(S, 0.05, 0.52);
    const b = span(S, 0.52, 0.9);
    const step = {
      x: p.wide ? p.right - p.pitch * 2 : w - p.pad - p.pitch * 2,
      y: p.tittle.y + p.pitch * 1.6,
    };
    const dot =
      b > 0
        ? {
            x: lerp(step.x, p.tittle.x, b),
            y: lerp(step.y, p.tittle.y, b) - 4 * b * (1 - b) * p.pitch * 3,
          }
        : { x: lerp(w * 1.1, step.x, a), y: lerp(-h * 0.2, step.y, a * a) };
    dot.r = p.tittle.r;
    const landed = b >= 1;
    if (landed !== frame.was) {
      frame.was = landed;
      rest = 0;
      if (!landed)
        set("home"); // scrolling back starts it over
      else if (!V6.isStill()) V6.sound?.("home");
    }
    rest += dt;

    const { px, cx, foot } = p.cat;
    const cat = { x: cx, y: foot }; // the middle of its feet
    const ball = Math.max(dot.r * 0.8, 1.7 * px);
    const paws = { x: cx - 0.5 * px, y: foot - ball - 0.8 * px, r: ball };
    let name = landed
      ? "happy"
      : !V6.paused && t % 3.7 < 0.13
        ? "blink"
        : V6.look(dot.x - cx, dot.y - (foot - 7 * px));
    let grip = 0; // 0 with the dot free, 1 with it between the cat's paws
    let sparks = 0;
    if (!landed) cat.y -= 4 * smooth(b) * (1 - smooth(b)) * px * 2;

    clock += dt;
    const e = LENGTH[state] ? clamp(clock / LENGTH[state]) : 1;
    if (state === "catch") {
      // Up to the dot, slowing as it rises; then down, the dot falling after it.
      const top = { x: dot.x, y: dot.y + dot.r * 0.5 + 12 * px };
      const up = clamp(e / HIT);
      const down = clamp((e - HIT) / (1 - HIT));
      cat.x = down ? lerp(top.x, cx, down) : lerp(cx, top.x, up);
      cat.y = down ? lerp(top.y, foot, down * down) : lerp(foot, top.y, 1 - (1 - up) ** 2);
      name = down ? "happy" : "runA";
      if (down) {
        if (clock - dt < HIT * LENGTH.catch) V6.sound?.("caught");
        sparks = down;
        dot.x = lerp(dot.x, paws.x, down);
        dot.y = lerp(dot.y, paws.y, down * down) - 4 * down * (1 - down) * p.pitch * 2.4;
        dot.r = lerp(dot.r, paws.r, down);
        grip = down;
      }
      if (e >= 1) {
        set("held");
        tell.textContent = line().join(" ");
      }
    } else if (state === "held") {
      Object.assign(dot, paws);
      grip = 1;
    } else if (state === "free") {
      const k = smooth(e);
      grip = 1 - k;
      Object.assign(dot, {
        x: lerp(paws.x, dot.x, k),
        y: lerp(paws.y, dot.y, k) - 4 * k * (1 - k) * p.pitch * 3,
        r: lerp(paws.r, dot.r, k),
      });
      name = V6.look(dot.x - cx, dot.y - (foot - 7 * px));
      if (e >= 1) set("home");
    }

    const flying = name === "runA";
    const drawDot = () => {
      // White on a white cat needs the cat's own black outline.
      if (grip)
        V6.discs(ctx, [{ ...dot, r: dot.r + 0.9 * px * Math.min(1, grip * 3) }], V6.COL.ink);
      V6.discs(ctx, [dot], V6.COL.paper);
    };
    if (!grip) drawDot();
    // In the air it is side-on, with its head, the front 12 pixels, under the dot.
    V6.sprite(ctx, name, cat.x - 6 * px, cat.y - 12 * px, px, { flip: flying });
    if (grip) drawDot();

    if (sparks > 0 && sparks < 0.5) {
      ctx.fillStyle = V6.COL.paper;
      const d = p.tittle.r * (1.3 + sparks * 5);
      const q = Math.max(3, px * 0.5 * (1 - sparks));
      for (let k = 0; k < 8; k++) {
        const turn = (k * Math.PI) / 4 + 0.4;
        ctx.fillRect(
          p.tittle.x + Math.cos(turn) * d - q / 2,
          p.tittle.y + Math.sin(turn) * d - q / 2,
          q,
          q
        );
      }
    }

    // Beside the cat on a phone, over its head on a wide screen.
    if (V6.isStill() || !landed) return;
    const words =
      state === "held"
        ? line()
        : state === "home" && rest > 0.9 && !V6.paused
          ? [`${V6.press} to`, "pounce"]
          : [];
    if (!words.length) return;
    const free = foot - Math.max(...p.dots.map((d) => d.y + d.r)); // under the letters, on a phone
    const size = p.wide
      ? Math.min(p.pitch * 1.7, (foot - 12.6 * px - bar.offsetHeight) / 2.2)
      : Math.min((cx - 7.5 * px - p.pad) / 4.9, 5 * px, free / 2.1);
    ctx.font = `500 ${size}px Bitcount, monospace`;
    ctx.fillStyle = V6.COL.ink;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = p.wide ? "center" : "left";
    const x = p.wide ? cx : p.pad;
    const y = p.wide
      ? foot - 12.6 * px - size * 0.28
      : foot - Math.min(6 * px - size * 0.9, free / 2 - size * 0.8);
    words.forEach((text, i) => ctx.fillText(text, x, y - (words.length - 1 - i) * size * 0.95));
    ctx.textAlign = "left";
  };
  V6.endLoop = V6.loop(canvas, frame);
  document.fonts?.ready.then(V6.endLoop.redraw);
}
