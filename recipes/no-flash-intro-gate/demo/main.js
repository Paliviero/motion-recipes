import "../src/intro.css";
import { introDone, introPlaying } from "../src/intro-gate.js";

document.getElementById("replay")?.addEventListener("click", () => location.reload());

const overlay = document.querySelector(".intro");

if (overlay && introPlaying()) {
  // Plain Web Animations API, so the recipe has zero dependencies.
  const word = overlay.querySelector(".intro__word");
  const top = overlay.querySelector(".intro__panel--top");
  const bottom = overlay.querySelector(".intro__panel--bottom");
  const ease = "cubic-bezier(0.77, 0, 0.175, 1)";

  const finish = () => {
    introDone();
    overlay.remove();
  };

  // Lock scroll while the intro plays; always release it.
  document.documentElement.style.overflow = "hidden";
  const release = () => (document.documentElement.style.overflow = "");

  const enter = word.animate(
    [{ opacity: 0, transform: "translateY(0.4em)" }, { opacity: 1, transform: "none" }],
    { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" },
  );

  enter.finished
    .then(() => new Promise((r) => setTimeout(r, 700)))
    .then(() => {
      word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
      const a = top.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 900, easing: ease, fill: "forwards" });
      bottom.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 900, easing: ease, fill: "forwards" });
      return a.finished;
    })
    .then(() => {
      release();
      finish();
    })
    .catch(() => {
      release();
      finish();
    });

  // Belt and braces: the CSS failsafe hides the overlay at 6s; this releases scroll.
  setTimeout(release, 6000);
}
