import "../src/text-reveal.css";
import { EFFECTS, textReveal } from "../src/text-reveal.js";

const grid = document.getElementById("grid");
const para = document.getElementById("para");
const wrap = document.getElementById("para-wrap");
const range = document.getElementById("width");
const info = document.getElementById("lines-info");
const srOut = document.getElementById("sr-out");

let split = "letter";
let instances = [];

function mount() {
  instances.forEach((i) => i.destroy());
  instances = [];
  grid.innerHTML = "";
  for (const name of Object.keys(EFFECTS)) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `<h3 class="sample" data-name="${name}">Motion that respects every reader</h3><p class="tag">${name} · ${split}</p>`;
    grid.append(card);
    instances.push(textReveal(card.querySelector(".sample"), { split, effect: name, trigger: "view" }));
  }
  // What assistive tech receives for the first card.
  setTimeout(() => {
    const first = grid.querySelector(".sample");
    const text = first.querySelector(".tr-sr")?.textContent ?? first.textContent;
    const hidden = first.querySelectorAll(".tr-visual [class]").length;
    srOut.textContent = `Announced once: "${text}"  (${hidden} split pieces are aria-hidden)`;
  }, 400);
}

document.querySelectorAll('input[name="split"]').forEach((r) =>
  r.addEventListener("change", () => {
    split = r.value;
    mount();
  }),
);
document.getElementById("replay").addEventListener("click", () => instances.forEach((i) => i.replay()));

// Line splitting demo: change the width and watch the lines re-measure.
const paraText = para.textContent.trim();
let paraInst = textReveal(para, { split: "line", effect: "mask", trigger: "load" });
const countLines = () => para.querySelectorAll(".tr-visual > .tr-unit").length;
const updateInfo = () => (info.textContent = `${range.value}px wide → ${countLines()} lines`);
range.addEventListener("input", () => {
  wrap.style.width = `${range.value}px`;
  setTimeout(updateInfo, 250);
});
document.getElementById("para-replay").addEventListener("click", () => paraInst.replay());
paraInst.finished.then(updateInfo);
setTimeout(updateInfo, 1500);

mount();
