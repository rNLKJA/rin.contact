/**
 * V6, the English homepage: one red dot, and the site's cat chasing it through
 * every job, onto Signal and onto "Hire me".
 *
 * This file is the layout and the fixed lines. The words that come from the
 * record are in content.js, the look is in v6.css, and the game is in scripts/.
 * Every word is in the HTML, so search engines, screen readers and AI tools get
 * the whole story without running a script. The scripts own the page once they
 * start, so nothing here holds state: React must not redraw what they changed.
 *
 * V6 brings its own header, <main> and footer (`ownShell` in pages/_app.jsx).
 */
import { Fragment, memo, useEffect, useLayoutEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import Router from "next/router";
import { useTheme } from "@/contexts/ThemeContext";
import MorseHello from "@/components/home/MorseHello";
import { CALM, HEAD_SCRIPT } from "./layout";
import start from "./scripts";
import css from "./styles.data";

// A file, not a page, so its links are plain ones: next/link would try to open it in place.
const PLAIN_TEXT = "/llms.txt";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Starts the scripts with the page and stops them when it goes. */
function useV6(level) {
  useBeforePaint(() => {
    const root = document.documentElement;
    const calm = window.matchMedia(CALM);
    // First in line on a resize, so whatever draws or scrolls next sees the right layout.
    const set = () => root.classList.toggle("still", calm.matches);
    const changed = () => window.dispatchEvent(new Event("resize"));
    root.classList.add("js");
    set();
    window.addEventListener("resize", set);
    calm.addEventListener("change", changed);
    // Career, Hire me and For AI are steps in the browser's history that V6 answers itself.
    Router.beforePopState(({ as }) => new URL(as, window.location.origin).pathname !== "/");
    try {
      start(level);
    } catch (error) {
      root.classList.remove("js"); // show the plain page
      window.reportError?.(error);
    }
    return () => {
      window.V6?.leave?.();
      Router.beforePopState(() => true);
      window.removeEventListener("resize", set);
      calm.removeEventListener("change", changed);
      root.classList.remove("js", "still", "paused");
    };
  }, [level]);
}

function ThemeButton({ className }) {
  const { resolved, toggle } = useTheme();
  return (
    <button
      className={className}
      type="button"
      data-theme-toggle=""
      aria-pressed={resolved === "dark"}
      onClick={toggle}
    >
      Dark
    </button>
  );
}

function SoundButton({ className }) {
  return (
    <button className={className} type="button" data-sound="" aria-pressed="false">
      Sound
    </button>
  );
}

/** The homepage in Chinese. A real link, so it also works before the scripts do. */
function ChineseLink({ className = "" }) {
  return (
    <Link
      className={`lang ${className}`}
      href="/"
      locale="zh-Hans"
      lang="zh-Hans"
      hrefLang="zh-Hans"
    >
      中文
    </Link>
  );
}

/** A line whose **bold** words carry the evidence. */
function Rich({ text }) {
  return text
    .split("**")
    .map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));
}

/** "Signal" in dots. Its "i" has no dot in the letters: the red one lands there. */
function SignalWord({ w, dots }) {
  const letters = dots.filter(([, y]) => y >= 0).map(([x, y]) => `M${x + 0.5} ${y + 0.5}h0`);
  return (
    <svg viewBox={`0 -1.6 ${w} 8.6`} aria-hidden="true" focusable="false">
      <path d={letters.join("")} />
      <circle cx="7" cy="-0.55" r="0.92" />
    </svg>
  );
}

const CHART = [
  [12, "Jan"],
  [15, "Feb"],
  [14, "Mar"],
  [18, "Apr"],
  [22, "May"],
  [27, "Jun"],
];
const RECORDS = [
  "Asked: are chases up?",
  "Rejected: 11 is made up",
  "Sent the plain version",
  "Answer delivered",
];

function Bar() {
  return (
    <header className="bar" role="banner">
      <a className="brand" href="#main-content">
        <span className="face" data-sprite="face" aria-hidden="true" />
        <span className="brand-name">Rin Huang</span>
      </a>
      <nav id="menu" popover="auto" aria-label="Main">
        <a href="#level">Career</a>
        <a href="#signal">Signal</a>
        <Link href="/projects/">Projects</Link>
        <Link href="/blog/">Writing</Link>
        <Link href="/resume/">Résumé</Link>
        <span className="menu-tools">
          <ThemeButton />
          <SoundButton />
          <ChineseLink />
        </span>
      </nav>
      <div className="tools">
        <button id="reader" type="button">
          For AI
        </button>
        <SoundButton className="wide" />
        <ThemeButton className="wide" />
        <ChineseLink className="wide" />
        <button className="menu" type="button" popoverTarget="menu">
          Menu
        </button>
        <a className="hire" href="#hire">
          Hire me
        </a>
      </div>
    </header>
  );
}

