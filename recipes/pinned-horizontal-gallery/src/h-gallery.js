import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned horizontal gallery.
 *
 * Desktop (≥1024px): the section pins while a row of cards travels right to
 * left with the scroll. Each card's entrance depends on where it is on
 * screen, not on time: at the right edge it is transparent, tilted 7° and
 * 48px low; by the time it reaches the middle of the screen it is flat and
 * fully visible. The heading stays still.
 *
 * Smaller screens: no pinning. Cards stack in a grid and each slides in from
 * the right once as it scrolls into view.
 *
 * Keyboard: focusing a card scrolls the page so that card is on screen.
 * Reduced motion: everything is static and visible.
 *
 * Markup: <section data-h-gallery> <div data-h-pin> … <div data-h-track> <div data-h-card><a>…</a></div> … </div> </div> </section>
 */
export function hGallery(section) {
  const pin = section.querySelector("[data-h-pin]");
  const track = section.querySelector("[data-h-track]");
  const cards = gsap.utils.toArray("[data-h-card]", track);
  let st = null;
  const mm = gsap.matchMedia();

  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
    // Travel until the last card rests against the right edge.
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const setters = cards.map((c) => ({
      o: gsap.quickSetter(c, "opacity"),
      r: gsap.quickSetter(c, "rotate", "deg"),
      y: gsap.quickSetter(c, "y", "px"),
    }));
    // 0 at the right edge, 1 once the card's left edge reaches mid-screen, eased out (cubic).
    const paint = () => {
      const vw = window.innerWidth;
      cards.forEach((c, i) => {
        const p = gsap.utils.clamp(0, 1, (vw - c.getBoundingClientRect().left) / (vw * 0.5));
        const e = 1 - Math.pow(1 - p, 3);
        setters[i].o(e);
        setters[i].r(7 * (1 - e));
        setters[i].y(48 * (1 - e));
      });
    };
    gsap.set(cards, { transformOrigin: "0% 100%" });
    const tween = gsap.to(track, { x: () => -distance(), ease: "none", onUpdate: paint });
    st = ScrollTrigger.create({
      trigger: section,
      pin,
      start: "top top",
      end: () => `+=${distance()}`,
      scrub: 1,
      animation: tween,
      invalidateOnRefresh: true,
      onRefresh: paint,
    });
    paint();
    return () => {
      st = null;
      gsap.set(cards, { clearProps: "opacity,rotate,y,transformOrigin" });
    };
  });

  mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
    for (const c of cards) {
      gsap.fromTo(
        c,
        { x: 96, rotate: 4, opacity: 0, transformOrigin: "0% 100%" },
        {
          x: 0, rotate: 0, opacity: 1, duration: 1.2, ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: c, start: "top 88%", once: true },
        },
      );
    }
  });

  // Keyboard: a focused card on the pinned row is brought on screen by scrolling the page.
  const onFocus = (e) => {
    if (!st) return;
    const card = e.target.closest("[data-h-card]");
    if (!card) return;
    const travel = st.end - st.start;
    const target = card.offsetLeft - window.innerWidth * 0.35;
    const p = gsap.utils.clamp(0, 1, target / Math.max(1, track.scrollWidth - window.innerWidth));
    window.scrollTo({ top: st.start + travel * p, behavior: "auto" });
  };
  track.addEventListener("focusin", onFocus);

  return {
    destroy() {
      track.removeEventListener("focusin", onFocus);
      mm.revert();
    },
  };
}

export const initHGalleries = (scope = document) =>
  Array.from(scope.querySelectorAll("[data-h-gallery]"), (el) => hGallery(el));
