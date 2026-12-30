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
const SITE = "https://diysandbox.vercel.app";
// Each page says what it is to search engines and link previews: a description, its address,
// a share card, and (lessons) a LearningResource record.
const page = (title, body, { desc = "", path = "", ld = null } = {}) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>` +
  (desc ? `<meta name="description" content="${esc(desc)}"><meta property="og:description" content="${esc(desc)}">` : "") +
  `<link rel="canonical" href="${SITE}/${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}/${path}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">` +
  (ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : "") +
  `<style>${CSS}</style><body>${body}</body></html>`;
const short = (s, n = 155) => (s.length > n ? s.slice(0, s.lastIndexOf(" ", n - 1)) + "..." : s);
const list = (tag, items) => `<${tag}>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</${tag}>`;
const cap = (s) => s[0] + s.slice(1).toLowerCase();
for (const id of ids) {
  const parts = Object.keys(T).map((k) => k.match(new RegExp(`^game\\.${id}\\.info\\.(\\w+)$`))?.[1]).filter((p) => p && g(`${id}.part.${p}`));
  const steps = many(`${id}.step`);
  const name = cap(g(`${id}.name`));
  let b = `<p><a href="index.html">All machines</a> | <a href="../?m=${id}">Open it in 3D</a></p><main><h1>${esc(name)}</h1>`;
  b += `<h2>How it works</h2><p>${esc(g(`${id}.ziji.how`))}</p>`;
  if (g(`${id}.ziji.slow`)) b += `<p>${esc(g(`${id}.ziji.slow`).replace(/^Slow motion!\s*/, ""))}</p>`;
  b += `<h2>Parts and what they do</h2><dl>${parts.map((p) => `<dt>${esc(g(`${id}.part.${p}`))}</dt><dd>${esc(g(`${id}.info.${p}`))}</dd>`).join("")}</dl>`;
  if (steps.length) b += `<h2>How industry puts it together</h2>${list("ol", steps)}`;
  b += `<h2>Check yourself</h2><p>Say what each part does, then open it to check.</p>${parts.slice(0, 5).map((p) => `<details><summary>${esc(g(`${id}.part.${p}`))}</summary><p>${esc(g(`${id}.info.${p}`))}</p></details>`).join("")}`;
  if (g(`${id}.tut.title`)) {
    b += `<h2>${esc(g(`${id}.tut.title`))}</h2><p>${esc(g(`${id}.tut.intro`) ?? "")}</p>`;
    if (g(`${id}.tut.safety`)) b += `<p class="care"><strong>Careful:</strong> ${esc(g(`${id}.tut.safety`))}</p>`;
    b += `<h3>What you need</h3>${list("ul", many(`${id}.tut.part`))}<h3>Tools</h3>${list("ul", many(`${id}.tut.tool`))}<h3>Steps</h3>${list("ol", many(`${id}.tut.step`))}`;
  }
  b += `<p><a href="../?m=${id}&amp;mode=how">Watch it work in 3D</a> | <a href="../?m=${id}&amp;mode=build">Build it yourself in 3D</a></p>`;
  const partNames = parts.map((p) => g(`${id}.part.${p}`).toLowerCase());
  const desc = short(`${name}: take it apart in 3D and see what every part does: ${partNames.slice(0, 6).join(", ")}. A free lesson with a quiz and a build-it-yourself activity.`);
  const ld = { "@context": "https://schema.org", "@type": "LearningResource", name: `${name}: how it works`, description: desc,
    url: `${SITE}/lite/${id}.html`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: ["Lesson", "Interactive resource"],
    educationalLevel: "Ages 12-16", teaches: parts.map((p) => g(`${id}.part.${p}`)), provider: { "@type": "Organization", name: "DIY", url: SITE } };
  fs.writeFileSync(new URL(`${id}.html`, out), page(`${name}: how it works, part by part - DIY`, b + "</main>", { desc, path: `lite/${id}.html`, ld }));
}
fs.writeFileSync(new URL("index.html", out), page("How machines work: free lessons - DIY", `<main><h1>DIY: low-data lessons</h1><p>Every machine as one small page of text. No 3D, no scripts. You can print any page or save it to read offline.</p>${`<ul>${ids.map((id) => `<li><a href="${id}.html">${esc(cap(g(`${id}.name`)))}</a></li>`).join("")}</ul>`}<p><a href="../index.html">Open the 3D version</a> | <a href="teachers.html">For teachers</a></p></main>`, { desc: `Free, printable lessons on how ${ids.length} machines work, from robots and rockets to dialysis machines and dams. Each has a 3D version you can take apart.`, path: "lite/index.html" }));
// A page for teachers: what DIY is, how to use it in a lesson, and a link per machine they can send.
const tRows = ids.map((id) => { const n = cap(g(`${id}.name`)); return `<tr><td>${esc(n)}</td><td><a href="../?m=${id}">3D</a></td><td><a href="../?m=${id}&amp;mode=how">How it works</a></td><td><a href="${id}.html">Printable lesson</a></td></tr>`; }).join("");
fs.writeFileSync(new URL("teachers.html", out), page("DIY for teachers: free 3D lessons on how machines work", `<main><h1>DIY for teachers</h1>
<p>DIY is a free browser game where students take real machines apart in 3D: ${ids.length} machines, from a car and a Mars rover to a ventilator and a water treatment plant. Ziji, a friendly robot, explains every part. No sign-up, no ads, nothing to install, and it runs on school Chromebooks and phones.</p>
<h2>How to use it in a lesson (about 20 minutes)</h2><ol><li>Send the class the link to one machine from the table (it opens straight on that machine).</li><li><strong>Explore</strong>: students spin it and click each part to hear what it does.</li><li><strong>How it works</strong>: they watch it run, in slow motion and with see-through covers.</li><li><strong>Build</strong>: they put it together in the order industry does.</li><li><strong>Test me</strong>: a short quiz built from the same words.</li><li>Homework: the printable lesson has a safe make-it-yourself activity with a parts list, tools and steps.</li></ol>
<p>For slow connections or no screens, every lesson is also a small printable page with no 3D (links below). The game has text size, high contrast, captions and full keyboard controls.</p>
<h2>Every machine</h2><table><tr><th>Machine</th><th>Open</th><th>Watch</th><th>Print</th></tr>${tRows}</table></main>`, { desc: `Free 3D lessons on how ${ids.length} real machines work, for ages 12-16. Send one link, students explore, watch, build and quiz. No sign-up, works on Chromebooks.`, path: "lite/teachers.html" }));
// sitemap.xml and robots.txt so search engines find every lesson.
const urls = ["", "lite/index.html", "lite/teachers.html", ...ids.map((id) => `lite/${id}.html`)];
fs.writeFileSync(new URL("../sitemap.xml", out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(new URL("../robots.txt", out), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
const sizes = fs.readdirSync(out).map((f) => fs.statSync(new URL(f, out)).size);
console.log(`lite: ${ids.length} machines, largest page ${Math.ceil(Math.max(...sizes) / 1024)} KB`);
