# Accessible menu overlay

The full-screen menu from Paul Stephen's portfolio. Panels wipe open with `clip-path`, link labels rise letter by letter, divider rules draw and the small print fades up. Closing plays it back at 1.8× speed. Underneath, it behaves like a proper modal dialog.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/menu-overlay.js`](./src/menu-overlay.js) · [`src/menu-overlay.css`](./src/menu-overlay.css)

## What it does

| Motion | Behaviour |
|---|---|
| Nav panel wipes down, side panel wipes up 80ms later | Real `<button>` triggers with `aria-expanded` and `aria-controls` |
| Labels rise letter by letter from masked windows (SplitText) | Focus moves to the first link; returns to the trigger on close |
| Divider rules draw from the left | Escape closes; Tab is trapped inside |
| Contact details fade up | Page behind is `inert`; scroll is locked without a layout jump |
| Close reverses the timeline at 1.8× | Following a link closes the menu |

## Use it

```html
<button type="button" data-menu-open aria-controls="site-menu" aria-expanded="false">Menu</button>

<div id="site-menu" class="mo" role="dialog" aria-modal="true" aria-label="Site menu">
  <div data-mo-left>
    <button type="button" data-menu-close>Close</button>
    <nav aria-label="Main"><ul class="mo-list">
      <li><span data-mo-rule></span>
        <a data-mo-link href="/work"><span class="mo-index">01</span>
          <span class="mo-label-wrap"><span data-mo-label>Work</span></span>
          <span class="mo-arrow" aria-hidden="true">↗</span></a></li>
    </ul></nav>
  </div>
  <div data-mo-right><p data-mo-fade>hello@example.com</p></div>
</div>
```

```js
import "./menu-overlay.css";
import { menuOverlay } from "./menu-overlay.js";
const menu = menuOverlay(document.getElementById("site-menu"));
```

Requires GSAP 3.13 or later (SplitText is included free in the `gsap` package).

## Accessibility

- `role="dialog"` with `aria-modal`, and every page element behind it is `inert`, so screen readers and Tab cannot reach the page underneath.
- Focus management: first link on open, back to the trigger on close; Tab wraps.
- Escape closes from anywhere in the menu.
- Scroll lock compensates for the scrollbar width, so the page does not shift sideways.
- The current page is marked with `aria-current="page"`.
- **Reduced motion:** a 200ms fade only. Every keyboard behaviour is unchanged.
- **No JavaScript:** the overlay stays `display: none`. Provide your normal nav links in the page as well.

## Performance

- The timeline is built once and reused; open and close are `play()` and `reverse()`.
- `clip-path` inset animations are composited in modern browsers. SplitText creates one element per letter of the link labels only.

## Credits

Code by Paul Stephen, from his portfolio's site navigation. The overlay structure was inspired by the menu on Zilox's site; this version replaces its layout and adds the accessibility layer (dialog semantics, focus trap and return, Escape, inert background, scroll lock), which the reference lacked.
