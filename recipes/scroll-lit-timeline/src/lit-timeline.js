import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let uid = 0;
const SVG = "http://www.w3.org/2000/svg";

/**
 * Scroll-lit timeline: a winding line runs down through every milestone.
 * As the section scrolls, a gradient copy of the line is drawn in
 * (stroke-dashoffset), a small light travels at its head, and each
 * milestone switches on when the light reaches it. Reached milestones stay lit.
 *
 * The curve is drawn through the *measured* centres of the markers, so it
 * always passes through them whatever the copy length or screen width.
 *
 * Markup:
 *   <div class="tl" data-lit-timeline>
 *     <span class="tl-fallback"></span>        plain axis for no-JS
 *     <ol> <li> <span data-tl-marker>01</span> <div data-tl-item>…</div> </li> … </ol>
 *   </div>
 *
 * No JavaScript or reduced motion: every milestone is shown and lit.
 *
 * @param {HTMLElement} root
 * @param {{ amplitude?: number, start?: string, end?: string, scrub?: number | boolean }} [opts]
 */
export function litTimeline(root, opts = {}) {
  const o = { start: "top 70%", end: "bottom 60%", scrub: 0.6, ...opts };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const markers = Array.from(root.querySelectorAll("[data-tl-marker]"));
  const items = Array.from(root.querySelectorAll("[data-tl-item]"));
  const id = `tl-${++uid}`;

  // The SVG layer: a dim base path, the lit gradient path, and the travelling light.
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "tl-svg");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <defs>
      <linearGradient id="${id}-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--tl-a)"/>
        <stop offset="0.5" style="stop-color:var(--tl-b)"/>
        <stop offset="1" style="stop-color:var(--tl-c)"/>
      </linearGradient>
      <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <path class="tl-base" fill="none"/>
    <path class="tl-lit" fill="none" stroke="url(#${id}-grad)" stroke-linecap="round" filter="url(#${id}-glow)"/>
    <circle class="tl-head" r="5" filter="url(#${id}-glow)" style="opacity:0"/>`;
  root.prepend(svg);
  const base = svg.querySelector(".tl-base");
  const lit = svg.querySelector(".tl-lit");
  const head = svg.querySelector(".tl-head");

  let length = 0;
  let stops = [];

  /* Build the curve through the marker centres: straight in, S-sweeps between milestones, straight out. */
  function draw() {
    const box = root.getBoundingClientRect();
    const w = box.width;
    const h = root.offsetHeight;
    const pts = markers.map((m) => {
      const r = m.getBoundingClientRect();
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    });
    if (!pts.length) return;
    // Sweeps stay inside the gap between the columns; on phones the line hugs its axis.
    const amp = o.amplitude ?? (w < 768 ? 10 : Math.min(90, w * 0.08));
    let d = `M ${pts[0].x} 0`;
    let prev = { x: pts[0].x, y: 0 };
    const all = [...pts, { x: pts[pts.length - 1].x, y: h }];
    all.forEach((p, i) => {
      if (i === 0 || i === all.length - 1) d += ` L ${p.x} ${p.y}`;
      else {
        const side = i % 2 === 1 ? 1 : -1;
        const dy = p.y - prev.y;
        d += ` C ${prev.x + amp * side} ${prev.y + dy * 0.35}, ${p.x + amp * side} ${prev.y + dy * 0.65}, ${p.x} ${p.y}`;
      }
      prev = p;
    });
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    base.setAttribute("d", d);
    lit.setAttribute("d", d);
    length = lit.getTotalLength();
    lit.style.strokeDasharray = `${length}`;
    // Where along the path each marker sits: binary search on y (the path only moves downwards).
    stops = pts.map(({ y }) => {
      let lo = 0;
      let hi = length;
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (lit.getPointAtLength(mid).y < y) lo = mid;
        else hi = mid;
      }
      return lo;
    });
    root.setAttribute("data-tl-live", "");
  }

  function set(progress) {
    const at = length * progress;
    lit.style.strokeDashoffset = `${length - at}`;
    const p = lit.getPointAtLength(Math.max(0.01, at));
    head.setAttribute("cx", String(p.x));
    head.setAttribute("cy", String(p.y));
    head.style.opacity = progress > 0.001 && progress < 0.999 ? "1" : "0";
    stops.forEach((s, i) => {
      const on = at >= s - 2;
      markers[i].classList.toggle("is-on", on);
      items[i]?.classList.toggle("is-on", on);
    });
  }

  draw();

  if (reduce) {
    set(1);
    const ro = new ResizeObserver(() => {
      draw();
      set(1);
    });
    ro.observe(root);
    return { refresh: () => (draw(), set(1)), destroy: () => (ro.disconnect(), svg.remove(), root.removeAttribute("data-tl-live")) };
  }

  const st = ScrollTrigger.create({
    trigger: root,
    start: o.start,
    end: o.end,
    scrub: o.scrub,
    onUpdate: (self) => set(self.progress),
    onRefresh: (self) => {
      draw();
      set(self.progress);
    },
  });
  set(st.progress);

  // Text reflows (fonts, width) move the markers: re-measure through ScrollTrigger.
  const ro = new ResizeObserver(() => ScrollTrigger.refresh());
  ro.observe(root);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return {
    refresh: () => ScrollTrigger.refresh(),
    destroy() {
      ro.disconnect();
      st.kill();
      svg.remove();
      root.removeAttribute("data-tl-live");
      markers.forEach((m) => m.classList.remove("is-on"));
      items.forEach((m) => m.classList.remove("is-on"));
    },
  };
}

export const initLitTimelines = (scope = document) =>
  Array.from(scope.querySelectorAll("[data-lit-timeline]"), (el) => litTimeline(el));
