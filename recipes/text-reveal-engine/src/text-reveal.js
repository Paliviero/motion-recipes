/**
 * Text reveal engine: split a piece of text into letters, words or lines and
 * reveal it with one of eight effects. Zero dependencies (Web Animations API).
 *
 * What makes it production-safe
 * -----------------------------
 *  - Accessible splitting. The text is NOT chopped up in front of assistive
 *    tech. A visually hidden copy carries the real text; the split pieces live
 *    in an aria-hidden container. Screen readers hear the sentence once.
 *  - Real line detection. Lines are measured from the rendered layout (after
 *    fonts load) and re-measured when the width changes, so lines never wrap
 *    differently from what was measured.
 *  - No leftover state. Animations are cancelled when they finish, so the DOM
 *    keeps no inline styles or compositor layers afterwards.
 *  - Reduced motion: the text is never split and never hidden.
 *  - Plain text only. Nested markup is flattened to its text.
 *
 * Elements should be block-level (headings and paragraphs are).
 */

const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const OVERSHOOT = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** Effects: the `from` state. The `to` state is always the element's natural look. */
export const EFFECTS = {
  fade: { from: { opacity: 0 } },
  rise: { from: { opacity: 0, transform: "translateY(0.6em)" } },
  drop: { from: { opacity: 0, transform: "translateY(-0.6em)" } },
  blur: { from: { opacity: 0, filter: "blur(0.2em)" } },
  pop: { from: { opacity: 0, transform: "scale(0.4)" }, easing: OVERSHOOT },
  mask: { from: { transform: "translateY(110%)" }, mask: true },
  flip: { from: { opacity: 0, transform: "perspective(600px) rotateX(-80deg)" }, origin: "50% 100%" },
  skew: { from: { opacity: 0, transform: "translateY(0.4em) skewY(8deg)" } },
};

const DEFAULT_STAGGER = { letter: 0.03, word: 0.08, line: 0.12 };

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const graphemes = (s) =>
  typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment)
    : Array.from(s);

function makeUnit(text, mask) {
  const outer = document.createElement("span");
  outer.className = "tr-unit" + (mask ? " tr-mask" : "");
  const inner = document.createElement("span");
  inner.className = "tr-inner";
  inner.textContent = text;
  outer.append(inner);
  return { outer, inner };
}

/**
 * @param {HTMLElement} el
 * @param {{
 *   split?: "letter" | "word" | "line",
 *   effect?: keyof typeof EFFECTS,
 *   trigger?: "view" | "load" | "manual",
 *   stagger?: number,      seconds between pieces (default depends on split)
 *   duration?: number,     seconds per piece (default 0.9)
 *   maxTotal?: number,     cap on the total stagger spread, seconds (default 1.2)
 *   easing?: string
 * }} [opts]
 */
