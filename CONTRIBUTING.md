# Contributing

Thanks for helping. This project is small on purpose: a few excellent, accessible recipes beat many rough ones.

## Add a recipe

```
recipes/<kebab-case-slug>/
  README.md        what it does, how to use it, accessibility, performance, credits
  prompt.md        the copy-paste prompt (a fenced ```text block) + why it works
  recipe.json      metadata used by the gallery
  src/             the code, self-contained
  demo/
    index.html     standalone demo page
    main.(js|ts)   optional entry; bundled by esbuild to bundle.js / bundle.css
```

1. Copy an existing recipe folder and rename it.
2. Fill in `recipe.json`. Required keys: `title`, `summary`, `category`, `tags`, `tech`, `reducedMotion`, `license`.
3. Write the README with these exact headings: `## What it does`, `## Use it`, `## Accessibility`, `## Performance`, `## Credits`.
4. Write `prompt.md`. The prompt must explicitly ask for reduced-motion handling.
5. Run:

   ```bash
   npm install
   npm run validate
   npm run dev
   ```

6. Optional but encouraged: `pip install playwright && playwright install chromium`, then `npm run test:e2e` (checks every demo in real Chromium, including reduced motion and no-JS).
7. Open the demo with **reduce motion enabled** in your OS and confirm the finished state appears with nothing moving. Open it with JavaScript disabled and confirm content is visible.

## Quality bar

- Reduced motion shows the finished state; it is not just a shorter animation.
- Content is visible without JavaScript.
- Animate `transform` and `opacity`. Justify anything else.
- Decorative duplicates are `aria-hidden`. Animated numbers expose their real value to assistive tech.
- Contrast: where text sits on a moving or gradient surface, check WCAG 2.2 AA.
- **Originality:** submit your own work. Do not copy another site's effect, character, brand or assets, even "inspired by" if the result is recognisably the same. If you reuse a library, say so under Credits.
- Test in at least Chromium plus one other engine, and state what you tested.

## Pull requests

- One recipe per PR.
- Fill in the PR template checklist.
- Prompts should be ones you have actually run. Say which tool and model produced the result you are submitting.

## Reporting bugs

Use the bug template. Include browser, OS, the recipe slug and a screenshot or recording. Safari and Firefox reports for the experimental recipes are especially useful.

## Conduct

Be kind and constructive. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
