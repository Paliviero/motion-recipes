# Letter-slide button

The buttons and nav links from Paul Stephen's portfolio. On hover or keyboard focus, every letter of the label rolls up from its own little window, 22ms after the previous one. The arrow swaps through a circular window, and the resting fill fades to ink.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/slide-text.js`](./src/slide-text.js) · [`src/slide-button.css`](./src/slide-button.css)

## What it does

- **Letter slide:** each character is a clipping window with a copy waiting below it. CSS moves both up one line, staggered by `--i × 22ms`.
- **Circular icon:** two full faces (white/arrow and gradient/arrow) stacked in a circle clipped with `clip-path: circle()`, so the waiting face is never visible.
- **Fill fade:** the gradient rests on a `::before` layer that fades out over the dark base (gradients cannot be transitioned directly).
- **Arrow swap:** outgoing arrow exits up-right, incoming arrow enters from down-left.

## Use it

```html
<a class="btn btn--primary hover-target" href="/contact">
  <span data-slide-text>Get in touch</span>
  <span class="btn__icon" aria-hidden="true">
    <span class="btn__face btn__face--a"><!-- arrow svg --></span>
    <span class="btn__face btn__face--b"><!-- arrow svg --></span>
  </span>
</a>
```

```js
import "./slide-button.css";
import { initSlideText } from "./slide-text.js";
initSlideText(); // splits every [data-slide-text]
```

In React or any server framework, render the same structure directly and skip the script; the motion is all CSS. Variants: `btn--primary`, `btn--dark`, `btn--secondary`. Any element with `.hover-target` drives the letters inside it, so it also works on nav links.

## Accessibility

- One accessible name: the label is kept in a visually hidden span; the split letters are `aria-hidden`.
- Keyboard focus (`:focus-visible`) shows exactly the same state as hover, plus a visible outline.
- Hover styles only apply on devices with a fine pointer, so tapping on a phone never leaves a button stuck half-animated.
- **Reduced motion:** all transitions are removed; states swap instantly.

## Performance

- Transform and opacity transitions only; no JavaScript runs on hover.
- Each letter is two small elements. Fine for button labels; do not use it on paragraphs.

## Credits

Code by Paul Stephen, from his portfolio's button and navigation system. The rolling-letter nav hover was inspired by Ariyana's site navigation and the stacked-label button pattern seen on Tormuz; this implementation (pure CSS stagger, clipped icon faces, fill fade layer, accessibility handling) is original.
