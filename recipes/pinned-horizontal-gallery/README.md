# Pinned horizontal gallery

The "More on Behance" section from Paul Stephen's portfolio. On wide screens the section pins and a row of project cards travels sideways with the scroll. Each card arrives tilted, low and transparent at the right edge, and is flat and fully visible by the middle of the screen. On phones the cards stack and slide in once.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/h-gallery.js`](./src/h-gallery.js) · [`src/h-gallery.css`](./src/h-gallery.css)

## What it does

- **Desktop (≥1024px):** pins the section for exactly the distance the row needs to travel, scrubbed with a 1s catch-up.
- Each card's opacity, rotation (7° → 0) and lift (48px → 0) come from its *position on screen*, eased with a cubic out curve. Stop scrolling and a card stops mid-entrance.
- **Tablet and phone:** no pinning. A 1- or 2-column grid where each card slides in once.
- **Keyboard:** focusing a card scrolls the page so that card is on screen.

## Use it

```html
<section class="hg" data-h-gallery aria-labelledby="more">
  <div class="hg-pin" data-h-pin>
    <h2 id="more">Selected work.</h2>
    <div class="hg-track" data-h-track>
      <div data-h-card><a href="/work/a">…</a></div>
      <div data-h-card><a href="/work/b">…</a></div>
    </div>
  </div>
</section>
```

```js
import "./h-gallery.css";
import { initHGalleries } from "./h-gallery.js";
initHGalleries();
```

The demo uses the arrow swap from [letter-slide-button](../letter-slide-button) on each card.

## Accessibility

- Cards are ordinary links in reading order; pinning does not change the DOM order.
- **Keyboard:** Tab moves through the cards and the row follows, so focus is never off screen.
- **Reduced motion:** no pin and no movement; a static grid.
- **No JavaScript:** the same static grid.

## Performance

- One pinned ScrollTrigger with a transform tween on the track. Per frame it reads each card's position and writes three values with `quickSetter`. Fine for up to ~20 cards.
- `gsap.matchMedia` reverts everything cleanly when crossing the 1024px breakpoint or toggling reduced motion.

## Credits

Code by Paul Stephen, from his portfolio's work page. The pattern was inspired by the case-studies section on Upodes' site; the position-based entrance, responsive fallback and keyboard handling are original.
