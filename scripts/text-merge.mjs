// Writes the newer machines' words into text/en.json from one small file each (text/machines/*.json):
// { name, how, slow, parts: { id: [name, what it does] }, steps: [[step, hint]], tut: {...}, worlds }
// Run: node scripts/text-merge.mjs   (keys it writes are replaced, everything else is kept)
import fs from "node:fs";
const file = new URL("../text/en.json", import.meta.url);
const T = JSON.parse(fs.readFileSync(file));
const dir = new URL("../text/machines/", import.meta.url);
let n = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const d = JSON.parse(fs.readFileSync(new URL(f, dir)));
  const put = (k, v) => { T[k] = v; n++; };
  if (d.worlds) {
    for (const [id, w] of Object.entries(d.worlds)) { put(`game.world.${id}`, w.name); put(`game.ziji.world.${id}`, w.first); put(`game.ziji.home_${id}`, w.back); }
    continue;
  }
  const id = f.replace(/\.json$/, "");
  const g = (k, v) => put(`game.${id}.${k}`, v);
  g("name", d.name);
  g("ziji.how", d.how);
  g("ziji.slow", d.slow);
  for (const [p, [name, info]] of Object.entries(d.parts)) { g(`part.${p}`, name); g(`info.${p}`, info); }
  d.steps.forEach(([s, h], i) => { g(`step.${i + 1}`, s); g(`hint.${i + 1}`, h); });
  const t = d.tut;
  g("tut.title", t.title); g("tut.intro", t.intro); g("tut.safety", t.safety);
  t.parts.forEach((x, i) => g(`tut.part.${i + 1}`, x));
  t.tools.forEach((x, i) => g(`tut.tool.${i + 1}`, x));
  t.steps.forEach((x, i) => g(`tut.step.${i + 1}`, x));
}
fs.writeFileSync(file, JSON.stringify(T, null, 2) + "\n");
console.log(`text: ${n} keys written`);
