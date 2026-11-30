/**
 * Builds DIY as one self-contained HTML page (out/web/index.html) plus its models,
 * for hosting where only static files are served: a claude.ai artifact, a CDN,
 * a USB stick. The Next.js app is untouched; this reads the same source.
 *
 *   npm i -D esbuild@0.24.0
 *   node web/build.mjs
 *
 * What it does:
 *   1. converts every model in data/machines.json from .glb to glTF JSON + JPEG,
 *      because some hosts (artifacts among them) refuse to serve .glb
 *   2. runs Tailwind, then joins the four stylesheets in the order layout.tsx loads them
 *   3. bundles React, three.js and the app into one script with esbuild
 *   4. inlines the CSS and script into index.html; "/" and "/board" become the
 *      page itself and "#board"
 * Geist and Newsreader come from Google Fonts, the only font host artifacts allow.
 */
import * as esbuild from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "out/web");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "models"), { recursive: true });

// 1. models, with paths rewritten to be relative to the page
const machines = JSON.parse(fs.readFileSync(path.join(root, "data/machines.json"), "utf8"));
const seen = new Set();
for (const entry of Object.values(machines)) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
  for (const key of ["parts", "complete"]) {
    const src = entry[key];
    if (!src || !src.endsWith(".glb")) continue;
    const stem = path.basename(src, ".glb");
    if (!seen.has(stem)) {
      execFileSync("python3", ["-I", "scripts/toweb.py", path.join(root, "public", src), path.join(out, "models"), stem, "1024"], { cwd: root, stdio: "inherit" });
      seen.add(stem);
    }
    entry[key] = `models/${stem}.json`;
  }
}
const webMachines = path.join(out, "machines.web.json");
fs.writeFileSync(webMachines, JSON.stringify(machines));

// 2. styles
const tw = path.join(out, "tw.css");
execFileSync("npx", ["tailwindcss", "-c", "tailwind.config.ts", "-i", "app/globals.css", "-o", tw, "--minify"], { cwd: root, stdio: "inherit" });
const css = [tw, "app/ui.css", "app/landing.css", "app/studio.css"].map((f) => fs.readFileSync(path.resolve(root, f), "utf8")).join("\n");
fs.rmSync(tw);

// 3. script
const built = await esbuild.build({
  entryPoints: [path.join(root, "web/entry.tsx")],
  bundle: true, minify: true, format: "iife", target: "es2020", write: false, jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "web-machines", setup(b) { b.onResolve({ filter: /data\/machines\.json$/ }, () => ({ path: webMachines })); } }],
});
fs.rmSync(webMachines);

// 4. one page. An inline script ends at the first "</script" it contains, so escape any.
const js = built.outputFiles[0].text.replace(/<\/script/g, "<\\/script").replace(/<!--/g, "<\\!--");
const html = `<title>DIY Sandbox</title>
<meta name="description" content="See how industry builds it, then build it yourself from what you have.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Newsreader:ital,wght@1,400&display=swap">
<style>
:root { --font-geist-sans: "Geist"; --font-geist-mono: "Geist Mono"; }
${css.replace(/<\/style/g, "<\\/style")}
</style>
<div id="root"></div>
<script>
${js}
</script>
`;
fs.writeFileSync(path.join(out, "index.html"), html);
console.log(`out/web/index.html ${(html.length / 1e6).toFixed(2)} MB, ${seen.size} models`);
