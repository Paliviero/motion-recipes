import "../src/stats-reveal.css";
import { initStatsReveal } from "../src/stats-reveal-core";

const root = document.querySelector<HTMLElement>(".sr-root");
if (root) initStatsReveal(root, { scrollLength: 2.4, statsAt: 0.4 });
