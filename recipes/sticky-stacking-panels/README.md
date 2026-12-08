# Sticky stacking panels

The "Products I designed" section from Paul Stephen's portfolio. Full-height panels stick and stack: each rises over the last while the panel behind eases back and dims. A sticky tab bar shows which product you are on, with a progress line, and jumps to any panel.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/stack-panels.js`](./src/stack-panels.js) · [`src/stack-panels.css`](./src/stack-panels.css)

## What it does

- **Stacking is CSS:** every panel is `position: sticky` at the same offset, so each one covers the last. No pinning, no scroll hijacking, and it works with JavaScript off.
- **State is JS:** one ScrollTrigger sets the active tab (`aria-current="step"`), the progress line, and `.is-past` on covered panels.
- Clicking a tab scrolls to that panel's place in the flow, even while it is stuck.
- On narrow screens the tab strip scrolls sideways and keeps the active tab centred.

## Use it

```html
<section class="sp" data-stack-panels aria-label="Featured products">
  <div class="sp-bar">
    <nav class="sp-tabs" aria-label="Featured products">
      <button type="button" data-stack-tab>Release Gate</button>
      <button type="button" data-stack-tab>Flagship</button>
    </nav>
    <span class="sp-progress" aria-hidden="true"><span data-stack-progress></span></span>
  </div>
  <div data-stack-track>
    <article data-stage aria-labelledby="p1"><h3 id="p1">Release Gate</h3>…</article>
    <article data-stage aria-labelledby="p2"><h3 id="p2">Flagship</h3>…</article>
  </div>
</section>
```

```js
import "./stack-panels.css";
import { initStackPanels } from "./stack-panels.js";
initStackPanels();
```

Set `--sp-bar-h` if your tab bar is not 72px, and pass the same value as `barOffset`.

## Accessibility

- Tabs are real `<button>`s, at least 44px tall, and the active one is announced with `aria-current="step"`.
- Each panel is an `<article>` labelled by its heading, in normal reading order.
- **No JavaScript:** panels still stack and every panel is readable; only the tab state is missing.
- **Reduced motion:** stacking stays (it is ordinary scrolling), but panels never scale or dim, transitions are removed, and tab jumps are instant.

## Performance

- The stacking costs nothing beyond `position: sticky`.
- One ScrollTrigger without scrub; it only toggles classes and sets one `scaleX`.
- `filter: brightness()` on covered panels is GPU work. On very image-heavy panels, swap it for an overlay with `opacity`.

## Credits

Code by Paul Stephen, from his portfolio's featured-products section. It adapts the stage section he designed for prolifiai.com (his own company's site). Original code.
