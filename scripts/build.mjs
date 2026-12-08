// Builds the gallery site into ./dist
//  - bundles each recipe's demo/main.(js|ts) with esbuild (GSAP included, so demos work offline)
//  - copies demo.html, README and prompt, and writes dist/recipes.json for the gallery
import { build } from "esbuild";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const recipesDir = path.join(root, "recipes");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(root, "site"), dist, { recursive: true });
await cp(path.join(root, "tokens"), path.join(dist, "tokens"), { recursive: true });

const index = [];
for (const slug of (await readdir(recipesDir)).sort()) {
  const dir = path.join(recipesDir, slug);
  const metaPath = path.join(dir, "recipe.json");
  if (!existsSync(metaPath)) continue;
  const meta = JSON.parse(await readFile(metaPath, "utf8"));
  const out = path.join(dist, "recipes", slug);
  await mkdir(out, { recursive: true });

  const entry = ["main.ts", "main.js"].map((f) => path.join(dir, "demo", f)).find(existsSync);
  if (entry) {
    await build({
      entryPoints: [entry],
      bundle: true,
      minify: true,
      format: "iife",
      target: "es2020",
      outfile: path.join(out, "bundle.js"),
      loader: { ".css": "css" },
      logLevel: "warning",
    });
    const css = path.join(out, "bundle.css");
    if (existsSync(css)) meta.hasBundleCss = true;
  }
  await cp(path.join(dir, "demo"), out, { recursive: true, filter: (src) => !/[\\/]main\.(js|ts)$/.test(src) });

  const prompt = await readFile(path.join(dir, "prompt.md"), "utf8");
  const readme = await readFile(path.join(dir, "README.md"), "utf8");
  await writeFile(path.join(out, "prompt.md"), prompt);
  index.push({ slug, ...meta, prompt, readme });
}

const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
// Repo URL: package.json "repository" if set, otherwise the CI environment (GitHub Actions sets GITHUB_REPOSITORY).
const fromPkg = (typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url ?? "").replace(/^git\+/, "").replace(/\.git$/, "");
const repo = fromPkg || (process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}` : "");
await writeFile(path.join(dist, "recipes.json"), JSON.stringify({ generated: new Date().toISOString(), repo, recipes: index }, null, 2));
console.log(`Built ${index.length} recipes -> dist/`);
