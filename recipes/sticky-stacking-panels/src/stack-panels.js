import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sticky stacking panels with a product tab bar.
 *
 * The stacking itself is CSS: every panel is `position: sticky` at the same
 * top, so each one rises over the last as you scroll. Nothing is pinned, and
 * the section releases on its own. This script only adds the extras:
 *  - which tab is active (aria-current="step"), from scroll progress through the panels
 *  - a progress line under the tabs
 *  - `.is-past` on covered panels, which CSS eases back and dims
 *  - clicking a tab scrolls to its panel; the active tab is kept in view on narrow screens
 *
 * Markup:
 *   <section data-stack-panels>
 *     <div class="sp-bar"> <nav> <button data-stack-tab>…</button> … </nav> <span class="sp-progress"><span data-stack-progress></span></span> </div>
 *     <div data-stack-track> <article data-stage>…</article> … </div>
 *   </section>
 *
 * @param {HTMLElement} section
 * @param {{ barOffset?: number }} [opts]  height of the sticky tab bar, for jump targets
 */
export function stackPanels(section, opts = {}) {
  const track = section.querySelector("[data-stack-track]");
  const panels = Array.from(section.querySelectorAll("[data-stage]"));
  const tabs = Array.from(section.querySelectorAll("[data-stack-tab]"));
  const bar = section.querySelector("[data-stack-progress]");
  const nav = tabs[0]?.parentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const barOffset = opts.barOffset ?? 72;
  let active = -1;

  function setActive(i) {
    if (i === active) return;
    active = i;
    tabs.forEach((t, k) => (k === i ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current")));
    // Covered panels ease back. Skipped for reduced motion: a sudden scale jump is still motion.
    if (!reduce) panels.forEach((p, k) => p.classList.toggle("is-past", k < i));
    // Keep the active tab visible when the tab strip scrolls sideways.
    const tab = tabs[i];
    if (nav && tab && nav.scrollWidth > nav.clientWidth) {
      const left = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
      nav.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    }
  }

  const st = ScrollTrigger.create({
    trigger: track,
    start: "top 70%",
    end: "bottom bottom",
    onUpdate: (self) => {
      if (bar) bar.style.transform = `scaleX(${self.progress})`;
      setActive(Math.min(panels.length - 1, Math.floor(self.progress * panels.length * 0.999)));
    },
  });
  setActive(Math.max(0, Math.min(panels.length - 1, Math.floor(st.progress * panels.length * 0.999))));

  const onClick = (e) => {
    const i = tabs.indexOf(e.currentTarget);
    const panel = panels[i];
    if (!panel) return;
    // The panel's place in the flow. It may be stuck right now, so its own rect and offsetTop
    // are unreliable: add up the heights of the panels before it instead.
    const before = panels.slice(0, i).reduce((sum, p) => sum + p.offsetHeight, 0);
    const y = track.getBoundingClientRect().top + window.scrollY + before - barOffset;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    setActive(i);
  };
  tabs.forEach((t) => t.addEventListener("click", onClick));

  return {
    get active() {
      return active;
    },
    destroy() {
      st.kill();
      tabs.forEach((t) => t.removeEventListener("click", onClick));
      panels.forEach((p) => p.classList.remove("is-past"));
    },
  };
}

export const initStackPanels = (scope = document) =>
  Array.from(scope.querySelectorAll("[data-stack-panels]"), (el) => stackPanels(el));
