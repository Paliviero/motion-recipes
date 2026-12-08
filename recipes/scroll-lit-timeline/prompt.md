# Prompt: scroll-lit timeline

```text
Build a vertical timeline section where a line is drawn down through every milestone as the user scrolls. Use GSAP ScrollTrigger and an SVG overlay. Vanilla JS: litTimeline(root, { amplitude, start, end, scrub }) returning { refresh, destroy }.

Markup: a container with an <ol>; each <li> has a round numbered marker (data-tl-marker) and a content block (data-tl-item). On screens 768px and wider, the markers sit on a centre axis and the content alternates left (right-aligned) and right. On phones, markers sit in a left column beside the text.

The line:
- Measure the centre of every marker relative to the container (getBoundingClientRect). Build one SVG path: a straight segment from the top edge to the first marker; between consecutive markers a cubic Bézier that sweeps out to alternating sides (control points at 35% and 65% of the vertical gap, offset horizontally by the amplitude); a straight segment from the last marker to the bottom. Amplitude: min(90px, 8% of width) on desktop, 10px under 768px.
- Draw it twice: a dim base path (white at 14% opacity, 1.5px) and a lit path (2.5px, round caps, vertical three-stop gradient, a soft glow via feGaussianBlur stdDeviation 4 merged with the source).
- Reveal the lit path with stroke-dasharray = total length and stroke-dashoffset = length − progress × length.
- A small white circle (r 5, same glow) sits at the head of the lit path (getPointAtLength). Hide it at progress 0 and 1.
- For each marker, find its distance along the path by binary search on y with getPointAtLength (24 iterations). When the lit length passes it (2px tolerance), add .is-on to that marker and its content. Reached milestones stay lit when scrolling back up only if the light is still past them.

Scroll: ScrollTrigger on the container, start "top 70%", end "bottom 60%", scrub 0.6. Re-measure and redraw the path in onRefresh. Call ScrollTrigger.refresh() from a ResizeObserver on the container and after document.fonts.ready, because reflowing text moves the markers.

States (CSS): before the script runs, show a plain gradient axis line and every milestone fully lit. When the script has drawn the curve it sets data-tl-live on the container; only then hide the plain axis and dim unreached content (opacity 0.28, translateY 14px). A lit marker gets a gradient fill, white number and a soft halo. Content transitions: opacity 600ms, transform 700ms cubic-bezier(0.16,1,0.3,1).

Reduced motion (prefers-reduced-motion: reduce): draw the curve, set progress to 1 (all lit, no head), do not create the ScrollTrigger, remove transitions. Re-draw on resize.

The SVG is aria-hidden. Use a unique gradient/filter id per instance. Expose theme colours as CSS custom properties.
```

## Why this prompt works

- "Through the measured centre of every marker" is the line that matters. Without it, AI tools draw a decorative sine wave that misses the milestones as soon as the copy changes length.
- The binary search on `getPointAtLength` is what makes "switch on when the light arrives" exact, instead of switching on by scroll percentage and drifting out of sync.
- The no-JS and `data-tl-live` rules stop the classic failure: a timeline that stays invisible when the script fails.
