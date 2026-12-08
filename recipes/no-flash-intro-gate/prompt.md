# Prompt: no-flash intro gate

```text
Add an opening intro animation to my [Next.js App Router / Astro / plain HTML] site that never flashes and can never trap a visitor.

Architecture (follow exactly):
1. A tiny inline <script> in <head> runs before first paint. It decides 'play' or 'skip' and stores the result on window.__intro. It must NOT set attributes or classes on <html> or <body>: in React/Next.js those root attributes can be reset during hydration, which silently cancels the intro in production while working in development.
2. Decision rules: skip if prefers-reduced-motion: reduce; skip if this page path is not in an allow-list; optionally play only once per browser tab session using sessionStorage. Wrap everything in try/catch and default to 'skip'.
3. When playing, the script injects a small <style> that reveals the overlay using the selector `html .intro { display: grid }` (higher specificity than the stylesheet's `.intro`, so script and stylesheet order can never break it). The overlay markup is in the initial HTML (server-rendered) so it covers the page from the first frame. By default CSS hides it (.intro { display: none }).
4. Failsafe: the .intro rule has a pure-CSS animation that sets visibility:hidden and pointer-events:none after 6s. A visitor can never be locked behind the intro, even if all JavaScript fails.
5. The intro itself: [describe your animation, e.g. a word fades in, then two panels part vertically]. Use the Web Animations API with no dependency. Lock page scroll while it plays and ALWAYS release it, including on error and via a timeout.
6. When finished set window.__intro = 'done' and remove the overlay node. Client-side route changes must never replay it.
7. In the framework component, read window.__intro; if it is not 'play', render nothing.

Deliver: the gate script generator (options: once, paths), the CSS, the overlay component, and a demo page. Explain in the README why the decision is stored on window and not on <html>.
```

## Why this prompt works

- Point 1 encodes a real production bug: a gate that stored its decision as an `<html>` attribute worked in dev and failed in production because the framework reset root attributes on hydration.
- Point 4 turns a fragile "JS must finish" dependency into a hard guarantee.
