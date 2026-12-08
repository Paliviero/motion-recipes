# No-flash intro gate

Decide whether an opening animation plays **before first paint**, remember the decision somewhere frameworks won't touch, and guarantee a way out.

**Prompt:** [`prompt.md`](./prompt.md) · **Gate:** [`src/intro-gate.js`](./src/intro-gate.js) · **CSS:** [`src/intro.css`](./src/intro.css)

## What it does

Most intro animations either flash (the page paints, then gets covered) or break under SSR frameworks. This recipe fixes both:

1. A tiny **inline script in `<head>`** decides `play` or `skip` before anything paints.
2. The decision lives on **`window.__intro`**, not on `<html>`.
3. The overlay is in the initial HTML, so it covers the page from the first frame.
4. A **pure-CSS failsafe** hides the overlay after 6 seconds no matter what.

### The production lesson

An earlier version stored the decision as an attribute on `<html>`. In React, root-element attributes can be reset while the page hydrates, which silently cancelled the intro in production while it worked in development. A `window` global isn't touched by the framework, so the decision survives.

### Source order doesn't matter

The gate's injected rule is `html .intro { display: grid }`, which out-ranks the stylesheet's `.intro { display: none }` whether the script runs before or after the `<link>`. This was found by an end-to-end test: with a plain `.intro` selector, a gate placed above the stylesheet silently never showed the overlay.

## Use it

```js
import { introGateScript } from "./src/intro-gate.js";

// Put the output in an inline <script> in <head>.
introGateScript({ once: "session", paths: ["/"] });
```

Options: `once: "load" | "session"`, `paths: string[] | "*"`, `key`.

In Next.js App Router, render it in `app/layout.tsx` with `<script dangerouslySetInnerHTML={{ __html: introGateScript() }} />` inside `<head>`.

Then read `window.__intro` in your intro component, play the animation, and call `introDone()`.

## Accessibility

- **Reduced motion:** the gate chooses `skip`, and CSS also forces `.intro` to `display:none` as a second layer.
- **No trap:** the CSS failsafe removes the overlay after 6s even if scripts fail; scroll lock is always released.
- **Screen readers:** the overlay is `aria-hidden`, so it adds no noise; page content stays in the DOM underneath.
- Consider whether an intro is warranted at all. It delays access to content, so keep it short (this demo is about 3 seconds).

## Performance

- The gate is a few hundred bytes, inline, and blocking by design (it must run before paint).
- The demo animates `transform` and `opacity` only, via the Web Animations API, with no library.

## Credits

Original work by Paul Stephen.