export function textReveal(el, opts = {}) {
  const o = { split: "word", effect: "rise", trigger: "view", duration: 0.9, maxTotal: 1.2, ...opts };
  const fx = EFFECTS[o.effect] ?? EFFECTS.rise;
  const original = (el.textContent ?? "").replace(/\s+/g, " ").trim();

  const api = {
    state: "idle", // idle | ready | playing | done | static | reverted
    finished: Promise.resolve(),
    play: () => {},
    replay: () => {},
    revert: () => {},
    destroy: () => {},
  };

  // Reduced motion (or no WAAPI, or nothing to animate): leave the text exactly as authored.
  if (prefersReducedMotion() || !original || typeof el.animate !== "function") {
    api.state = "static";
    return api;
  }

  let anims = [];
  let pieces = [];
  let io = null;
  let ro = null;
  let destroyed = false;
  let dirty = false;
  let lastWidth = 0;

  function render() {
    el.textContent = "";
    const sr = document.createElement("span");
    sr.className = "tr-sr";
    sr.textContent = original;
    const vis = document.createElement("span");
    vis.className = "tr-visual";
    vis.setAttribute("aria-hidden", "true");
    vis.dataset.trSplit = o.split;
    el.append(sr, vis);
    pieces = [];
    const mask = !!fx.mask;

    if (o.split === "line") {
      // Measure: lay the words out as plain inline-blocks, group by their vertical position.
      const probes = [];
      const words = original.split(" ");
      words.forEach((w, i) => {
        const s = document.createElement("span");
        s.style.display = "inline-block";
        s.textContent = w;
        vis.append(s);
        if (i < words.length - 1) vis.append(" ");
        probes.push(s);
      });
      const lines = [];
      let top = null;
      for (const s of probes) {
        const t = s.offsetTop;
        if (top === null || Math.abs(t - top) > 2) {
          lines.push([]);
          top = t;
        }
        lines[lines.length - 1].push(s.textContent);
      }
      vis.textContent = "";
      for (const ws of lines) {
        const u = makeUnit(ws.join(" "), mask);
        u.outer.style.display = "block";
        vis.append(u.outer);
        pieces.push(u.inner);
      }
    } else {
      const tokens = original.split(" ");
      tokens.forEach((w, i) => {
        if (o.split === "word") {
          const u = makeUnit(w, mask);
          vis.append(u.outer);
          pieces.push(u.inner);
        } else {
          // Letters stay grouped in a no-break word so words never split mid-word.
          const word = document.createElement("span");
          word.className = "tr-word";
          for (const g of graphemes(w)) {
            const u = makeUnit(g, mask);
            word.append(u.outer);
            pieces.push(u.inner);
          }
          vis.append(word);
        }
        if (i < tokens.length - 1) vis.append(" ");
      });
    }
    lastWidth = el.clientWidth;
  }

  function prepare() {
    const n = pieces.length;
    const base = o.stagger ?? DEFAULT_STAGGER[o.split];
    // Long text must not take forever: cap the total spread.
    const stagger = n > 1 ? Math.min(base, o.maxTotal / (n - 1)) : 0;
    const to = Object.fromEntries(Object.keys(fx.from).map((k) => [k, k === "opacity" ? 1 : "none"]));
    anims = pieces.map((p, i) => {
      if (fx.origin) p.style.transformOrigin = fx.origin;
      const a = p.animate([fx.from, to], {
        duration: o.duration * 1000,
        delay: i * stagger * 1000,
        easing: o.easing ?? fx.easing ?? EXPO,
        fill: "both", // holds the `from` state through each piece's delay
      });
      a.pause();
      return a;
    });
    api.state = "ready";
  }

  function play() {
    if (api.state !== "ready") return api.finished;
    api.state = "playing";
    anims.forEach((a) => a.play());
    api.finished = Promise.all(anims.map((a) => a.finished))
      .then(() => {
        anims.forEach((a) => a.cancel()); // drop all animation state: pieces return to their natural look
        anims = [];
        api.state = "done";
        if (dirty) rebuild();
      })
      .catch(() => {});
    return api.finished;
  }

  function rebuild() {
    dirty = false;
    anims.forEach((a) => a.cancel());
    render();
    if (api.state === "done") return; // already revealed: just re-flow the pieces
    prepare();
  }

  function onResize() {
    const w = el.clientWidth;
    if (w === lastWidth) return;
    if (o.split !== "line") return; // letters and words reflow naturally
    if (api.state === "playing") {
      dirty = true;
      return;
    }
    lastWidth = w;
    rebuild();
  }

  api.play = play;
  api.replay = () => {
    if (destroyed || api.state === "playing") return api.finished;
    anims.forEach((a) => a.cancel());
    render();
    prepare();
    return play();
  };
  api.revert = () => {
    io?.disconnect();
    ro?.disconnect();
    anims.forEach((a) => a.cancel());
    anims = [];
    el.classList.remove("tr-pending");
    el.textContent = original;
    api.state = "reverted";
  };
  api.destroy = () => {
    destroyed = true;
    api.revert();
  };

  // Hide the original text only while we measure and split, with a failsafe.
  el.classList.add("tr-pending");
  const failsafe = setTimeout(() => el.classList.remove("tr-pending"), 3000);

  (async () => {
    // Fonts change line breaks, so measure after they load.
    try {
      await document.fonts?.ready;
    } catch {}
    if (destroyed) return;
    render();
    prepare();
    el.classList.remove("tr-pending");
    clearTimeout(failsafe);

    ro = new ResizeObserver(onResize);
    ro.observe(el);

    if (o.trigger === "load") play();
    else if (o.trigger === "view") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            play();
          }
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      io.observe(el);
    }
  })();

  return api;
}

/**
 * Declarative setup:
 *   <h1 data-text-reveal data-split="word" data-effect="mask" data-trigger="load">Hello world</h1>
 * @returns {() => void} cleanup
 */
export function initTextReveal(root = document) {
  const instances = Array.from(root.querySelectorAll("[data-text-reveal]"), (el) =>
    textReveal(el, {
      split: el.dataset.split,
      effect: el.dataset.effect,
      trigger: el.dataset.trigger,
      stagger: el.dataset.stagger ? Number(el.dataset.stagger) : undefined,
      duration: el.dataset.duration ? Number(el.dataset.duration) : undefined,
    }),
  );
  return () => instances.forEach((i) => i.destroy());
}
