# motion-recipes

**Web motion you can prompt for.** Every recipe ships four things:

1. the **prompt** that reproduces it with an AI coding tool (Claude Code, Cursor, Copilot and so on),
2. the **tested code**,
3. a **live demo**,
4. a clear **reduced-motion** behaviour and accessibility notes.

Copy the prompt, or take the code. Nothing is hidden if JavaScript fails, and nothing moves for people who ask the OS for less motion.

**Gallery:** https://paliviero.github.io/motion-recipes/

## Why this exists

AI coding tools can produce animation quickly, but the first result is usually a demo: content that stays invisible when scripts fail, scroll triggers measured before fonts load, intros that flash or trap visitors, and nothing for reduced motion. These recipes capture the *prompts and constraints* that avoid those failures, together with working code that was extracted from production sites.

The prompts are written the way a senior designer would brief an engineer: exact easings, distances and failure modes, not "make it feel smooth".

### How the prompts were made

Each recipe started as working code in a production site (most of it from [Paul Stephen's portfolio](https://github.com/Paliviero)). The prompt was then written *from* that code: every value in it (easing curves, durations, distances, breakpoints, ARIA attributes) is read off the tested implementation, and the "Why this prompt works" notes name the failure each line prevents. So the prompt is a precise specification of code that is known to work, and `src/` is the reference answer to check an AI tool's output against.

### What is not here, and why

Some effects on the portfolio reproduce other studios' work closely (a hero split and a segmented image reveal measured from one site, an opening sequence and portrait "breathing" from another) or wrap a third-party library. Those stay out. Every recipe here is original code; where a pattern was inspired by another site, its README says so under **Credits**.

## Recipes

| Recipe | What it does | Tech | Level |
|---|---|---|---|
| [Scroll reveal system](recipes/scroll-reveal-system) | One data-attribute API: fade, mask wipe, drawn hairlines, card settle, parallax, count-up | GSAP | easy |
| [Pinned arch + metrics reveal](recipes/pinned-arch-reveal) | Section pins, closes into an arch, four metrics count up and connect with drawn lines | GSAP, TS, React wrapper | advanced |
| [Infinite marquee](recipes/infinite-marquee) | Seamless, edge-faded strip in pure CSS with an accessible duplicate row | CSS | easy |
| [No-flash intro gate](recipes/no-flash-intro-gate) | Decide before first paint whether an intro plays; survives SSR and always lets the visitor out | inline JS, WAAPI | medium |
| [Glass lens headline](recipes/glass-lens-headline) | A liquid-glass lens bends and colour-splits headline letters through an SVG filter (experimental) | GSAP, SVG | advanced |
| [Text reveal engine](recipes/text-reveal-engine) | Letter, word and line reveals with 8 effects; screen-reader-safe splitting, layout-measured lines, zero dependencies | Web Animations API | medium |
| [Scroll-lit timeline](recipes/scroll-lit-timeline) | A winding line draws down through every milestone as you scroll; a travelling light switches each one on | GSAP, SVG | medium |
| [Sticky stacking panels](recipes/sticky-stacking-panels) | Full-height panels stick and stack, covered ones ease back; a sticky tab bar tracks and jumps | CSS sticky, GSAP | medium |
| [Pinned horizontal gallery](recipes/pinned-horizontal-gallery) | Section pins while cards travel sideways, each straightening by its screen position; keyboard-safe | GSAP | medium |
| [Letter-slide button](recipes/letter-slide-button) | Labels roll up letter by letter, arrow swaps through a circular window; pure CSS, no stuck hover on touch | CSS | easy |
| [Hover-reveal cards](recipes/hover-reveal-cards) | Gradient fill card, expanding service row (grid 0fr→1fr), media card push-in; focus and touch handled | CSS | easy |
| [Accessible menu overlay](recipes/accessible-menu-overlay) | Clip-path panel wipes and masked letter labels, with focus trap, Escape, inert page and scroll lock | GSAP, SplitText | advanced |
| [Micro-feedback](recipes/micro-feedback) | Breathing status light, errors that drop in, direction-aware form steps, a tick that draws itself | CSS, SVG | easy |

Shared values live in [`tokens/`](tokens): `motion.json` for tools, `motion.css` for stylesheets.

## Use a recipe

**With an AI tool:** open a recipe's `prompt.md`, copy the fenced prompt, replace the bracketed parts, and run it in your project.

**With the code:** each recipe's `src/` folder is self-contained. Most need only `gsap`:

```bash
npm install gsap
```

**Run the gallery locally:**

```bash
git clone <this repo>
cd motion-recipes
npm install
npm run dev      # builds, then serves at http://localhost:4173
npm run validate # the quality gate used in CI
```

## Quality bar

A recipe is accepted only if it passes `npm run validate` and a human review of these rules:

- **Reduced motion is a designed state**, not a shortened animation. Show the finished state.
- **Content is visible without JavaScript.**
- **Animate `transform` and `opacity`;** avoid layout properties.
- **Accessible by default:** meaningful semantics, `aria-hidden` on decorative duplicates, contrast checked where text sits on moving or gradient surfaces.
- **Original work.** Do not submit near-copies of another site's effects, and do not include third-party assets or brand material you cannot relicense.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a recipe.

## Roadmap

Planned recipes (not yet built): spring-driven letter drop-in text, hover shutter reveals, horizontal pinned galleries, and view-transition page changes. Ideas and requests are welcome as issues.

## Licence

- **Code:** [MIT](LICENSE)
- **Prompts, documentation and tokens:** [CC BY 4.0](LICENSE-CONTENT.md). Please credit "motion-recipes".
- Dependencies keep their own licences (for example GSAP).

## Author

Created and maintained by [Paul Stephen](https://www.iampaulstephen.com), product designer.
