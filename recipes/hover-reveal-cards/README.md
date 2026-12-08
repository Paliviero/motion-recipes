# Hover-reveal cards

Three CSS-only card interactions from Paul Stephen's portfolio:

1. **Fill card**: the brand gradient sweeps in from the left and fills the card; the copy turns white.
2. **Expanding row**: a service row drops a fill from its top edge and opens to show a photo and details.
3. **Media card**: the image pushes in slowly, the title nudges right, the frame lifts, and a "View project" tag rises in.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/hover-cards.css`](./src/hover-cards.css)

## What it does

- Every effect is a `transform`, `color`, `box-shadow` or `grid-template-rows` transition. No JavaScript.
- The expanding row animates height with `grid-template-rows: 0fr → 1fr`, so nothing is measured and the content can be any length.
- Hover styles apply only on fine pointers; keyboard focus mirrors every hover state.

## Use it

```css
@import "./hover-cards.css";
```

```html
<li class="fill-card">
  <span class="fill-card__fill" aria-hidden="true"></span>
  <span class="fill-card__index fill-card__muted">01</span>
  <h3 class="fill-card__text"><a href="/x">Systems before screens</a></h3>
  <p class="fill-card__muted">…</p>
</li>

<li class="offer-row">
  <span class="offer-row__fill" aria-hidden="true"></span>
  <h3><a href="/design">Product design</a></h3>
  <div class="offer-row__more"><div> <figure class="offer-row__media"><img …></figure> <p>…</p> </div></div>
</li>

<a class="media-card" href="/work/x">
  <div class="media-card__frame"><img class="media-card__media" …><span class="media-card__tag" aria-hidden="true">View ↗</span></div>
  <h3 class="media-card__title">Release dashboard</h3>
</a>
```

See [`demo/index.html`](./demo/index.html) for complete markup. Theme with `--hc-grad`, `--hc-fill` and `--hc-accent`.

## Accessibility

- **Keyboard:** `:focus-within` / `:focus-visible` produce the same state as hover. Tabbing into a service row opens it.
- **Touch:** under `(hover: none)` every service row is open, so phone users see all the details.
- Nothing is hidden from assistive technology: collapsed row details are clipped visually but stay in the accessibility tree.
- **Reduced motion:** transitions are removed; states change instantly.
- White text sits on the fill gradient, so every stop must hold AA contrast with white. The default stops (#2b3a8c, #3a4da8, #5a4fb0) all exceed 6:1. Light lavender stops would fail; check yours.

## Performance

- Transforms and colour only, except `grid-template-rows`, which triggers layout for one row at a time. Fine for lists; avoid it in a 200-row table.
- The slow image push-in (900–1000ms) is a scale on the composited layer.

## Credits

Code by Paul Stephen, from his portfolio's home and work pages. The fill card was inspired by Upodes' insight cards and the expanding service rows by Scalient's services list; the CSS (fill layers, grid-row expansion, touch and focus handling) is original.
