// Writes the low-data pages into public/lite before each build: every machine's lesson as one small
// plain HTML page, from the same words as the game (text/en.json). They need no JavaScript, no 3D
// and no web fonts, work in old browsers and with screen readers, and print cleanly.
import fs from "node:fs";
const T = JSON.parse(fs.readFileSync(new URL("../text/en.json", import.meta.url)));
const out = new URL("../public/lite/", import.meta.url);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const g = (k) => T[`game.${k}`];
const many = (k) => { const l = []; for (let i = 1; g(`${k}.${i}`); i++) l.push(g(`${k}.${i}`)); return l; };
const ids = Object.keys(T).map((k) => k.match(/^game\.(\w+)\.ziji\.how$/)?.[1]).filter((id) => id && g(`${id}.name`));
const CSS = "body{font:18px/1.55 Verdana,sans-serif;max-width:44em;margin:auto;padding:1em;color:#111;background:#fff}h1,h2{line-height:1.25}h2{border-top:3px solid #1a7a0a;padding-top:.6em}a{color:#0a5a00}dt{font-weight:bold;margin-top:.7em}dd{margin:0}li{margin:.35em 0}.care{border:3px solid #a04800;padding:.6em}details{border:2px solid #777;padding:.6em;margin:.6em 0}@media print{a{display:none}}";
const page = (title, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style><body>${body}</body></html>`;
const list = (tag, items) => `<${tag}>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</${tag}>`;
const cap = (s) => s[0] + s.slice(1).toLowerCase();
for (const id of ids) {
  const parts = Object.keys(T).map((k) => k.match(new RegExp(`^game\\.${id}\\.info\\.(\\w+)$`))?.[1]).filter((p) => p && g(`${id}.part.${p}`));
  const steps = many(`${id}.step`);
  const name = cap(g(`${id}.name`));
  let b = `<p><a href="index.html">All machines</a> | <a href="../index.html">3D version</a></p><main><h1>${esc(name)}</h1>`;
  b += `<h2>How it works</h2><p>${esc(g(`${id}.ziji.how`))}</p>`;
  if (g(`${id}.ziji.slow`)) b += `<p>${esc(g(`${id}.ziji.slow`).replace(/^Slow motion!\s*/, ""))}</p>`;
  b += `<h2>Parts and what they do</h2><dl>${parts.map((p) => `<dt>${esc(g(`${id}.part.${p}`))}</dt><dd>${esc(g(`${id}.info.${p}`))}</dd>`).join("")}</dl>`;
  if (steps.length) b += `<h2>How industry puts it together</h2>${list("ol", steps)}`;
  b += `<h2>Check yourself</h2><p>Say what each part does, then open it to check.</p>${parts.slice(0, 5).map((p) => `<details><summary>${esc(g(`${id}.part.${p}`))}</summary><p>${esc(g(`${id}.info.${p}`))}</p></details>`).join("")}`;
  if (g(`${id}.try.title`)) b += `<h2>Try it: ${esc(cap(g(`${id}.try.title`).replace(/^CHALLENGE:\s*/, "")))}</h2><p>${esc(g(`${id}.try.goal`))}</p><ul><li>${esc(g(`${id}.ziji.try_slow_volts`))}</li><li>${esc(g(`${id}.ziji.try_slow_push`))}</li><li>${esc(g(`${id}.ziji.try_hot`))}</li></ul>`;
  if (g(`${id}.tut.title`)) {
    b += `<h2>${esc(g(`${id}.tut.title`))}</h2><p>${esc(g(`${id}.tut.intro`) ?? "")}</p>`;
    if (g(`${id}.tut.safety`)) b += `<p class="care"><strong>Careful:</strong> ${esc(g(`${id}.tut.safety`))}</p>`;
    b += `<h3>What you need</h3>${list("ul", many(`${id}.tut.part`))}<h3>Tools</h3>${list("ul", many(`${id}.tut.tool`))}<h3>Steps</h3>${list("ol", many(`${id}.tut.step`))}`;
  }
  fs.writeFileSync(new URL(`${id}.html`, out), page(`${name} - DIY low-data`, b + "</main>"));
}
fs.writeFileSync(new URL("index.html", out), page("DIY low-data lessons", `<main><h1>DIY: low-data lessons</h1><p>Every machine as one small page of text. No 3D, no scripts. You can print any page or save it to read offline.</p>${`<ul>${ids.map((id) => `<li><a href="${id}.html">${esc(cap(g(`${id}.name`)))}</a></li>`).join("")}</ul>`}<p><a href="../index.html">Open the 3D version</a></p></main>`));
const sizes = fs.readdirSync(out).map((f) => fs.statSync(new URL(f, out)).size);
console.log(`lite: ${ids.length} machines, largest page ${Math.ceil(Math.max(...sizes) / 1024)} KB`);
