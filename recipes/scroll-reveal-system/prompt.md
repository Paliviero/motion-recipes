# Prompt: scroll reveal system

Paste this into Claude Code, Cursor, or any coding agent. Replace the bracketed parts.

```text
Build a single scroll-reveal system for my [Next.js / Astro / plain HTML] site using GSAP and ScrollTrigger.
It must be driven only by data attributes so designers can add motion without touching JavaScript.

Variants:
- data-reveal            fade up 28px over 0.9s, expo.out, 80ms stagger between siblings that enter together
- data-reveal="mask"     headings wipe up from a hard bottom edge using clip-path inset(0 0 100% 0) -> inset(0 0 -10% 0), then clearProps clipPath
- data-reveal="line"     hairline dividers draw in from the left with scaleX 0 -> 1, power4.inOut, 1.2s
- data-reveal="card"     cards settle from scale 0.96 and 20px down while fading in
- data-parallax          an image drifts yPercent -5 -> 5 against the scroll, scrubbed to the scrollbar
- data-count="N"         numbers count from 0 to N once, with optional data-prefix and data-suffix, and always finish by restoring the authored text (so "1,200+" keeps its comma)

Hard requirements:
1. Markup must be complete and visible with JavaScript disabled. Only elements still below the fold are hidden, and only right before their trigger is armed, so nothing above the fold flickers.
2. prefers-reduced-motion: reduce => no movement and no counting. Show the finished state.
3. Use ScrollTrigger.batch with once: true for the entrance variants.
4. Everything runs inside one gsap.context so cleanup is a single revert(). If the framework re-renders routes, re-run on navigation and clean up the previous run.
5. Call ScrollTrigger.refresh() after window load, because fonts and images move layout.
6. Share eases and durations from one tokens object (expo.out for entrances, power4.inOut for travelling panels).

Deliver: the module, a small demo page that exercises every variant, and a short README section explaining each attribute.
```

## Why this prompt works

- It names the exact easing and distances, so the output is reproducible rather than "fade in nicely".
- Requirement 1 prevents the most common failure of AI-generated scroll code: content stuck invisible when scripts fail.
- Requirement 5 prevents the other common failure: triggers measured before fonts load.
