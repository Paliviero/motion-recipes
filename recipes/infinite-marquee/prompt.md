# Prompt: infinite marquee

```text
Create an infinite horizontal marquee for a list of [tools / logos / client names] using ONLY CSS. No JavaScript.

- Render the list twice inside a flex track whose width is max-content. Animate the track translateX from -50% to 0 (left to right) with linear timing, infinite. A CSS variable --marquee-duration controls speed (default 46s). A modifier class reverses direction.
- Put the SAME gap after every item including the last, using padding-right on each row, so the seam between copy one and copy two is identical to every other gap. No visible jump when the loop restarts.
- Fade both edges with a mask-image linear-gradient (transparent -> black at 14% -> black at 86% -> transparent). Include the -webkit- prefix.
- Pause on hover and on :focus-within.
- Accessibility: the visible list is a real <ul>. The duplicate row has aria-hidden="true" so assistive tech reads each item once. Give the container an aria-label.
- prefers-reduced-motion: reduce => no animation, remove the mask, let the first row wrap onto multiple lines, and display:none the duplicate row.

Deliver: marquee.css, the markup pattern, and a demo page with a second reversed, faster strip.
```

## Why this prompt works

- "Same gap after every item including the last" is the detail that removes the stutter at the loop point, which is the usual complaint about marquees.
- The reduced-motion requirement is specific: it removes the duplicate row, otherwise reduced-motion users see every item twice.
