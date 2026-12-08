# Prompt: pinned horizontal gallery

```text
Build a project gallery section that pins while a row of cards travels from right to left with the scroll. Use GSAP ScrollTrigger and gsap.matchMedia. Vanilla JS: hGallery(section) returning { destroy }.

Markup: a section containing a pin wrapper; inside it a heading block (stays still) and a track of cards. Each card wraps one link.

Layout (CSS): below 640px one column; 640–1023px two columns; from 1024px the pin wrapper is 100dvh with content centred vertically, and the track is a single flex row (width: max-content, gap clamp(1.5rem, 2.6vw, 2.75rem), padding-left 52vw so the first card starts half-way across the screen). Card width: min(34vw, 58dvh, 34rem).

Desktop motion (min-width 1024px and no reduced motion):
- Distance = track.scrollWidth − window.innerWidth (so the last card stops at the right edge). Tween the track's x to −distance with ease "none", driven by a ScrollTrigger on the section: pin the wrapper, start "top top", end "+=" + distance, scrub 1, invalidateOnRefresh.
- Card entrance by screen position, not by time: for each card, p = clamp(0, 1, (viewportWidth − card.left) / (viewportWidth × 0.5)); e = 1 − (1 − p)³. Set opacity e, rotate 7° × (1 − e), y 48px × (1 − e), transform-origin bottom-left. Use gsap.quickSetter and run this in the tween's onUpdate and on refresh.
- On cleanup clear opacity, rotate, y and transform-origin.

Smaller screens (no reduced motion): no pin. Each card slides in once from x 96, rotate 4°, opacity 0 to rest, 1.2s expo.out, triggered at "top 88%", then clear its props.

Keyboard: on focusin inside the track (desktop only), compute where the focused card would sit 35% from the left edge and scroll the page to the matching point between the ScrollTrigger's start and end, so focused cards are never off screen.

Reduced motion: neither media query matches, so cards are a static grid, fully visible. Without JavaScript the same static layout shows.
```

## Why this prompt works

- Tying the entrance to *screen position* rather than a timeline is the detail that makes it feel physical; when scroll stops, the cards stop mid-entrance.
- `invalidateOnRefresh` with a function-based distance is what keeps the end point right after a resize. Without it, AI-generated versions overshoot or stop short.
- Horizontal scroll sections almost always forget keyboard users (a focused card can be 2,000px off screen). The prompt makes that a requirement.
