# Infinite marquee

A seamless, edge-faded strip in pure CSS. No JavaScript.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/marquee.css`](./src/marquee.css)

## What it does

The list is rendered twice inside a track that slides `-50% → 0`. When the first copy has fully moved, the second sits exactly where the first started, so the loop is seamless. Edges fade through a CSS mask.

## Use it

```html
<link rel="stylesheet" href="marquee.css" />

<div class="marquee" aria-label="Tools">
  <div class="marquee__track">
    <ul class="marquee__row"><li>Figma</li><li>Next.js</li><li>GSAP</li></ul>
    <ul class="marquee__row" aria-hidden="true"><li>Figma</li><li>Next.js</li><li>GSAP</li></ul>
  </div>
</div>
```

Speed: `style="--marquee-duration: 30s"`. Reverse: add `marquee--rtl`.

> The duplicate row must contain at least enough content to fill the container width, or a gap appears on wide screens. Add more items, or repeat the list more than twice and adjust the translate distance accordingly.

## Accessibility

- **Reduced motion:** animation stops, the strip wraps into an ordinary list, and the duplicate row is removed so nothing is announced or shown twice.
- **Screen readers:** the second copy is `aria-hidden`; the first is a real `<ul>` with a label.
- **Pause control:** pauses on hover and keyboard focus (WCAG 2.2.2 asks for a pause mechanism for auto-moving content that lasts over 5 seconds; for strips containing links, consider adding a visible pause button).

## Performance

- Only `transform` animates, so it runs on the compositor with no layout or paint work per frame.
- `mask-image` is rasterised once. Avoid animating the mask.

## Credits

Original work by Paul Stephen.
