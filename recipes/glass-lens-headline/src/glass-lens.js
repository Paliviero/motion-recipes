import { gsap } from "gsap";

/**
 * Liquid-glass lens that travels along one line of a headline.
 *
 * The real headline text stays untouched underneath (selectable, readable,
 * indexable). The lens holds an aria-hidden COPY of the line, aligned with it,
 * rendered through an SVG refraction filter:
 *
 *  - Refraction + splay: a generated lens map bends the letters near the rim
 *    inward, so edges bulge like a thick droplet, on top of centre magnification.
 *  - Dispersion: red, green and blue are displaced by slightly different
 *    amounts and recombined, so high-contrast edges split into a faint spectrum.
 *  - Frost: a 0.35px blur on the refracted copy.
 *  - Body and highlights are plain CSS (see glass-lens.css).
 *
 * Markup:
 *   <h1><span class="glass-line"><span data-h-text>Glass that bends type</span></span></h1>
 *
 * @param {HTMLElement} line  the positioned wrapper that contains [data-h-text]
 * @param {{ from?: "left" | "right", duration?: number, delay?: number }} [opts]
 * @returns {() => void} cleanup
 */

const REFRACTION = 0.34; // rim displacement as a fraction of the lens diameter
const DISPERSION = 0.12; // ± spread between the red and blue channels
const NS = "http://www.w3.org/2000/svg";
let uid = 0;

/** Lens map: rim pixels sample from closer to the centre (R = x, G = y; 128 = no shift). */
function lensMap(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;
      const r = Math.hypot(nx, ny);
      // Flat in the middle, bending harder towards the rim (splay).
      const t = Math.min(1, Math.max(0, (r - 0.3) / 0.7));
      const bend = r < 1 ? t * t * (3 - 2 * t) : 0;
      const i = (y * size + x) * 4;
      img.data[i] = 128 - 127 * nx * bend;
      img.data[i + 1] = 128 - 127 * ny * bend;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

const svg = (tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

function buildFilter(id, size, map) {
  const f = svg("filter", {
    id,
    filterUnits: "userSpaceOnUse",
    x: 0,
    y: 0,
    width: size,
    height: size,
    "color-interpolation-filters": "sRGB",
  });
  f.append(svg("feImage", { href: map, x: 0, y: 0, width: size, height: size, preserveAspectRatio: "none", result: "map" }));
  const s = size * REFRACTION;
  ["r", "g", "b"].forEach((c, i) =>
    f.append(
      svg("feDisplacementMap", {
        in: "SourceGraphic",
        in2: "map",
        scale: s * (1 + (i - 1) * DISPERSION),
        xChannelSelector: "R",
        yChannelSelector: "G",
        result: `d${c}`,
      }),
    ),
  );
  const matrices = {
    r: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
    g: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
    b: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
  };
  for (const c of ["r", "g", "b"]) f.append(svg("feColorMatrix", { in: `d${c}`, type: "matrix", values: matrices[c], result: c }));
  f.append(svg("feBlend", { in: "r", in2: "g", mode: "screen", result: "rg" }));
  f.append(svg("feBlend", { in: "rg", in2: "b", mode: "screen", result: "rgb" }));
  f.append(svg("feGaussianBlur", { in: "rgb", stdDeviation: 0.35 }));
  return f;
}

export function glassLens(line, { from = "left", duration = 7, delay = 1.4 } = {}) {
  // Reduced motion: no lens at all. The headline is simply the headline.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const textEl = line.querySelector("[data-h-text]") ?? line;
  const id = `glass-${++uid}`;
  const map = lensMap();
  if (!map) return () => {};

  const lens = document.createElement("span");
  lens.className = "glass-lens";
  lens.setAttribute("aria-hidden", "true");
  const defs = svg("svg", { class: "glass-lens__defs", focusable: "false" });
  const scaler = document.createElement("span");
  scaler.className = "glass-lens__scaler";
  const copy = document.createElement("span");
  copy.className = "glass-lens__copy";
  copy.textContent = textEl.textContent ?? "";
  scaler.append(copy);
  lens.append(defs, scaler);
  line.append(lens);

  const pos = { x: 0 };
  let tween = null;

  const place = () => {
    const r = lens.offsetWidth / 2;
    lens.style.transform = `translate3d(${pos.x - r}px,0,0)`;
    copy.style.transform = `translate3d(${r - pos.x}px,0,0)`;
  };

  const build = () => {
    tween?.kill();
    const size = lens.offsetWidth;
    defs.replaceChildren(buildFilter(id, size, map));
    scaler.style.filter = `url(#${id})`;
    // Width of the words themselves, not of the block that holds them.
    const range = document.createRange();
    range.selectNodeContents(textEl);
    const width = range.getBoundingClientRect().width;
    const inset = size * 0.35;
    const [a, b] = from === "left" ? [inset, width - inset] : [width - inset, inset];
    pos.x = a;
    place();
    // sine.inOut eases into and out of each turn, so the reversal never snaps.
    tween = gsap.to(pos, { x: b, duration, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: place });
  };

  build();
  const fade = gsap.fromTo(lens, { opacity: 0 }, { opacity: 1, duration: 0.8, delay, ease: "power2.out" });

  // Pause while the headline is off screen; GSAP already pauses in hidden tabs.
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tween?.resume() : tween?.pause()));
  io.observe(line);
  const ro = new ResizeObserver(build);
  ro.observe(line);

  return () => {
    io.disconnect();
    ro.disconnect();
    fade.kill();
    tween?.kill();
    lens.remove();
  };
}
