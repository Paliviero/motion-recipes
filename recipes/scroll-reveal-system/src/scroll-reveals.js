import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** One shared set of eases and durations. See /tokens/motion.json. */
export const ease = { out: "expo.out", inOut: "power4.inOut" };

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One scroll-motion system, driven entirely by data attributes.
 *
 *   data-reveal            fade up (default) for text and groups
 *   data-reveal="mask"     headings wipe up from a hard bottom edge
 *   data-reveal="line"     hairline dividers draw in from the left
 *   data-reveal="card"     cards settle from 96% scale while fading in
 *   data-parallax          an image drifts against the scroll
 *   data-count="42"        a number counts up once to its exact final text
 *                          (optional data-prefix / data-suffix)
 *
 * Design rules this follows:
 *  1. Markup is complete and visible without JavaScript.
 *  2. Only elements still below the fold are prepared, right before their
 *     trigger is armed, so nothing above the fold flickers.
 *  3. Reduced motion: nothing moves and nothing counts.
 *  4. Everything lives in one gsap.context, so cleanup is one call.
 *
 * @param {ParentNode} [root=document]
 * @returns {() => void} cleanup
 */
export function initScrollReveals(root = document) {
  if (prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const below = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
    const all = (sel) => gsap.utils.toArray(sel, root).filter(below);

    // Default fade-up, for everything that is not a named variant.
    const fades = all('[data-reveal]:not([data-reveal="mask"]):not([data-reveal="card"]):not([data-reveal="line"])');
    gsap.set(fades, { opacity: 0, y: 28 });
    ScrollTrigger.batch(fades, {
      start: "top 88%",
      once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: ease.out, stagger: 0.08 }),
    });

    // Mask: a clip-path wipe, then clearProps so the clip never lingers.
    const masks = all('[data-reveal="mask"]');
    gsap.set(masks, { clipPath: "inset(0% 0% 100% 0%)", y: 36 });
    ScrollTrigger.batch(masks, {
      start: "top 90%",
      once: true,
      onEnter: (b) =>
        gsap.to(b, { clipPath: "inset(0% 0% -10% 0%)", y: 0, duration: 1.1, ease: ease.out, stagger: 0.1, clearProps: "clipPath" }),
    });

    // Hairline dividers draw from the left as they arrive.
    const lines = all('[data-reveal="line"]');
    gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
    ScrollTrigger.batch(lines, {
      start: "top 92%",
      once: true,
      onEnter: (b) => gsap.to(b, { scaleX: 1, duration: 1.2, ease: ease.inOut, stagger: 0.08 }),
    });

    const cards = all('[data-reveal="card"]');
    gsap.set(cards, { opacity: 0, scale: 0.96, y: 20 });
    ScrollTrigger.batch(cards, {
      start: "top 90%",
      once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: ease.out, stagger: 0.07 }),
    });

    // Parallax: scrubbed, so it follows the scrollbar exactly.
    for (const el of gsap.utils.toArray("[data-parallax]", root)) {
      gsap.fromTo(
        el,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }

    // Numbers: from zero to the exact final text, once, when they come into view.
    for (const el of all("[data-count]")) {
      const final = el.textContent ?? "";
      const target = Number(el.dataset.count);
      const { prefix = "", suffix = "" } = el.dataset;
      const n = { v: 0 };
      el.textContent = `${prefix}0${suffix}`;
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () =>
          gsap.to(n, {
            v: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => (el.textContent = `${prefix}${Math.round(n.v)}${suffix}`),
            // Always land on the authored text, so formatting like "1,200+" is never lost.
            onComplete: () => (el.textContent = final),
          }),
      });
    }
  }, root instanceof Element ? root : undefined);

  // Layout can shift once fonts and images settle.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);

  return () => {
    window.removeEventListener("load", refresh);
    ctx.revert();
  };
}
