/*
 * Signal, as two short games built on what the product really does.
 *
 * Round 1 is its checking rule: every figure in an AI summary has to appear in
 * the computed numbers. Round 2 is its log: each record is hashed together with
 * the hash before it, so editing one record changes every fingerprint after it.
 */
export default function signal() {
  const V6 = window.V6;

  // ── Round 1: find the made-up number ──────────────────────────────────────
  const round = document.getElementById("round1");
  const draft = round.querySelector(".draft");
  const big = round.querySelector(".big");
  const why = round.querySelector(".why");
  const bars = [...round.querySelectorAll(".chart li")].map((li) => ({
    li,
    n: Number(li.querySelector("b").textContent),
    month: li.querySelector("span").textContent,
  }));
  const MONTHS = {
    Jan: "January",
    Feb: "February",
    Mar: "March",
    Apr: "April",
    May: "May",
    Jun: "June",
  };

  // Three dots to a row, filled from the bottom: a dot is one chase.
  const rows = Math.ceil(Math.max(...bars.map((b) => b.n)) / 3);
  for (const { li, n } of bars) {
    if (li.querySelector("svg")) continue; // drawn already, before a second start
    let dots = "";
    for (let i = 0; i < n; i++)
      dots += `<circle cx="${(i % 3) + 0.5}" cy="${rows - Math.floor(i / 3) - 0.5}" r="0.41"/>`;
    li.insertAdjacentHTML(
      "afterbegin",
      `<svg viewBox="0 0 3 ${rows}" aria-hidden="true">${dots}</svg>`
    );
  }

  /** The rule itself: which figures in this sentence are not in the data? */
  const madeUp = (sentence, data) =>
    (sentence.match(/\d+/g) || []).map(Number).filter((n) => !data.includes(n));

  /** On a phone the reply opens off the screen, so bring it into view. */
  const show = (el) =>
    el.scrollIntoView({
      block: "nearest",
      behavior: V6.isStill() || V6.paused ? "instant" : "smooth",
    });

  /** Scroll until all of `last` shows, but never so far that `first` goes under the bar. */
  const reveal = (first, last) => {
    const room =
      first.getBoundingClientRect().top - document.querySelector(".bar").offsetHeight - 12;
    const need = last.getBoundingClientRect().bottom + 16 - innerHeight;
    scrollBy({
      top: room < 0 ? room : Math.min(room, Math.max(0, need)),
      behavior: V6.isStill() || V6.paused ? "instant" : "smooth",
    });
  };

  let seenAt = 0;
  new IntersectionObserver(
    (entries, io) => {
      if (!entries[0].isIntersecting) return;
      seenAt = performance.now();
      io.disconnect();
    },
    { threshold: 0.6 }
  ).observe(draft);

  const plainTime = (ms) => (ms < 1 ? "less than a millisecond" : `${Math.round(ms)} milliseconds`);
  V6.listenTo(draft, "click", (e) => {
    const b = e.target.closest("button");
    if (!b || round.classList.contains("caught")) return;
    const t0 = performance.now();
    const fakes = madeUp(
      draft.textContent,
      bars.map((x) => x.n)
    );
    const rule = performance.now() - t0;
    const n = Number(b.dataset.n);
    if (!fakes.includes(n)) {
      b.classList.add("right");
      const bar = bars.find((x) => x.n === n);
      why.textContent = `${n} is real. The chart shows ${n} dots in ${MONTHS[bar.month]}.`;
      V6.sound?.("miss");
      show(round.querySelector(".say"));
      return;
    }
    const secs = Math.max(1, Math.round((t0 - (seenAt || t0)) / 1000));
    round.classList.add("caught");
    b.classList.add("wrong");
    bars.find((x) => x.month === "Mar").li.classList.add("hit");
    big.hidden = false;
    why.textContent = `March had 14. You found it in ${secs} second${secs === 1 ? "" : "s"}, and the rule running on this page needed ${plainTime(rule)}. Ask Signal about a crime trend and it checks the AI's answer this way before you read it. When a number fails, it sends a plain version instead and writes the rejection in its log.`;
    V6.sound?.("caught");
    show(round.querySelector(".say"));
    V6.play.secs = secs;
    V6.tally?.();
    sign(`You rejected 11 in ${secs} s`);
  });

  // ── Round 2: try to hide it ───────────────────────────────────────────────
  const items = [...document.querySelectorAll(".chain li")];
  const inputs = items.map((li) => li.querySelector("input"));
  const erase = document.getElementById("erase");
  const verdict = document.querySelector(".verdict");
  const guard = document.querySelector(".guard"); // the cat on the log, pleased when it catches an edit
  const original = inputs.map((i) => i.value);
  const WORD = ["No", "One", "Two", "Three", "All four"];
  let sealed = null;

  const fingerprints = async (texts) => {
    const out = [];
    for (const text of texts) out.push(await V6.sha(`${out.at(-1) || "start"}|${text}`));
    return out;
  };
  const short = (hex) => `${hex.slice(0, 4)} ${hex.slice(4, 8)}`;

  let run = 0;
  const update = async (quiet) => {
    const id = ++run;
    sealed ||= await fingerprints(original);
    const now = await fingerprints(inputs.map((i) => i.value));
    if (id !== run) return; // a newer keystroke is already being worked out
    let bad = 0;
    now.forEach((hex, i) => {
      const broken = hex !== sealed[i];
      bad += broken;
      items[i].classList.toggle("bad", broken);
      items[i].querySelector("code").textContent = short(hex);
      items[i].querySelector("em").textContent = broken
        ? `Should be ${short(sealed[i])}`
        : "Matches the log";
    });
    erase.textContent = bad ? "Put it back" : "Erase the rejection";
    if (guard.classList.contains("hop") !== bad > 0) {
      guard.classList.toggle("hop", bad > 0);
      guard.innerHTML = V6.spriteSVG(bad ? "happy" : "idle");
    }
    if (quiet) return;
    if (bad) {
      V6.play.edited = true;
      V6.tally?.();
    }
    verdict.textContent = bad
      ? `Caught again. ${WORD[bad]} fingerprint${bad === 1 ? " no longer matches" : "s no longer match"}, so anyone checking the log can see where it was changed.`
      : "All four fingerprints match.";
  };
  /** The visitor's own catch becomes the second record, unless they have already edited the log. */
  const sign = (text) => {
    if (!window.crypto?.subtle || inputs.some((i, k) => i.value !== original[k])) return;
    inputs[1].value = original[1] = text;
    sealed = null;
    update(true);
  };
  inputs.forEach((i) => V6.listenTo(i, "input", () => update()));
  V6.listenTo(erase, "click", async () => {
    const dirty = inputs.some((i, k) => i.value !== original[k]);
    if (dirty) inputs.forEach((i, k) => (i.value = original[k]));
    else inputs[1].value = "Approved: 11 is fine";
    await update();
    reveal(items[1], verdict); // from the record that changed to what it did
    V6.sound?.(dirty ? "stop" : "caught");
  });
  if (window.crypto?.subtle) update(true);
  else document.getElementById("round2").hidden = true; // no secure context, no real hashes
}
