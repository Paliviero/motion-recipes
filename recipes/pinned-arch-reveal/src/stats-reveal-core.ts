/**
 * stats-reveal-core.ts — framework-free core for the "arch + metrics" scroll reveal.
 *
 * What it does (all driven by ONE pinned, scrubbed GSAP timeline):
 *   1. The section scrolls in as a full-bleed coloured panel (the "curtain").
 *   2. Once it hits the top it PINS. Scroll progress animates a clip-path on the
 *      panel from "whole viewport" -> "centred arch" (rounded top, flat bottom).
 *      The page background around it is dark, so the panel looks like it's
 *      closing in on itself.
 *   3. When the arch is ~done, a separate time-based timeline plays: four
 *      stat blocks fade up, numbers count from 0, connector lines draw out to
 *      the arch edge and a dot pops at the end. (Time-based, not scrubbed, so the
 *      count always finishes cleanly. It reverses if you scroll back up.)
 *   4. A short hold, then the pin releases and the page continues.
 *
 * Needs: gsap + gsap/ScrollTrigger. Nothing else.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type StatsRevealOptions = {
  /** Scroll distance of the pinned phase, in viewport heights. Default 2.4 */
  scrollLength?: number;
  /** Timeline progress (0–1) at which the stats start playing. Default 0.4 */
  statsAt?: number;
  /** Viewport width at which the desktop (connector lines) layout starts. Default 1024 */
  desktopMin?: number;
};

