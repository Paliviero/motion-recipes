# Prompt: letter-slide button

```text
Build a pill button and nav-link hover effect where the label rolls up letter by letter. Motion must be pure CSS; JavaScript may only build the markup (or render it on the server).

Label markup (slideText(el)): keep the original text in a visually hidden span (user-select: none). Put the letters in an aria-hidden span. Group each word's letters in a nowrap inline-block. Each character (grapheme, via Intl.Segmenter) is an inline-block, overflow:hidden window holding two copies: .slide__a in flow, .slide__b absolutely positioned directly below it (top: 100%). Give each character an index custom property --i, counted across the whole label.

Motion: on hover of the nearest .hover-target ancestor, translate both copies up 100% with transition transform 520ms cubic-bezier(0.16,1,0.3,1) and transition-delay calc(var(--i) * 22ms). Apply hover only inside @media (hover: hover) and (pointer: fine) so touch screens never get a stuck state, and mirror every hover state with :focus-visible for keyboard users.

Pill button: 52px tall, full radius, label then a 36px circular icon. The resting fill (a gradient, or a solid accent for the primary variant) is a ::before layer fading to opacity 0 over a dark base on hover (gradients cannot transition directly), 320ms. Text turns white. Add an inset 1px white 20% ring on hover. :active scales to 0.98 over 120ms.

Icon: a circular window (overflow hidden plus clip-path: circle(50%)) holding two full-size faces stacked vertically: face A white with a dark arrow, face B the gradient with a white arrow, starting at translateY(100%). On hover A moves to -100% and B to 0, 420ms same easing. Clipping to a true circle guarantees the waiting face never shows at the corners.

Arrow swap (standalone): two arrows in a grid cell, each a layer the full size of the box; the incoming one starts at translate(-110%, 110%); on hover the outgoing one moves to translate(110%, -110%) and the incoming one to 0. Moving a whole box (not a few pixels) means no arrow tip can peek in a large circle.

Variants: primary (accent fill, dark text), dark (gradient fill, white text), secondary (outlined, transparent).

Reduced motion: remove every transition so states swap instantly; no :active scale. The accessible name is the hidden copy, so screen readers announce the label once.
```

## Why this prompt works

- Most AI-generated "rolling text" buttons duplicate the label for screen readers and stick in their hover state on phones. The prompt names both failures and the fix.
- Specifying "a layer the full size of the box" for the arrows prevents the common visual bug where an arrow tip peeks into the circle before the hover.
