# Prompt: pinned arch + metrics reveal

```text
Build a scroll-driven "arch + metrics" section with GSAP ScrollTrigger. No other animation library.

Behaviour, driven by ONE pinned, scrubbed timeline plus ONE time-based timeline:
1. The section scrolls in as a full-bleed coloured panel (a "curtain") on a dark page.
2. When it reaches the top it pins for about 2.4 viewport heights of scroll.
3. Scroll progress animates the panel's clip-path from the whole viewport to a centred arch (semicircular top, flat bottom). Animate the inset values and the corner radius as plain numbers on a proxy object and write the clip-path string in onUpdate. Radius = arch width / 2.
4. At ~40% progress a separate, time-based timeline plays: four stat blocks fade up in the order top-left, top-right, bottom-left, bottom-right; numbers count from 0 with power2.out over 1.6s; SVG connector paths draw from each number to the arch edge using pathLength=1 and strokeDashoffset; a dot pops at the end with back.out(2.5). It must reverse (faster) if the user scrolls back up. Time-based, not scrubbed, so counters always finish cleanly.
5. A short hold at the end, then the pin releases.

Engineering requirements:
- Core is framework-free: initStatsReveal(root, options) returns a cleanup function. Provide a thin React wrapper that calls it in a layout effect and returns the cleanup (it must survive React StrictMode's double mount).
- Measure geometry from the live DOM and write it to CSS variables. Rebuild connector paths in ScrollTrigger's onRefresh and after document.fonts.ready.
- Desktop (>=1024px): stats in the corners with connector lines. Below that: arch on top, 2x2 stat grid underneath, no lines.
- Use gsap.matchMedia. prefers-reduced-motion: reduce must render the FINISHED state immediately (arch clipped, final numbers, lines drawn), with no pin and no scrub.
- Accessibility: stats are a <dl>. The animated number is aria-hidden and the real value is in visually hidden text inside the <dt>, so screen readers never hear "0, 3, 17...".
- Colours as CSS variables. Include a zero-dependency script that checks WCAG 2.2 AA contrast for the palette (text on dark page, and text at several heights down the arch gradient).
- Everything scoped under one root class.

Deliver: core TypeScript, CSS, React wrapper, static HTML demo, and the contrast checker.
```

## Why this prompt works

- Splitting **scrubbed** (arch) from **time-based** (counters) is the key design decision. Scrubbed numbers stall mid-count when the user stops scrolling; time-based ones always finish.
- Stating the reduced-motion result as a *finished state* (not "shorter animation") avoids the usual half-measure.
