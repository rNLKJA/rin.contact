/**
 * Which layout V6 opens in, decided before anything is drawn.
 *
 * <html> gets "js" when scripts run: the story, in which scrolling moves the
 * level. It gets "still" as well for the calm layout, the same words and
 * drawings as a normal page. Without "js", V6 is a plain page of text.
 */

/**
 * The calm layout is for people who ask for less motion, and for screens too
 * small to hold the level and its words at once. In em, so that zooming in or a
 * large default text size counts as a smaller screen.
 */
export const CALM =
  "(prefers-reduced-motion: reduce), (max-height: 33.7em), (max-width: 21.2em), (max-width: 23em) and (max-height: 34.9em)";

const TESTS =
  process.env.NEXT_PUBLIC_V6_TESTS === "1"
    ? `var ask=new URLSearchParams(location.search);if(ask.get("theme")){localStorage.setItem("rin_theme",ask.get("theme"));d.dataset.theme=ask.get("theme");d.classList.toggle("dark",ask.get("theme")==="dark")}`
    : "";

/**
 * Runs in <head>, before the first paint and before Next.js starts.
 *
 * On a reload V6 takes visitors back to where they were. Next.js would go to
 * the section in the address, so its name comes out first. An address that is
 * opened again starts afresh. If V6 hasn't started after 8 seconds, visitors
 * get the plain page.
 */
export const HEAD_SCRIPT = `(function(d){${TESTS}
d.classList.add("js");
d.classList.toggle("still",matchMedia(${JSON.stringify(CALM)}).matches);
setTimeout(function(){if(!(window.V6&&V6.ready))d.classList.remove("js")},8000);
if(!window.V6)try{
var was="v6-place-"+navigation.currentEntry.key;
if(performance.getEntriesByType("navigation")[0].type==="navigate")sessionStorage.removeItem(was);
else if(location.hash!=="#ai"&&sessionStorage.getItem(was))history.replaceState(history.state,"",location.pathname+location.search);
}catch(e){}
})(document.documentElement);`;
