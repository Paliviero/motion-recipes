# Text reveal engine

Reveal text by **letter, word or line** with eight effects, without making it unreadable for people who use assistive technology.

**Prompt:** [`prompt.md`](./prompt.md) · **Code:** [`src/text-reveal.js`](./src/text-reveal.js) · [`src/text-reveal.css`](./src/text-reveal.css)

## What it does

| Split | Behaviour |
|---|---|
| `letter` | Grapheme-aware (emoji and accents stay whole). Letters of a word stay together in a no-break group. |
| `word` | Each word is one piece. |
| `line` | Lines are **measured from the rendered layout** after fonts load, then re-measured when the width changes. |

Effects: `fade`, `rise`, `drop`, `blur`, `pop` (overshoot), `mask` (clip wipe), `flip`, `skew`.

It uses the Web Animations API, so there is **no dependency**. Animations are cancelled on completion, leaving no inline styles or compositor layers behind.

## Use it

```js
import "./text-reveal.css";
import { textReveal } from "./text-reveal.js";

const reveal = textReveal(document.querySelector("h1"), {
  split: "word",       // "letter" | "word" | "line"
  effect: "mask",      // fade | rise | drop | blur | pop | mask | flip | skew
  trigger: "view",     // "view" | "load" | "manual"
  duration: 0.9,       // seconds per piece
  // stagger: 0.08,    // optional; defaults per split. Total spread is capped by maxTotal (1.2s).
});

reveal.replay();       // also: play(), revert(), destroy(), .state, .finished
```

Declarative:

```html
<h1 data-text-reveal data-split="word" data-effect="mask" data-trigger="load">Hello world</h1>
```

```js
const cleanup = initTextReveal(); // call cleanup() on teardown
```

The element should be block-level (headings and paragraphs are). Content is flattened to plain text.

## Accessibility

- **No letter-by-letter announcements.** The real text sits in a visually hidden element; every split piece is inside an `aria-hidden` container. Screen readers announce the sentence once. (Splitting text into spans and leaving it exposed is the most common accessibility bug in animated headings.)
- **Reduced motion:** the text is never split or hidden. It is rendered exactly as authored.
- **No-JS safe:** the only hiding class is added by the script itself while it measures, and it has a 3 second failsafe.
- **Copy and paste:** the hidden copy is `user-select: none`, so copying a heading does not duplicate it.
- **Known limits:** plain text only (nested links or emphasis are flattened). `letter` splitting disables ligatures and loses kerning between letters, so avoid it for long text or fonts that rely on kerning.

## Performance

- Animates `transform`, `opacity` and (for `blur`) `filter`, one element per piece.
- `blur` is the costly effect: it filters every piece. Prefer `word` or `line` with `blur`, and keep it short.
- The total stagger spread is capped (default 1.2s), so a long paragraph does not take seconds to reveal.
- Line mode re-measures only when the element's width changes, and never mid-animation.
- Letter splitting creates up to two elements per character. Use `word` or `line` for anything beyond a heading.

## Credits

Original work by Paul Stephen. The split levels (letter, word, line) and the effects are generic techniques; no third-party code or prompts are included.
