/**
 * Letter-slide text: every character gets its own clipping window holding the
 * letter and an identical copy just below it. CSS slides each pair up one line
 * on hover/focus of the nearest `.hover-target`, 22ms apart. This script only
 * builds the markup; the motion is pure CSS, so it is cheap and repeatable.
 *
 * Accessibility: the original text stays in a visually hidden span; the letters
 * are aria-hidden, so screen readers announce the label once.
 *
 * Works on server-rendered markup too: render the same structure and skip this.
 */
const graphemes = (s) =>
  typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment)
    : Array.from(s);

export function slideText(el) {
  if (el.dataset.slideReady) return;
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  el.textContent = "";
  el.classList.add("slide");
  const sr = document.createElement("span");
  sr.className = "slide__sr";
  sr.textContent = text;
  const vis = document.createElement("span");
  vis.setAttribute("aria-hidden", "true");
  let i = 0;
  text.split(" ").forEach((word, w) => {
    if (w > 0) vis.append(" ");
    const wordEl = document.createElement("span");
    wordEl.className = "slide__word";
    for (const ch of graphemes(word)) {
      const c = document.createElement("span");
      c.className = "slide__ch";
      c.style.setProperty("--i", String(i++));
      c.innerHTML = '<span class="slide__a"></span><span class="slide__b"></span>';
      c.firstChild.textContent = ch;
      c.lastChild.textContent = ch;
      wordEl.append(c);
    }
    vis.append(wordEl);
  });
  el.append(sr, vis);
  el.dataset.slideReady = "true";
}

export const initSlideText = (scope = document) => scope.querySelectorAll("[data-slide-text]").forEach(slideText);
