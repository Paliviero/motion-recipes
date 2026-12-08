# Prompt: sticky stacking panels

```text
Build a "featured products" section where full-height panels stack as you scroll, with a sticky tab bar. Use CSS position: sticky for the stacking (nothing pinned, no scroll hijacking) and GSAP ScrollTrigger only for state. Vanilla JS: stackPanels(section, { barOffset }) returning { active, destroy }.

Structure: a sticky tab bar (top 0, 72px tall, translucent background with backdrop blur) holding a horizontal list of <button> tabs (one per product, with a small "01" index) and a 3px progress line on the right (hidden under 768px). Below it, a track of <article> panels.

Stacking (CSS only): every panel is position: sticky at top = bar height + 12px, height = 100svh − bar height − 24px (min 30rem), overflow hidden, rounded. Because they all stick at the same top, each panel rises over the previous one. Add a spacer after the last panel (25svh) so it rests before the section scrolls on. This must work with JavaScript off.

State (JS): one ScrollTrigger on the track, start "top 70%", end "bottom bottom". On update: set the progress line's scaleX to progress (transform-origin left); active index = floor(progress × count × 0.999), clamped. Mark the active tab with aria-current="step" (it gets a gradient pill behind it via a ::before fading in over 300ms; inactive tabs are at 55% opacity). Add .is-past to every panel before the active one: CSS scales it to 0.94 from the top centre and dims it to brightness(0.5), 800ms cubic-bezier(0.16,1,0.3,1).

Tabs: clicking scrolls to that panel's position in the flow (track's page top + panel.offsetTop − bar height), smooth. On narrow screens the tab strip scrolls sideways with a hidden scrollbar; when the active tab changes, scroll the strip so the active tab is centred. Tabs are at least 44px tall.

Reduced motion: keep the CSS stacking (it is just scrolling), keep aria-current and the progress line, but never add .is-past, remove transitions, and use behavior "auto" instead of smooth scrolling.

Each panel is an <article> labelled by its heading.
```

## Why this prompt works

- "Sticky, nothing pinned" avoids the most common AI default for this effect: a GSAP pin with a long scroll distance that hijacks the page and breaks when content height changes.
- It separates what CSS does (stacking) from what JS does (state), so the section degrades to plain stacked panels instead of breaking.
- The 0.999 factor stops the last tab from flickering off at the very end of the range.
