// Quality gate for recipes. Run in CI and before opening a PR.
// A recipe is not accepted unless it ships a prompt, a demo, accessibility notes
// and a reduced-motion story.
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const recipesDir = path.join(root, "recipes");
const REQUIRED_FILES = ["README.md", "prompt.md", "recipe.json", "demo/index.html"];
const REQUIRED_META = ["title", "summary", "category", "tags", "tech", "reducedMotion", "license"];
const README_SECTIONS = ["## What it does", "## Use it", "## Accessibility", "## Performance", "## Credits"];

let problems = 0;
const fail = (slug, msg) => {
  problems++;
  console.error(`✗ ${slug}: ${msg}`);
};

for (const slug of (await readdir(recipesDir)).sort()) {
  const dir = path.join(recipesDir, slug);
  for (const f of REQUIRED_FILES) if (!existsSync(path.join(dir, f))) fail(slug, `missing ${f}`);
  if (!existsSync(path.join(dir, "recipe.json"))) continue;

  const meta = JSON.parse(await readFile(path.join(dir, "recipe.json"), "utf8"));
  for (const k of REQUIRED_META) if (meta[k] == null || meta[k] === "") fail(slug, `recipe.json is missing "${k}"`);
  if (meta.reducedMotion && meta.reducedMotion.length < 20) fail(slug, "reducedMotion must describe the behaviour");

  if (existsSync(path.join(dir, "README.md"))) {
    const readme = await readFile(path.join(dir, "README.md"), "utf8");
    for (const s of README_SECTIONS) if (!readme.includes(s)) fail(slug, `README missing section "${s}"`);
  }
  if (existsSync(path.join(dir, "prompt.md"))) {
    const prompt = await readFile(path.join(dir, "prompt.md"), "utf8");
    if (!/reduced[- ]motion/i.test(prompt)) fail(slug, "prompt must ask for reduced-motion handling");
  }
}

if (problems) {
  console.error(`\n${problems} problem(s) found`);
  process.exit(1);
}
console.log("All recipes pass validation.");
