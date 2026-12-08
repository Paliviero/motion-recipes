#!/usr/bin/env node
/**
 * WCAG 2.2 contrast check for the stats-reveal palette. Zero dependencies.
 *   node check-contrast.mjs [pageBg] [archTop] [archBottom] [textOnDark] [accent]
 * Defaults = the values in stats-reveal.css. Exit code 1 if anything fails.
 *
 * Rules enforced (WCAG 2.2 AA):
 *   - Small text (labels, eyebrow, body)        >= 4.5 : 1
 *   - Large text (>=24px, or >=18.66px bold)    >= 3   : 1   (numbers, signature)
 *   - Text on the arch is checked at 6 points down the gradient, because the text
 *     sits at different heights. The gradient runs top->bottom across the arch box.
 * If a stop fails, the script prints a darkened hex that passes.
 */
const [bg = "#0A0F24", a = "#1B2766", b = "#3A4DA8", on = "#F4F6FF", accent = "#A9B8F0"] = process.argv.slice(2);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.replace("#", "").slice(i - 1, i + 1), 16));
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const L = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (x, y) => {
  const [hi, lo] = [L(x), L(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (x, y, t) => x.map((v, i) => v + (y[i] - v) * t); // t=0 -> x, t=1 -> y
const blend = (fg, bgc, alpha) => mix(bgc, fg, alpha); // fg at `alpha` over bgc

const BG = rgb(bg), A = rgb(a), B = rgb(b), ON = rgb(on), ACC = rgb(accent);
// Alphas used by the stylesheet for text on the arch (keep in sync with stats-reveal.css)
const TEXT = [
  ["heading", 1.0, 4.5],
  ["body", 0.88, 4.5],
  ["eyebrow", 0.8, 4.5],
  ["signature (large)", 0.95, 3],
];

let fail = 0;
const row = (label, r, min) => {
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label.padEnd(44)} ${r.toFixed(2).padStart(6)} : 1   (needs ${min})`);
  return ok;
};

console.log(`\nPage bg ${bg} | arch ${a} -> ${b} | text ${on} | accent ${accent}\n`);
console.log("— On the dark page —");
row("numbers (large) on page bg", ratio(ON, BG), 3);
row("labels (small mono) on page bg, 85% alpha", ratio(blend(ON, BG, 0.85), BG), 4.5);
row("accent on page bg (dots, lines, large only)", ratio(ACC, BG), 3);
const AAA = ratio(blend(ON, BG, 0.85), BG);
console.log(`info  labels at AAA (7:1)?                          ${AAA >= 7 ? "yes" : "no"}`);

console.log("\n— On the arch (text sits at different heights) —");
for (const t of [0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
  const g = mix(A, B, t);
  for (const [name, alpha, min] of TEXT) {
    // only check the text that actually lives in that part of the arch
    const zone = { heading: [0.25, 0.55], body: [0.4, 0.85], eyebrow: [0.25, 0.4], "signature (large)": [0.85, 1] }[name];
    if (t < zone[0] || t > zone[1]) continue;
    const ok = row(`${name} @ ${Math.round(t * 100)}% down (${hex(g)})`, ratio(blend(ON, g, alpha), g), min);
    if (!ok) {
      // find a darker stop that passes
      for (let k = 0.05; k <= 1; k += 0.05) {
        const d = mix(B, BG, k);
        if (ratio(blend(ON, mix(A, d, t), alpha), mix(A, d, t)) >= min) {
          console.log(`      -> darken the bottom stop to about ${hex(d)} (or darker)`);
          break;
        }
      }
    }
  }
}

console.log("\n— Shape visibility (info, decorative) —");
console.log(`info  arch top vs page bg: ${ratio(A, BG).toFixed(2)}:1, arch bottom vs page bg: ${ratio(B, BG).toFixed(2)}:1`);

console.log(fail ? `\n${fail} check(s) FAILED\n` : "\nAll checks passed (WCAG 2.2 AA)\n");
process.exit(fail ? 1 : 0);
