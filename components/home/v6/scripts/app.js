/*
 * The controls around the story: menu, the plain-text view for AI, the
 * Next and Pause buttons, the pounce, the arrow keys and the rolling score.
 */
export default function app() {
  const V6 = window.V6;
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const run = $("#career");
  const stage = run.querySelector(".stage");
  const bar = $(".bar");
  const level = V6.level;

  $$("[data-sprite]").forEach((el) => (el.innerHTML = V6.spriteSVG(el.dataset.sprite)));

  // ── Theme ─────────────────────────────────────────────────────────────────
  // The site's own setting, so it holds on every page. Its buttons are in
  // V6Home.jsx; here the drawings only follow it.
  const themed = new MutationObserver(() => V6.onTheme());
  themed.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  V6.onLeave(() => themed.disconnect());

  // ── The page for people, or the page for machines ─────────────────────────
  const reader = $("#reader");
  const main = $("#main-content");
  const ai = $("#ai");
  let kept = 0;
  const showAI = (on, focus = true) => {
    stop();
    if (on) kept = scrollY;
    reader.textContent = on ? "For people" : "For AI";
    main.hidden = on;
    ai.hidden = !on;
    V6.scroll(on ? 0 : kept);
    if (!on) restore(); // the window may have changed meanwhile
    $(".skip").hash = on ? "ai" : "main-content";
    if (on && focus) ai.querySelector("h1").focus({ preventScroll: true });
    V6.runLoop.redraw();
  };
  // The view and the long jumps are steps in the browser's history, so Back undoes them.
  // Next.js keeps its own notes in history.state, this address among them, and gets
  // lost without them. So add to what is there and never wipe it.
  const address = (how, hash) => {
    const at = location.pathname + location.search + hash;
    history[how]({ ...history.state, url: at, as: at, ai: hash === "#ai" }, "", at);
  };
  const step = (hash) => address("pushState", hash);
  V6.listenTo(reader, "click", () => {
    if (ai.hidden) {
      step("#ai");
      showAI(true);
    } else if (history.state?.ai) history.back();
    else {
      address("replaceState", "");
      showAI(false);
    }
  });
  V6.listen("popstate", () => {
    stop(); // Back also calls off a jump that is still on its way
    const on = location.hash === "#ai";
    if (on === ai.hidden) showAI(on, false);
  });
  const menu = $("#menu");
  const menuButton = $(".menu");
  let closeMenu = () => menu.hidePopover();
  const label = (open) => (menuButton.textContent = open ? "Close" : "Menu");
  V6.listenTo(menu, "beforetoggle", (e) => label(e.newState === "open"));
  if (!("popover" in HTMLElement.prototype)) {
    // Phones too old for popovers (iOS 16) open the same menu with a class.
    const show = (open) => {
      menu.classList.toggle("open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      label(open);
    };
    closeMenu = () => show(false);
    V6.listenTo(menuButton, "click", () => show(!menu.classList.contains("open")));
    show(false);
  }
  /** Cmd, Ctrl or Shift with a click asks for a new tab or window: the browser's business. */
  const elsewhere = (e) => e.metaKey || e.ctrlKey || e.shiftKey;
  V6.listenTo(bar, "click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || elsewhere(e)) return;
    if (!ai.hidden) showAI(false);
    closeMenu();
    if (V6.isStill()) return; // in the calm layout they are plain links
    const land = (el) => () => byKeyboard(e) && el.focus({ preventScroll: true });
    if (a.hash === "#level") {
      e.preventDefault();
      step(a.hash);
      visit(0, 1200, land(next));
    }
    if (a.hash === "#hire") {
      e.preventDefault();
      step(a.hash);
      toEnd(land($("#hire .btn")));
    }
  });
  V6.listenTo($("#copy"), "click", async () => {
    const say = ai.querySelector(".say");
    try {
      await navigator.clipboard.writeText(ai.querySelector("pre").textContent);
      say.textContent = "Copied. Paste it into your assistant.";
    } catch {
      getSelection().selectAllChildren(ai.querySelector("pre"));
      say.textContent = "Selected. Press Ctrl or Cmd and C to copy.";
    }
  });

  // ── Moving through the level ──────────────────────────────────────────────
  const screenOf = (units) => run.offsetTop + units * stage.offsetHeight;
  const signalY = () =>
    $("#signal .chapter").getBoundingClientRect().top +
    scrollY -
    bar.offsetHeight -
    innerHeight * 0.06;
  let glide = 0;
  let aim = null; // where the running glide will end
  const stop = () => {
    cancelAnimationFrame(glide);
    aim = null;
  };
  /** Scroll to y over a moment, and give way at once to any other input. */
  const go = (y, ms, then, ease = V6.smooth) => {
    if (aim !== null && Math.abs(aim - y) < 2) return; // already on the way there
    stop();
    if (V6.isStill() || V6.paused) {
      V6.scroll(y);
      return then?.();
    }
    const from = scrollY;
    const t0 = performance.now();
    aim = y;
    const step = (now) => {
      const e = V6.clamp((now - t0) / ms);
      V6.scroll(V6.lerp(from, y, ease(e)));
      if (e < 1) glide = requestAnimationFrame(step);
      else {
        aim = null;
        then?.();
      }
    };
    glide = requestAnimationFrame(step);
  };
  for (const type of ["wheel", "touchmove"]) V6.listen(type, stop, { passive: true });
  // Only presses that are meant to add up leave a running glide alone.
  V6.listen("pointerdown", (e) => !e.target.closest?.(".next, .pounce, .run canvas") && stop(), {
    passive: true,
  });
  V6.listen("click", (e) => e.target.closest?.('a[href^="#"]:not([data-start])') && stop(), {
    capture: true,
  });
  V6.listen("keydown", (e) => !["Enter", " ", "Tab", "Shift"].includes(e.key) && stop());
  let here = true;
  V6.onLeave(() => {
    here = false;
    stop();
    root.classList.remove("paused");
  });

  const next = $(".next");
  const byKeyboard = (e) => e.detail === 0;
  /** A mouse or a finger leaves focus on the button, and a dialog that closes hands it back. */
  const letGo = (e) => byKeyboard(e) || e.currentTarget.blur();
  const panels = [...run.querySelectorAll(".stop")];
  /** Go to a stop because the visitor asked to: its "?" counts as theirs. */
  const visit = (i, ms, then, ease) => {
    level.ask(i);
    run.querySelector(".tries").textContent =
      `Question ${i + 1} of ${level.stops}. ${panels[i].querySelector(".chapter").textContent} ${V6.data.stops[i].said}.`;
    go(screenOf(level.unitsAtStop(i)), ms, then, ease);
  };
  /** The next question that is still shut, or -1 past the last. Pressing twice moves two on. */
  const following = () => level.nextAt(((aim ?? scrollY) - run.offsetTop) / stage.offsetHeight);
  V6.listenTo($("[data-start]"), "click", (e) => {
    if (V6.isStill() || elsewhere(e)) return;
    e.preventDefault();
    letGo(e);
    visit(0, 2200, () => byKeyboard(e) && next.focus({ preventScroll: true }));
  });
  V6.listenTo(next, "click", (e) => {
    const i = following();
    letGo(e);
    if (i >= 0) return visit(i, 1500);
    go(signalY(), 2600, () => byKeyboard(e) && $(".word").focus({ preventScroll: true }));
  });
  /** The last screen, from just before the dot lands. */
  const end = $("#hire");
  const framed = () => end.offsetTop + end.offsetHeight - end.querySelector(".stage").offsetHeight;
  const toEnd = (then) => {
    if (Math.abs(end.offsetTop - scrollY) > innerHeight) V6.scroll(end.offsetTop);
    go(framed(), 1700, then);
  };

  // ── The pounce: click or tap the scene, or use the button that appears when
  //    it has keyboard focus ─────────────────────────────────────────────────
  const starter = $("[data-start]");
  const pounce = () => {
    if (V6.isStill() || V6.paused) return;
    const scene = level.scene();
    if (scene === "fall" || (scene === "title" && aim === null)) return level.leap(false); // a hop: the button starts the story
    const i = following();
    level.leap(true);
    if (i < 0)
      go(signalY(), 2600); // it jumps off the end of the road
    else visit(i, 1300, null, (e) => 1 - (1 - e) ** 3);
  };
  const finish = () => {
    if (V6.isStill() || V6.paused) return;
    // A footer that wraps in very large text pushes this screen up. Bring it back first.
    if (scrollY > framed() + 8) go(framed(), 450, V6.lastPounce);
    else V6.lastPounce() || toEnd();
  };
  for (const el of [run.querySelector("canvas"), run.querySelector(".pounce")])
    V6.listenTo(el, "click", pounce);
  for (const el of [end.querySelector("canvas"), end.querySelector(".pounce")])
    V6.listenTo(el, "click", finish);
  for (const type of ["pointerenter", "focus"]) V6.listenTo(starter, type, level.nudge);

  /** The visitor's own line in the score, made only from what they really did. */
  V6.tally = () => {
    const s = (n) => (n === 1 ? "" : "s");
    const { secs, edited } = V6.play;
    const did = [
      level.opened() > 1 && `${level.opened()} of ${level.stops} questions opened`,
      secs && `one made-up number caught in ${secs} second${s(secs)}`,
      edited && "one edit that did not get past the log",
    ].filter(Boolean);
    const yours = $(".yours");
    yours.hidden = !did.length;
    yours.textContent = `Yours: ${new Intl.ListFormat("en-AU").format(did)}.`;
  };

  // The words of a scene that has scrolled past stay in the page for screen
  // readers and AI, so if focus lands in them, scroll back to where they show.
  // Coming back from another tab or window lands focus as well, and that is nobody
  // moving: the reader stays where they are.
  let returning = false;
  V6.listen("focus", () => {
    returning = true;
    setTimeout(() => (returning = false));
  });
  const strayed = () => !returning && !V6.isStill() && aim === null;
  V6.listenTo(run.querySelector(".title-text"), "focusin", () => {
    if (strayed() && level.scene() !== "title") V6.scroll(screenOf(0));
  });
  V6.listenTo(run.querySelector(".level-text"), "focusin", () => {
    const scene = level.scene(); // from above it is the first stop, from below the last
    if (strayed() && scene !== "level")
      V6.scroll(screenOf(level.unitsAtStop(scene === "title" ? 0 : level.stops - 1)));
  });

  // ── Keeping the visitor's place ───────────────────────────────────────────
  // For a phone that is turned, a window that is resized, a reload, and the way Back
  // from another page, where Next.js goes to the top or to the section in the address.
  // By the time a browser reports a new size it has already laid the page out again,
  // so the place is noted on every scroll, under this step of the browser's history.
  const spots = [
    run,
    ...$$(".stop"),
    ...$$("#signal .wrap > *, #people .wrap > *, #score .wrap > *, #hire"),
  ];
  const scenery = run.querySelector("canvas"); // its height ignores a phone's folding address bar
  const shape = () => `${V6.isStill()} ${root.clientWidth} ${scenery.offsetHeight}`;
  /** The stylesheet can arrive after the scripts. */
  const styled = () => getComputedStyle(root).getPropertyValue("--sky") !== "";
  /** This step's name: the browser's own, or in older ones the name Next.js gives it. */
  const slot = () => window.navigation?.currentEntry?.key ?? history.state?.key;
  const recall = () => {
    try {
      return JSON.parse(sessionStorage.getItem(`v6-place-${slot()}`));
    } catch {
      return null;
    }
  };
  const known = recall(); // read before the first note
  let shaped = shape();
  let place = null;
  const note = () => {
    if (!main.isConnected || main.hidden || !styled()) return;
    if (!place) shaped = shape();
    if (shape() !== shaped) return;
    const edge = bar.offsetHeight;
    const units = -run.getBoundingClientRect().top / stage.offsetHeight;
    if (!V6.isStill() && units < level.end) {
      const i = level.stopAt(units) + 1;
      place = { units, i, top: i ? edge : 0, part: 0 };
    } else {
      // The last thing that starts in the top half of the window. Hidden ones have no height.
      let i = spots.length;
      let r;
      do r = spots[--i].getBoundingClientRect();
      while (i && (!r.height || r.top > innerHeight / 2));
      place = {
        units: i > level.stops ? null : i ? level.unitsAtStop(i - 1) : 0,
        i,
        top: r.top,
        part: (edge - r.top) / r.height,
      };
    }
    try {
      if (slot()) sessionStorage.setItem(`v6-place-${slot()}`, JSON.stringify(place));
    } catch {}
  };
  /** Scroll to a place noted earlier, whatever the layout is now. */
  const backTo = ({ units, i, top, part }) => {
    if (units !== null && !V6.isStill()) return V6.scroll(screenOf(units));
    const r = spots[i].getBoundingClientRect();
    V6.scrollBy(
      r.top - (part > 0 ? bar.offsetHeight - part * r.height : Math.min(top, innerHeight / 2))
    );
  };
  const restore = () => {
    if (main.hidden || shape() === shaped) return;
    shaped = shape();
    if (!place) return;
    stop();
    backTo(place);
  };
  V6.listen("scroll", note, { passive: true });
  V6.listen("resize", restore);
  // Where a site changes pages without a reload and scrolls smoothly, Firefox answers Back
  // with a glide of its own, which would carry on past this place. So as the visitor leaves,
  // that step is marked as V6's to restore. Everywhere else the browser goes on doing it.
  const changing = ({ destination: to }) => {
    if (to.sameDocument && new URL(to.url).pathname !== location.pathname)
      history.scrollRestoration = "manual";
  };
  history.scrollRestoration = "auto";
  window.navigation?.addEventListener("navigate", changing);
  V6.onLeave(() => {
    window.navigation?.removeEventListener("navigate", changing);
    history.scrollRestoration = "auto"; // for the page that comes next
  });

  const inLevel = () => {
    const r = run.getBoundingClientRect();
    return !V6.isStill() && !main.hidden && r.top < innerHeight * 0.5 && r.bottom > innerHeight;
  };
  const typing = (el) => el?.closest?.("input, textarea, select, pre, [contenteditable]");
  V6.listen("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!dir || e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || !inLevel()) return;
    e.preventDefault();
    if (V6.paused) return V6.scrollBy(dir * innerHeight * 0.2);
    V6.keyRun = dir;
  });
  const release = () => (V6.keyRun = 0);
  V6.listen("keyup", release);
  V6.listen("blur", release);

  const pause = $(".pause");
  V6.listenTo(pause, "click", () => {
    V6.paused = !V6.paused;
    pause.textContent = V6.paused ? "Play" : "Pause";
    root.classList.toggle("paused", V6.paused);
    $$(".pounce").forEach((b) => (b.disabled = V6.paused));
    V6.runLoop.redraw();
    V6.endLoop.redraw();
  });

  // ── The score rolls up once, when each row comes into view ────────────────
  const roll = (el) => {
    const goal = Number(el.textContent);
    const t0 = performance.now();
    const step = (now) => {
      const e = V6.clamp((now - t0) / 900);
      const n = String(Math.round(goal * (1 - (1 - e) ** 3)));
      el.textContent = n;
      el.dataset.zeros = "0".repeat(3 - n.length);
      if (e < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        if (!V6.isStill()) roll(e.target);
      }),
    { threshold: 0.5 }
  );
  $$(".score .n").forEach((el) => seen.observe(el));

  // Below the level the red dot ends the headings, as their full stop, and drops
  // in the first time each one is seen.
  const dots = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        dots.unobserve(e.target);
        e.target.classList.add("in");
      }),
    { rootMargin: "0px 0px -12%" }
  );
  $$(".dot").forEach((el) => dots.observe(el));

  V6.ready = true; // everything above ran, so the story layout can stay

  // ── Opening in the right place ────────────────────────────────────────────
  // Visitors who come back, or reload, go to where they were. Otherwise, if the address
  // ends in a section's name, go where the links to it go: the browser stops short of the
  // first job and of the last screen, and a site that changes pages without a reload jumps
  // before V6 is laid out. Anyone who has already started to move is left alone.
  if (location.hash === "#ai") showAI(true, false);
  let moved = false;
  for (const type of ["wheel", "touchmove", "pointerdown", "keydown"])
    V6.listen(type, () => (moved = true), { passive: true });
  const arrive = () => {
    if (!here || moved || main.hidden) return;
    if (known) return backTo(known);
    const id = location.hash.slice(1);
    const story = !V6.isStill();
    if (story && ["career", "level"].includes(id)) visit(0, 1200);
    else if (story && ["hire", "contact"].includes(id)) toEnd();
    else document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  };
  const frame = () => new Promise(requestAnimationFrame);
  (async () => {
    if (document.readyState !== "complete")
      await new Promise((ok) => V6.listen("load", ok, { once: true }));
    while (here && !styled()) await frame();
    if (known) arrive(); // at once, so that the wrong place hardly shows
    await frame(); // for the stylesheet to ask for its fonts
    await document.fonts.ready;
    await frame();
    await frame(); // by now the browser and the site have done their own scrolling
    arrive();
  })();

  // ── Test addresses: ?at=signal:0.2, ?at=stop:3, ?at=u:0.5 and ?view=ai ─────
  // Only in a build made with NEXT_PUBLIC_V6_TESTS=1, never on the live site.
  if (process.env.NEXT_PUBLIC_V6_TESTS !== "1") return;
  const query = new URLSearchParams(location.search);
  const at = query.get("at");
  if (query.get("view") === "ai") showAI(true, false);
  if (at) {
    moved = true;
    history.scrollRestoration = "manual";
    const [id, amount = "0"] = at.split(":");
    const jump = () => {
      if (id === "stop") return V6.scroll(screenOf(level.unitsAtStop(Number(amount))));
      if (id === "u") return V6.scroll(screenOf(Number(amount)));
      if (id === "signal" && amount === "0") return V6.scroll(signalY());
      const el = document.getElementById(id);
      const room = Math.max(0, el.offsetHeight - innerHeight);
      V6.scroll(el.getBoundingClientRect().top + scrollY + room * Number(amount));
    };
    jump();
    document.fonts.ready.then(jump);
  }
}
