# Pinned arch + metrics reveal

A full-bleed panel pins, closes into an arch as you scroll, then four metrics count up and connect to the arch with drawn lines.

**Prompt:** [`prompt.md`](./prompt.md) · **Core:** [`src/stats-reveal-core.ts`](./src/stats-reveal-core.ts) · **React wrapper:** [`src/StatsReveal.tsx`](./src/StatsReveal.tsx) · **Contrast check:** [`check-contrast.mjs`](./check-contrast.mjs)

## What it does

1. The section scrolls in as a coloured curtain, then **pins**.
2. Scroll progress **scrubs** a `clip-path` from full viewport to a centred arch.
3. At ~40% progress, a **time-based** timeline counts four numbers, draws connector lines and pops dots. It reverses if you scroll back.
4. A short hold, then the pin releases.

Two timelines is deliberate: scrubbed counters stall mid-count when the user stops scrolling; time-based counters always finish.

## Use it

```bash
npm install gsap
```

```ts
import "./stats-reveal.css";
import { initStatsReveal } from "./stats-reveal-core";

const cleanup = initStatsReveal(document.querySelector(".sr-root")!, {
  scrollLength: 2.4, // viewport heights of pinned scroll
  statsAt: 0.4,      // timeline progress at which stats start
  desktopMin: 1024,  // px width where connector lines appear
});
```

React: use `StatsReveal.tsx`, which calls the core in a layout effect and returns the cleanup (safe under StrictMode).

Re-theme by overriding the `--sr-*` variables, then re-run the checker with your values:

```bash
node check-contrast.mjs "#0A0F24" "#1B2766" "#3A4DA8" "#F4F6FF" "#A9B8F0"
```

## Accessibility

- **Reduced motion:** no pin, no scrub. The finished arch, final numbers and lines render immediately.
- **Screen readers:** stats are a `<dl>`. The animated digits are `aria-hidden`; the true value sits in visually hidden text in the `<dt>`, so users never hear the counting.
- **Contrast:** the bundled checker enforces WCAG 2.2 AA for text on the page and at several heights down the arch gradient. The default palette passes.
- **Keyboard:** the section contains no interactive controls, so nothing can trap focus inside the pin.

## Performance

- The scrubbed work is one `clip-path` write per frame. The counters and lines are `transform`, `opacity` and `stroke-dashoffset`.
- Geometry is measured on refresh, not on every scroll tick.
- Pinning adds scroll height equal to `scrollLength` viewport heights. Keep it modest on mobile.

## Credits

Original work by Paul Stephen. Built on [GSAP](https://gsap.com/) and ScrollTrigger (GSAP's standard licence applies to that dependency).
