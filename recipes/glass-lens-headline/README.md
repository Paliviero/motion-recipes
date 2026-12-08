# Glass lens headline

A liquid-glass lens glides along a headline, bending and splitting the letters through an SVG refraction filter.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/glass-lens.js`](./src/glass-lens.js) · [`src/glass-lens.css`](./src/glass-lens.css)

> **Status: experimental.** SVG `feImage` + `feDisplacementMap` rendering differs between browsers. Verified in Chromium; please test Safari and Firefox and open an issue with screenshots.

## What it does

- The real headline is untouched: selectable, readable, indexable.
- The lens holds an `aria-hidden` copy of the line, counter-translated so it stays aligned with the real text as the lens moves.
- The copy is rendered through an SVG filter:
  - **Refraction + splay:** a generated lens map bends rim letters inward like a thick droplet.
  - **Dispersion:** red, green and blue are displaced by slightly different amounts, so edges split into a faint spectrum.
  - **Frost:** a 0.35px blur.
- Body and highlights are plain CSS and themeable.

## Use it

```bash
npm install gsap
```

```html
<h1>
  <span class="glass-line" data-glass><span data-h-text>Glass that bends type</span></span>
</h1>
```

```js
import "./glass-lens.css";
import { glassLens } from "./glass-lens.js";

const cleanup = glassLens(document.querySelector("[data-glass]"), { from: "left", duration: 7, delay: 1.4 });
```

Theme: `--glass-tint: 120 140 230; --glass-glint: 230 161 90; --glass-text: #fff;` on `.glass-lens`.

## Accessibility

- **Reduced motion:** no lens is created at all; the headline is plain static text.
- **Screen readers:** the lens is `aria-hidden` and `pointer-events: none`, so the headline is read once, normally.
- **Legibility:** the real text is always present underneath, so the effect never replaces content.
- Keep the lens small and slow. Constant motion over body text is distracting; this recipe is for one display line.

## Performance

- The displacement map is generated once on a 256px canvas.
- The lens moves with `transform` only. The filter region is the size of the lens, not the page.
- It pauses when the headline leaves the viewport (IntersectionObserver) and GSAP pauses in hidden tabs.
- SVG filters are costly on large areas: do not enlarge the lens beyond about 1em.

## Credits

Original work by Paul Stephen. Built on [GSAP](https://gsap.com/).
