/**
 * Intro gate: decide BEFORE first paint whether an opening animation plays.
 *
 * Why this exists
 * ---------------
 * Intro animations usually flash: the page paints, then JavaScript decides to
 * play the intro and covers it up. Or worse, a framework re-renders and the
 * decision is lost. This gate fixes both by deciding in a tiny inline script in
 * <head>, and by storing the result on `window`, NOT on the <html> element.
 *
 * The production lesson
 * ---------------------
 * An earlier version marked <html data-intro="play">. In a React app the root
 * element's attributes can be reset while the page hydrates, which silently
 * cancelled the intro in production but not in development. A window global is
 * not touched by the framework, so the decision survives.
 *
 * Source-order safe
 * -----------------
 * The injected rule is `html .intro` (higher specificity than `.intro`), so it
 * wins over intro.css whether the gate script runs before or after the
 * stylesheet loads. A plain `.intro` rule would silently lose when the script
 * sits above the <link>, and the overlay would never show.
 *
 * Usage
 * -----
 * 1. Put `introGateScript()` output in an inline <script> in <head>.
 * 2. Render the overlay in your HTML (server-side if you can) with class "intro".
 *    CSS (intro.css) keeps it hidden unless the gate adds the "show" style.
 * 3. In your own code, read `window.__intro` ("play" | "skip" | "done"),
 *    play your animation, then set it to "done" and remove the overlay.
 */

/**
 * @param {{ once?: "load" | "session", paths?: string[] | "*", key?: string }} [opts]
 *   once  "load" (default): play on every full page load.
 *         "session": play once per browser tab session.
 *   paths  only play on these pathnames (default: ["/"]); "*" means any page.
 *   key    sessionStorage key used when once === "session".
 * @returns {string} inline script source
 */
export function introGateScript({ once = "load", paths = ["/"], key = "intro-seen" } = {}) {
  return `(function(){
  var p = 'skip';
  try {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var okPath = ${paths === "*" ? "true" : `${JSON.stringify(paths)}.indexOf(location.pathname) !== -1`};
    var seen = ${once === "session" ? `sessionStorage.getItem(${JSON.stringify(key)}) === '1'` : "false"};
    if (!reduce && okPath && !seen) p = 'play';
  } catch (e) {}
  window.__intro = p;
  if (p === 'play') {
    var s = document.createElement('style');
    s.textContent = 'html .intro{display:grid}';
    document.head.appendChild(s);
  }
})();`;
}

/** Client helpers. */
export const introState = () => window.__intro;
export const introPlaying = () => window.__intro === "play";
export function introDone({ key = "intro-seen", once = "load" } = {}) {
  window.__intro = "done";
  try {
    if (once === "session") sessionStorage.setItem(key, "1");
  } catch (e) {}
}
