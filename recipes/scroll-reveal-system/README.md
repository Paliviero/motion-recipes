# Scroll reveal system

One data-attribute API for the scroll motion most sites need. Add an attribute, get an animation. Content stays visible if JavaScript never loads.

**Live demo:** `demo/index.html` (also on the gallery site) · **Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/scroll-reveals.js`](./src/scroll-reveals.js)

## What it does

| Attribute | Behaviour |
|---|---|
| `data-reveal` | Fade up 28px, 0.9s, `expo.out`, 80ms stagger within a batch |
| `data-reveal="mask"` | Heading wipes up from a hard bottom edge (clip-path) |
| `data-reveal="line"` | Hairline draws in from the left |
| `data-reveal="card"` | Settles from 96% scale while fading in |
| `data-parallax` | Image drifts ±5% against the scroll, scrubbed |
| `data-count="N"` | Counts up from 0, then restores the authored text |

## Use it

```bash
npm install gsap
```

```js
import { initScrollReveals } from "./src/scroll-reveals.js";

const cleanup = initScrollReveals(); // call cleanup() on teardown
```

React or Next.js:

```tsx
useEffect(() => initScrollReveals(), [pathname]); // re-arms per route, cleans up the last run
```

## Accessibility

- **Reduced motion:** `prefers-reduced-motion: reduce` skips every variant. Nothing moves, nothing counts.
- **No-JS safe:** nothing is hidden in CSS. The script hides an element only after confirming it is below the fold.
- **Counting numbers:** the final text is restored on completion, so assistive tech and copy-paste always see the real value. For critical figures, also put the value in visually hidden text.

## Performance

- Animates `opacity`, `transform` and `clip-path` only. No layout-affecting properties.
- `ScrollTrigger.batch` groups entrances into one callback per frame instead of one per element.
- `once: true` removes each trigger after it fires.
- Run the demo with Chrome DevTools → Performance to confirm no layout thrash during scroll.

## Credits

Original work by Paul Stephen. Built on [GSAP](https://gsap.com/) and ScrollTrigger (GSAP's standard licence applies to that dependency).
