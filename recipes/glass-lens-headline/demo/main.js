import "../src/glass-lens.css";
import { glassLens } from "../src/glass-lens.js";

document.querySelectorAll("[data-glass]").forEach((line, i) => {
  glassLens(line, { from: i % 2 ? "right" : "left", duration: 6 + i });
});