function Career({ stops, beside }) {
  return (
    <section id="career" className="run">
      <div className="stage" data-scene="title">
        <h1 className="name">Rin Huang</h1>
        <canvas aria-hidden="true" />

        <div className="title-text" data-guide="hero-intro">
          <div className="who" data-guide="home-title">
            <p className="role">
              Senior Data Analyst at <span>South Australia Police</span>, in Adelaide.
            </p>
            <p className="does">
              Before this, at the state&apos;s consumer and business regulator, I designed the
              inspection schedule for 1,500+ licensed sites
              <span className="roomy">
                {" "}
                and answered 24+ urgent ministerial and Cabinet requests
              </span>
              . I&apos;m open to senior data roles and AI governance work.
            </p>
          </div>
          <div className="go">
            <a className="btn" href="#level" data-start="">
              Follow the dot
            </a>
            <Link className="btn ghost" href="/resume/">
              Read the résumé
            </Link>
            <p className="aim">Seven stops, seven questions. Open them all.</p>
          </div>
        </div>

        <div className="level-text" id="level">
          <div className="hud">
            <span className="date" aria-hidden="true">
              Jan 2023
            </span>
            <span className="map" aria-hidden="true" />
            <span className="count" aria-hidden="true" />
            <span className="sr tries" role="status" />
            <span className="hud-tools">
              <button className="pause" type="button">
                Pause
              </button>
              <a className="skip-on" href="#signal">
                <span>
                  Skip<span className="far"> to Signal</span>
                </span>
              </a>
              <button className="pounce" type="button">
                Pounce
              </button>
              <button className="next" type="button">
                Next
              </button>
            </span>
          </div>
          <h2 className="sr">Career since 2023, one question at each stop</h2>
          <ol className="stops">
            {stops.map((s) => (
              <li className="stop" key={s.org}>
                <h3 className="chapter">
                  {s.chapter[0]} <span>{s.chapter[1]}</span>
                </h3>
                <div className="job">
                  <p className="what">
                    {s.title}{" "}
                    <span>
                      {s.org}, <span className="when">{s.period}</span>
                    </span>
                  </p>
                  <p className="line">
                    <Rich text={s.line} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="beside">
            <Rich text={beside} />
          </p>
        </div>
      </div>
    </section>
  );
}

function Signal({ word, links }) {
  return (
    <section id="signal" className="signal">
      <div className="wrap">
        <p className="chapter">
          And one of my own: <span>who checks the AI?</span>
        </p>
        <h2 className="word" tabIndex={-1}>
          <span className="sr">Signal</span>
          <SignalWord {...word} />
        </h2>
        <div className="intro">
          <p className="lead">
            AI can write a report in seconds, and it can get a number wrong just as fast.
          </p>
          <p>
            I built Signal, an AI governance layer for government data. Ask it about a crime trend
            and it checks every figure in the AI&apos;s answer against the data. Every answer leaves
            a record that shows if someone edits it later. It also drafts the records the Australian
            Government&apos;s AI policy asks for. It&apos;s my own product, and its live demo runs
            on public crime statistics from South Australia and New York.
          </p>
        </div>

        <div className="round" id="round1">
          <h3>One of these numbers is made up. Which one?</h3>
          <div className="table">
            <p className="draft">
              The cat chased{" "}
              <button type="button" data-n="12">
                12
              </button>{" "}
              dots in January and{" "}
              <button type="button" data-n="27">
                27
              </button>{" "}
              in June, after dipping to{" "}
              <button type="button" data-n="11">
                11
              </button>{" "}
              in March.
            </p>
            <figure className="chart">
              <ol aria-label="Dots chased each month">
                {CHART.map(([n, month]) => (
                  <li key={month}>
                    <b>{n}</b>
                    <span>{month}</span>
                  </li>
                ))}
              </ol>
              <figcaption>Dots chased each month. This is example data.</figcaption>
            </figure>
          </div>
          <div className="say" role="status">
            <p className="big" hidden>
              Caught.
            </p>
            <p className="why">
              The chart is the data. The sentence stands in for an AI summary, with one number made
              up.
            </p>
          </div>
        </div>

        <div className="round" id="round2">
          <h3>
            Now try to hide the mistake<span className="dot">.</span>
          </h3>
          <p className="how">
            This is a small model of Signal&apos;s log. Each record carries the fingerprint of the
            one before it. Rewrite any line and watch what happens to the lines after it.
          </p>
          <div className="log">
            <div className="guard" data-sprite="idle" aria-hidden="true" />
            <ol className="chain">
              {RECORDS.map((text, i) => (
                <li key={text}>
                  <label htmlFor={`rec${i + 1}`}>Record {i + 1}</label>
                  <input
                    id={`rec${i + 1}`}
                    defaultValue={text}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <code />
                  <em />
                </li>
              ))}
            </ol>
          </div>
          <div className="acts">
            <button className="btn" type="button" id="erase">
              Erase the rejection
            </button>
            <p className="verdict" role="status">
              All four fingerprints match.
            </p>
          </div>
          <p className="note">
            The fingerprints are real SHA-256 hashes, worked out in your browser.
          </p>
        </div>

        <p className="more">
          <Link className="btn" href={links.page}>
            Read the case study
          </Link>{" "}
          <a className="btn ghost" href={links.demo}>
            Open the live demo
          </a>{" "}
          <a className="btn ghost" href={links.code}>
            See the code
          </a>
        </p>
      </div>
    </section>
  );
}

function People({ quotes }) {
  return (
    <section id="people" className="people">
      <div className="wrap">
        <h2>
          Would they recommend me<span className="dot ask">?</span>
        </h2>
        <div className="quotes">
          {quotes.map(({ name, who, lead, said }) => (
            <figure key={name}>
              <blockquote>
                {lead && (
                  <>
                    <span className="lead-in">{lead}</span>{" "}
                  </>
                )}
                {said}
              </blockquote>
              <figcaption>
                <strong>{name}</strong> {who}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Fact({ value, href }) {
  if (!href) return value;
  return href.startsWith("/") ? <Link href={href}>{value}</Link> : <a href={href}>{value}</a>;
}

function Score({ facts, score }) {
  return (
    <section id="score" className="score">
      <div className="wrap">
        <h2>
          What&apos;s the score so far<span className="dot ask">?</span>
        </h2>
        <div className="card">
          <div className="portrait" data-sprite="idle" aria-hidden="true" />
          <dl>
            {facts.map((f) => (
              <div key={f.what}>
                <dt>{f.what}</dt>
                <dd>
                  <Fact {...f} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <ul>
          {/* The arcade zeros are drawn by CSS, so the text itself reads "39 projects". */}
          {score.map(({ n, what, more, href }) => (
            <li key={what}>
              <Link href={href}>
                <span className="n" data-zeros={"0".repeat(Math.max(0, 3 - String(n).length))}>
                  {n}
                </span>
                <span>
                  <strong>{what}</strong> <small>{more}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="note">Counted from this site&apos;s own records.</p>
        <p className="yours" hidden />
      </div>
    </section>
  );
}

function Hire({ email }) {
  return (
    <section id="hire" className="end">
      <div className="stage">
        <h2 className="name">Hire me</h2>
        <canvas aria-hidden="true" />
        {/* About ten places on the site link to /#contact. */}
        <div className="title-text" id="contact">
          <div className="who">
            <p className="role">What&apos;s your question?</p>
            <p className="does">
              I&apos;m open to senior data science and analytics roles, and to work in AI and data
              governance. I&apos;m in Adelaide, and open to roles here or remote in Australia.
            </p>
          </div>
          <div className="go">
            <Link className="btn" href="/resume/">
              Read the résumé
            </Link>
            <a className="btn ghost" href={`mailto:${email}`}>
              {email}
            </a>
            <button className="pounce" type="button">
              Pounce
            </button>
            <span className="sr tries" role="status" />
          </div>
        </div>
      </div>
    </section>
  );
}

function V6Home(props) {
  const { signal, stops, beside, facts, quotes, score, markdown, email, linkedin, github, level } =
    props;
  useV6(level);
  return (
    <div data-own-scroll="">
      <Head>
        <link
          key="v6-markdown"
          rel="alternate"
          type="text/markdown"
          href="/index.md"
          title="Plain text for AI assistants"
        />
        <script key="v6-layout" dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <a className="skip" href="#main-content">
        Skip to the content
      </a>
      <Bar />

      <main id="main-content">
        {/* Where the site guide's first stop scrolls to. The opening itself is pinned. */}
        <div id="hero" />
        <Career stops={stops} beside={beside} />
        <Signal word={level.glyphs.Signal} links={signal} />
        <People quotes={quotes} />
        <Score facts={facts} score={score} />
        <Hire email={email} />
      </main>

      <main id="ai" className="ai" hidden>
        <div className="wrap">
          <h1 tabIndex={-1}>What an AI reads</h1>
          <p className="lead">
            This page has a plain-text twin, so an assistant can find the facts in one request. Copy
            it into ChatGPT or Claude if you want a second opinion on my fit for a role.
          </p>
          <p className="acts">
            <button className="btn" type="button" id="copy">
              Copy the facts
            </button>{" "}
            <a className="btn ghost" href={PLAIN_TEXT}>
              Open the file
            </a>{" "}
            <span className="say" role="status" />
          </p>
          <pre tabIndex={0} role="region" aria-label="Plain-text version of this page">
            {markdown}
          </pre>
        </div>
      </main>

      <footer className="foot">
        <p>
          <span>
            <span className="nap" data-sprite="sleep" aria-hidden="true" />
            Rin Huang <span lang="zh-Hans">黄孙创宇</span>
          </span>
          <Link href="/info/site-map/">All pages</Link>
        </p>
        <p>
          <a href={linkedin}>LinkedIn</a> <a href={github}>GitHub</a>{" "}
          <Link href="/resume/">Résumé</Link> <a href={PLAIN_TEXT}>Plain text</a>
        </p>
        <MorseHello className="morse" />
      </footer>
    </div>
  );
}

// Never drawn again with new props: opening Home from the search box, while on Home, fetches
// the same words a second time, and the scripts would lose the visitor's place.
export default memo(V6Home, () => true);
