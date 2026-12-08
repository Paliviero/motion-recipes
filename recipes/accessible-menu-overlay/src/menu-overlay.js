import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

const EXPO = "expo.out";
const INOUT = "power4.inOut";

/**
 * Full-screen menu overlay that is as careful as it is animated.
 *
 * Motion: two panels wipe open with clip-path (the nav panel from the top,
 * the side panel from the bottom, 80ms later), link labels rise letter by
 * letter from their own clip windows, divider rules draw, and the small
 * print fades up. Closing plays the same timeline backwards at 1.8× speed.
 *
 * Behaviour: real <button> triggers with aria-expanded/aria-controls,
 * Escape closes, Tab is trapped inside, focus moves to the first link and
 * returns to the trigger on close, the page behind is `inert` and its
 * scroll is locked (with the scrollbar width compensated so nothing jumps).
 *
 * Markup:
 *   <button data-menu-open aria-controls="site-menu" aria-expanded="false">Menu</button>
 *   <div id="site-menu" class="mo" role="dialog" aria-modal="true" aria-label="Site menu">
 *     <div data-mo-left> <button data-menu-close>Close</button> <a data-mo-link><span data-mo-label>Work</span></a> <span data-mo-rule></span> … </div>
 *     <div data-mo-right> <p data-mo-fade>…</p> </div>
 *   </div>
 */
export function menuOverlay(root) {
  const openers = Array.from(document.querySelectorAll(`[data-menu-open][aria-controls="${root.id}"]`));
  const closer = root.querySelector("[data-menu-close]");
  const q = gsap.utils.selector(root);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isOpen = false;
  let returnTo = null;
  let split = null;

  const setPageInert = (on) => {
    for (const el of document.body.children) {
      if (el === root || el.tagName === "SCRIPT") continue;
      el.inert = on;
    }
  };
  const lockScroll = () => {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    if (gap > 0) document.documentElement.style.paddingRight = `${gap}px`;
  };
  const unlockScroll = () => {
    document.documentElement.style.overflow = "";
    document.documentElement.style.paddingRight = "";
  };

  function finishClose() {
    root.style.visibility = "hidden";
    root.dataset.state = "closed";
    unlockScroll();
    setPageInert(false);
    returnTo?.focus({ preventScroll: true });
  }

  const tl = gsap.timeline({ paused: true, onReverseComplete: finishClose });
  if (reduce) {
    tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" });
  } else {
    split = SplitText.create(q("[data-mo-label]"), { type: "chars", mask: "chars" });
    tl.fromTo(q("[data-mo-left]"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: INOUT }, 0)
      .fromTo(q("[data-mo-right]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: INOUT }, 0.08)
      .fromTo(split.chars, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: EXPO, stagger: 0.018 }, 0.42)
      .fromTo(q("[data-mo-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: EXPO, stagger: 0.06 }, 0.38)
      .fromTo(q("[data-mo-fade]"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: EXPO, stagger: 0.05 }, 0.55);
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    returnTo = document.activeElement;
    root.style.visibility = "visible";
    root.dataset.state = "open";
    lockScroll();
    setPageInert(true);
    openers.forEach((b) => b.setAttribute("aria-expanded", "true"));
    tl.timeScale(1).play();
    requestAnimationFrame(() => root.querySelector("[data-mo-link]")?.focus({ preventScroll: true }));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    openers.forEach((b) => b.setAttribute("aria-expanded", "false"));
    // Closed before the first frame: GSAP never fires onReverseComplete from time 0.
    if (tl.time() === 0) {
      tl.pause(0);
      finishClose();
      return;
    }
    tl.timeScale(1.8).reverse();
  }

  // Escape closes; Tab and Shift+Tab wrap inside the menu.
  const onKey = (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const items = root.querySelectorAll("a[href], button:not([disabled])");
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  // Following a link closes the menu (same-page anchors included).
  const onLink = (e) => {
    if (e.target.closest("[data-mo-link]")) close();
  };

  openers.forEach((b) => b.addEventListener("click", open));
  closer?.addEventListener("click", close);
  root.addEventListener("click", onLink);
  document.addEventListener("keydown", onKey);
  root.style.visibility = "hidden";
  root.dataset.state = "closed";

  return {
    open,
    close,
    get isOpen() {
      return isOpen;
    },
    destroy() {
      openers.forEach((b) => b.removeEventListener("click", open));
      closer?.removeEventListener("click", close);
      root.removeEventListener("click", onLink);
      document.removeEventListener("keydown", onKey);
      tl.kill();
      split?.revert();
      unlockScroll();
      setPageInert(false);
    },
  };
}
