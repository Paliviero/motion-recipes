# Scroll-lit timeline

A timeline where a winding line is drawn down through every milestone as you scroll. A small light travels at the head of the line and switches each milestone on when it reaches it. This is the "journey" effect from the About page of Paul Stephen's portfolio.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/lit-timeline.js`](./src/lit-timeline.js) · [`src/lit-timeline.css`](./src/lit-timeline.css)

## What it does

- Measures every marker's centre and draws one SVG path through them: straight in, S-curves between milestones, straight out.
- A gradient copy of the path is revealed with `stroke-dashoffset`, scrubbed to scroll (GSAP ScrollTrigger).
- A glowing dot rides the head of the line.
- Each milestone's position *along the path* is found by binary search, so it lights exactly when the light arrives.
- Re-measures when the container resizes or fonts load, so the curve never misses a marker.

## Use it

```html
<div class="tl" data-lit-timeline>
  <span class="tl-fallback" aria-hidden="true"></span>
  <ol>
    <li>
      <div class="tl-markwrap"><span data-tl-marker>01</span></div>
      <div data-tl-item><h3>2021 · Product designer</h3><p>…</p></div>
    </li>
    <!-- more <li> -->
  </ol>
</div>
```

```js
import "./lit-timeline.css";
import { initLitTimelines, litTimeline } from "./lit-timeline.js";

initLitTimelines();                              // every [data-lit-timeline]
// or: const tl = litTimeline(el, { start: "top 70%", end: "bottom 60%", scrub: 0.6 }); tl.destroy();
```

Theme it with `--tl-a`, `--tl-b`, `--tl-c` (gradient), `--tl-track` and `--tl-surface` on `.tl`.

## Accessibility

- It is an ordinary ordered list, so screen readers get the milestones in order with no extra noise. The SVG is `aria-hidden`.
- **No JavaScript:** a plain gradient axis shows and every milestone is fully visible and lit. Content is only dimmed after the script has drawn the curve (`data-tl-live`).
- **Reduced motion:** the line is drawn complete and every milestone is lit at once. No scroll-linked motion.
- Dimmed (not yet reached) content is at 28% opacity. It is still in the accessibility tree and still readable on zoom; it becomes full opacity as you scroll.

## Performance

- One ScrollTrigger and one SVG path per timeline. `getPointAtLength` runs once per frame for the head, plus 24 calls per marker only on refresh.
- The glow is an SVG blur filter on one path; on very long timelines on low-end phones, drop the `filter` attribute.
- Re-measurement is batched through `ScrollTrigger.refresh()`.

## Credits

Code by Paul Stephen, from the About page of his portfolio. The pattern (a line that draws through milestones on scroll) was inspired by the "Root of our success" section on Scalient's site; the implementation (measured path, binary-searched stops, travelling light, fallbacks) is original.
