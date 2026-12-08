# Prompt: glass lens headline

```text
Create a "liquid glass" lens that slowly travels back and forth along one line of a hero headline, bending and colour-splitting the letters beneath it. Vanilla JS + GSAP + an SVG filter. No WebGL.

Structure:
- The real headline text is never modified: it stays selectable, readable and indexable.
- The lens is a circular, absolutely positioned span (diameter ~0.92em, so it scales with the type). Inside it is an aria-hidden COPY of the line, counter-translated so the copy stays perfectly aligned with the real text while the lens moves over it.
- The lens contents are filtered with an SVG filter (filterUnits userSpaceOnUse, sized in px to the lens):
  1. Generate a displacement map on a canvas (256x256): for each pixel compute the normalised radius r; below r=0.3 no shift, above it smoothstep towards 1 so the rim bends harder (this is the "splay"). Encode x shift in the red channel and y shift in green around 128. Use it via feImage.
  2. Run feDisplacementMap three times from SourceGraphic with scale = lensSize * 0.34 * (1 + k * 0.12) for k = -1, 0, 1. This is chromatic dispersion.
  3. Isolate R from the first, G from the second, B from the third with feColorMatrix, recombine with feBlend mode screen, then feGaussianBlur stdDeviation 0.35.
- Add a 1.22x scale on the filtered layer for centre magnification.
- CSS only for the body: a faint radial fill denser at the rim, a hairline inset ring, soft outer glow, a crescent highlight at the top and a small caustic glint low-right using pseudo-elements. Add a subtle 9s border-radius "liquid" drift animation. Expose the tint and glint as CSS custom properties.

Motion:
- gsap.to a proxy {x} with sine.inOut, repeat -1, yoyo, duration ~7s. Travel only between inset = 35% of lens width and (text width - inset), measured with a Range on the text node, not its container.
- Fade the lens in after 1.4s.
- Pause with IntersectionObserver when the headline is off screen. Rebuild the filter and path on ResizeObserver.

Accessibility: if prefers-reduced-motion: reduce, do not create the lens at all. The lens is aria-hidden and pointer-events: none.

Deliver: glass-lens.js (export glassLens(line, {from, duration, delay}) that returns a cleanup function), glass-lens.css, and a demo page.
```

## Why this prompt works

- It specifies the *optics* (map, three displacements, recombine), not the vibe, so the output is reproducible.
- "Counter-translate the copy" is the non-obvious trick that keeps the magnified text aligned with the real text underneath.
