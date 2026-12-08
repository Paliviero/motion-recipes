# Prompt: hover-reveal cards

```text
Build three CSS-only hover patterns for cards. No JavaScript. Every hover state must also apply on :focus-within (or :focus-visible for a card that is itself a link), hover rules must live inside @media (hover: hover) and (pointer: fine), and @media (prefers-reduced-motion: reduce) must remove all transitions. Easing: cubic-bezier(0.16,1,0.3,1) for moving fills, cubic-bezier(0.23,1,0.32,1) for images and colour.

1. Fill card. The card is position:relative, isolation:isolate, overflow:hidden. A child span (aria-hidden) covers it at z-index -1 with a vertical brand gradient, starting at translateX(-102%). On hover it moves to translateX(0) over 650ms. Title and body turn white (body at 85% white) over 450ms; the small index number nudges 0.25rem right. The title link stretches over the card with an ::after inset 0, so the whole card is clickable and focus opens it.

2. Expanding row (a list of services). Closed: one line per row (index, title link, tags). A fill span drops from the top edge: scaleY(0) → scaleY(1), transform-origin top, 650ms. The details live in a wrapper with display:grid; grid-template-rows: 0fr → 1fr over 650ms (the inner child has overflow:hidden and min-height:0), which animates height without measuring it. The photo inside starts at scale(1.12) and settles to 1 over 1000ms. Under @media (hover: none), show every row open with the photo at rest, because touch users cannot hover.

3. Media card (the whole card is one link). The image frame has overflow:hidden; the image scales to 1.035 over 900ms; the title translates 0.375rem right over 420ms; the frame gains a soft shadow (0 28px 60px -28px at 35% ink) over 600ms; a small "View project ↗" tag (aria-hidden) fades and rises 6px into the bottom-right corner over 300ms. Put the scale on a wrapper if anything else already animates the image.

Keep all text in the DOM at all times (nothing hidden from screen readers). Provide custom properties for the gradient, row fill colour and accent.
```

## Why this prompt works

- `grid-template-rows: 0fr → 1fr` is named explicitly. Left alone, AI tools reach for `max-height: 999px` hacks with broken timing, or JavaScript height measurement.
- It makes the touch case a requirement ("show every row open"), which is the usual gap: hover-only details that phone users can never reach.
- "Mirror hover on focus" turns three visual effects into three accessible ones.