type Geo = {
  W: number;
  H: number;
  desktop: boolean;
  aw: number; // arch width
  ah: number; // arch height
  left: number; // arch left edge
  top: number; // arch top edge
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function initStatsReveal(root: HTMLElement, opts: StatsRevealOptions = {}) {
  gsap.registerPlugin(ScrollTrigger);

  const scrollLength = opts.scrollLength ?? 2.4;
  const statsAt = opts.statsAt ?? 0.4;
  const desktopMin = opts.desktopMin ?? 1024;

  const stage = root.querySelector<HTMLElement>("[data-sr-stage]")!;
  const arch = root.querySelector<HTMLElement>("[data-sr-arch]")!;
  const ghost = root.querySelector<HTMLElement>("[data-sr-ghost]");
  const svg = root.querySelector<SVGSVGElement>("[data-sr-lines]");
  const stats = Array.from(root.querySelectorAll<HTMLElement>("[data-sr-stat]"));

  const rows = stats.map((el) => {
    const pos = el.dataset.srStat as "tl" | "tr" | "bl" | "br";
    return {
      el,
      pos,
      numWrap: el.querySelector<HTMLElement>(".sr-stat__num")!,
      count: el.querySelector<HTMLElement>("[data-sr-count]")!,
      label: el.querySelector<HTMLElement>(".sr-stat__label")!,
      path: svg?.querySelector<SVGPathElement>(`[data-sr-path="${pos}"]`) ?? null,
      dot: svg?.querySelector<SVGCircleElement>(`[data-sr-dot="${pos}"]`) ?? null,
      target: Number(el.querySelector<HTMLElement>("[data-sr-count]")!.dataset.target ?? 0),
      suffix: el.querySelector<HTMLElement>("[data-sr-count]")!.dataset.suffix ?? "",
    };
  });

  /* ------------------------------------------------------------------ */
  /* Geometry: where the final arch sits, derived from the live viewport */
  /* ------------------------------------------------------------------ */
  function measure(): Geo {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const desktop = W >= desktopMin;
    // Desktop: a larger, more readable arch. Mobile: wider and taller so the copy and signature fit.
    const aw = desktop ? clamp(W * 0.27, 300, 460) : Math.min(W * 0.78, 330);
    const ah = desktop ? Math.min(H * 0.7, 640) : Math.min(H * 0.48, 410);
    const left = (W - aw) / 2;
    const top = desktop ? (H - ah) / 2 : Math.max(76, H * 0.1);
    return { W, H, desktop, aw, ah, left, top };
  }

  /** Writes CSS variables the stylesheet uses to position everything. */
  function applyVars(g: Geo) {
    const s = root.style;
    s.setProperty("--sr-aw", `${g.aw}px`);
    s.setProperty("--sr-ah", `${g.ah}px`);
    s.setProperty("--sr-al", `${g.left}px`);
    s.setProperty("--sr-at", `${g.top}px`);
    if (g.desktop) {
      const xl = g.W * 0.115;
      const xr = g.left + g.aw + Math.max(g.W * 0.07, 64);
      const labW = clamp(Math.min(g.left - xl - 90, g.W - xr - 48), 150, 230);
      s.setProperty("--sr-xl", `${xl}px`);
      s.setProperty("--sr-xr", `${xr}px`);
      s.setProperty("--sr-yt", `${g.H * 0.2}px`);
      s.setProperty("--sr-yb", `${g.H * 0.6}px`);
      s.setProperty("--sr-labw", `${labW}px`);
    } else {
      ["--sr-xl", "--sr-xr", "--sr-yt", "--sr-yb", "--sr-labw"].forEach((p) => s.removeProperty(p));
    }
  }

  /** Builds the connector paths from the *measured* DOM, so they always meet the arch. */
  function buildLines() {
    const g = measure();
    applyVars(g);
    if (!svg) return;
    if (!g.desktop) {
      svg.style.display = "none";
      return;
    }
    svg.style.display = "";
    svg.setAttribute("viewBox", `0 0 ${g.W} ${g.H}`);
    rows.forEach((r) => {
      if (!r.path || !r.dot) return;
      const isLeft = r.pos.endsWith("l");
      const isTop = r.pos.startsWith("t");
      // offsetTop/Left ignore transforms, so this is safe while stats are mid-animation.
      const y0 = r.el.offsetTop + r.numWrap.offsetTop + r.numWrap.offsetHeight * 0.5;
      const yd = g.top + g.ah * (isTop ? 0.26 : 0.68);
      const edgeX = isLeft ? g.left : g.left + g.aw;
      const elbow = 44; // horizontal length of the diagonal's run
      let d: string;
      if (isLeft) {
        const x0 = r.el.offsetLeft + r.el.offsetWidth + 14;
        d = `M${x0} ${y0} H${edgeX - elbow} L${edgeX} ${yd}`;
      } else {
        const x0 = r.el.offsetLeft - 14;
        d = `M${x0} ${y0} H${edgeX + elbow} L${edgeX} ${yd}`;
      }
      // Both paths start at the number and end on the arch, so the line "grows" into the arch.
      r.path.setAttribute("d", d);
      r.path.setAttribute("pathLength", "1");
      r.dot.setAttribute("cx", String(edgeX));
      r.dot.setAttribute("cy", String(yd));
    });
  }

  /* ------------------------------------------------------------------ */
  /* The clip-path proxy (inset + per-corner radius, animated as numbers) */
  /* ------------------------------------------------------------------ */
  const clip = { t: 0, r: 0, b: 0, l: 0, rad: 0 };
  const applyClip = () => {
    arch.style.clipPath = `inset(${clip.t}px ${clip.r}px ${clip.b}px ${clip.l}px round ${clip.rad}px ${clip.rad}px 0 0)`;
  };
  const archTarget = () => {
    const g = measure();
    return {
      t: g.top,
      l: g.left,
      r: g.W - g.left - g.aw,
      b: g.H - g.top - g.ah,
      rad: g.aw / 2, // radius = half the width -> a perfect semicircle on top
    };
  };

  /* ------------------------------------------------------------------ */
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
    },
    (ctx) => {
      const reduce = !!ctx.conditions?.reduce;

      buildLines();

      /* ---------- Reduced motion: show the finished state, no pin ---------- */
      if (reduce) {
        Object.assign(clip, archTarget());
        applyClip();
        if (ghost) gsap.set(ghost, { autoAlpha: 1 });
        rows.forEach((r) => {
          r.count.textContent = `${r.target}${r.suffix}`;
          if (r.path) gsap.set(r.path, { strokeDasharray: 1, strokeDashoffset: 0 });
          if (r.dot) gsap.set(r.dot, { scale: 1, transformOrigin: "50% 50%" });
        });
        const onResize = () => {
          buildLines();
          Object.assign(clip, archTarget());
          applyClip();
        };
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          arch.style.clipPath = "";
        };
      }

      /* ---------- Time-based timeline: numbers, lines, dots ---------- */
      const statsTl = gsap.timeline({ paused: true });
      rows.forEach((r, i) => {
        const at = i * 0.24; // TL -> TR -> BL -> BR
        const counter = { v: 0 };
        r.count.textContent = `0${r.suffix}`;
        statsTl
          .fromTo(r.numWrap, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, at)
          .fromTo(r.label, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, at + 0.12)
          .to(
            counter,
            {
              v: r.target,
              duration: 1.6,
              ease: "power2.out",
              onUpdate: () => {
                r.count.textContent = `${Math.round(counter.v)}${r.suffix}`;
              },
            },
            at,
          );
        if (r.path) {
          statsTl.fromTo(
            r.path,
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
            at + 0.25,
          );
        }
        if (r.dot) {
          statsTl.fromTo(
            r.dot,
            { scale: 0, transformOrigin: "50% 50%" },
            { scale: 1, duration: 0.35, ease: "back.out(2.5)" },
            at + 1.0,
          );
        }
      });

      if (ghost) gsap.set(ghost, { autoAlpha: 0 });

      /* ---------- Scroll-driven timeline: pin + curtain -> arch ---------- */
      let statsOn = false;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * scrollLength)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: buildLines,
          onUpdate: (self) => {
            const on = self.progress > statsAt;
            if (on !== statsOn) {
              statsOn = on;
              if (on) statsTl.timeScale(1).play();
              else statsTl.timeScale(1.8).reverse();
            }
          },
        },
      });

      Object.assign(clip, { t: 0, r: 0, b: 0, l: 0, rad: 0 });
      applyClip();

      tl.to(
        clip,
        {
          t: () => archTarget().t,
          r: () => archTarget().r,
          b: () => archTarget().b,
          l: () => archTarget().l,
          rad: () => archTarget().rad,
          duration: 0.4,
          ease: "power3.inOut",
          onUpdate: applyClip,
        },
        0,
      );
      if (ghost) tl.to(ghost, { autoAlpha: 1, duration: 0.15 }, 0.28);
      tl.to({}, { duration: 0.6 }); // hold: gives the counters scroll-room to finish

      return () => {
        statsTl.kill();
        arch.style.clipPath = "";
      };
    },
  );

  // Fonts change text widths, which moves the connector anchors. Re-measure once they load.
  if (typeof document !== "undefined" && "fonts" in document) {
    (document as Document).fonts.ready.then(() => ScrollTrigger.refresh());
  }

  return () => mm.revert();
}
