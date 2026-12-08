# Prompt: text reveal engine

```text
Build a dependency-free text reveal engine using the Web Animations API. API: textReveal(el, { split: "letter" | "word" | "line", effect, trigger: "view" | "load" | "manual", stagger, duration, maxTotal, easing }) returning { state, finished, play, replay, revert, destroy }. Also provide initTextReveal(root) that reads data-text-reveal, data-split, data-effect and data-trigger attributes.

Effects (the "from" state; the "to" state is always the element's natural look): fade; rise (translateY 0.6em); drop (translateY -0.6em); blur (blur 0.2em); pop (scale 0.4 with an overshoot cubic-bezier(0.34,1.56,0.64,1)); mask (translateY 110% inside an overflow:hidden wrapper); flip (perspective rotateX -80deg from the bottom edge); skew (translateY 0.4em + skewY 8deg). Default easing cubic-bezier(0.16,1,0.3,1). Use em units so distances scale with font size.

Accessibility is the main requirement:
- Do not leave split spans as the accessible text. Insert a visually hidden element holding the real text, and put every split piece inside an aria-hidden container. Make the hidden copy user-select:none so copying a heading never duplicates it.
- If prefers-reduced-motion: reduce, do nothing at all: do not split, do not hide.
- Without JavaScript the text must simply be visible. Only add a "pending" class that hides the text while splitting, and give it a 3 second failsafe.

Correctness:
- Split letters by grapheme using Intl.Segmenter when available, and keep each word's letters inside a nowrap inline-block so words never break mid-word. Disable ligatures for letter splits.
- Line splitting must measure real layout: lay words out as inline-blocks, group them by offsetTop, then rebuild each line as a block that cannot re-wrap (white-space: nowrap). Wait for document.fonts.ready before measuring. Re-measure with a ResizeObserver when the width changes (not while animating; defer until finished).
- Mask wrappers need a little padding with an equal negative margin so descenders and italics are not clipped and layout does not shift.
- Cap the total stagger: stagger = min(base, maxTotal / (pieces - 1)), so long paragraphs do not take seconds to reveal. Defaults: letter 30ms, word 80ms, line 120ms, maxTotal 1.2s.
- Create each animation paused with fill: "both" so the from-state holds through each piece's delay, then play on trigger. When all animations finish, cancel them so no inline styles or animation state remain.
- The "view" trigger uses IntersectionObserver with rootMargin "0px 0px -10% 0px" and fires once.

Deliver: text-reveal.js, text-reveal.css, a demo with all eight effects at all three split levels, a width slider proving lines re-measure, and a panel showing what a screen reader receives.
```

## Why this prompt works

- It makes accessibility the *first* requirement and says exactly how to meet it. Without that, every AI-generated split-text component announces text letter by letter.
- "Measure real layout" and "wait for fonts" prevent the classic line-split bug: lines computed against a fallback font, then wrapping differently once the real font loads.
- Capping total stagger stops a 300-character paragraph taking ten seconds to appear.
