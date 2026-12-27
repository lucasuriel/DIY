// VACUUM CLEANER: a cordless stick vacuum. Units are metres; the wand leans back from the floor
// head at the front (+x). How It Works (12 s): the motor spins a fan very fast, which throws air out
// of the back and leaves low pressure behind it; the room's air pushes in through the floor head,
// carrying the dust (lime) up the wand; in the cyclone the air spins so fast the dust is flung out
// and falls into the bin; the filter catches what's left and clean air leaves (pale).
import { arrowStream, beam, box, cyl, node, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const fan = turns(120);
const brush = turns(40);
const swirl = turns(30);
const HEAD = [0.55, 0.05];
const BODY = [-0.2, 0.95];

function buildVacuum() {
  const { scene, root, life, tracks } = start("vacuum");
  const M = mats({
    body: "#7a4aa8", dark: "#2b2b35", clear: ["#c8d8e0", { plain: true, glass: 0.35 }], steel: "#b3b8bd", brush: "#e0b040",
    bristle: "#c8402e", cell: "#3d8a4a", filter: "#E6E0D2", copper: "#c27a3a", dust: "#8a7a6a",
  });
  const dirty = glowMat("#39FF14");
  const cleanAir = glowMat("#E6E0D2", 0.7);
  const swirlM = glowMat("#9ad8ff", 0.8);

  // 1. FLOOR HEAD: the wide nozzle that sits on the floor.
  const fh = node("floor_head", root);
  box(fh, 0.14, 0.06, 0.28, M.dark, HEAD[0], HEAD[1], 0);
  box(fh, 0.04, 0.03, 0.29, M.body, HEAD[0] + 0.06, HEAD[1] + 0.03, 0);
  for (const z of [-0.12, 0.12]) cyl(fh, 0.02, 0.02, M.dark, HEAD[0] - 0.06, 0.02, z, "z", 8);
  // 2. BRUSH ROLL: a spinning roller of bristles inside the head that lifts dust out of carpet.
  const br = node("brush_roll", root);
  const bs = node("brush_spin", br, HEAD[0] + 0.02, 0.035, 0);
  cyl(bs, 0.02, 0.25, M.brush, 0, 0, 0, "z", 8);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; box(bs, 0.006, 0.03, 0.02, M.bristle, Math.cos(a) * 0.02, Math.sin(a) * 0.02, -0.11 + (k * 0.02), 0, 0, a); }
  // 3. WAND: the long tube the dusty air travels up.
  const wd = node("wand", root);
  beam(wd, [HEAD[0] - 0.02, HEAD[1] + 0.03, 0], [BODY[0] + 0.12, BODY[1] - 0.12, 0], 0.035, M.steel);
  // 4. CYCLONE AND BIN: a clear cup where the air spins round so fast the dust is flung out and falls.
  const cy = node("cyclone", root);
  cyl(cy, 0.06, 0.2, M.clear, BODY[0] + 0.05, BODY[1] - 0.02, 0, "y", 14);
  const dust = node("dust", cy, BODY[0] + 0.05, BODY[1] - 0.12, 0);
  cyl(dust, 0.055, 0.04, M.dust, 0, 0.02, 0, "y", 12);
  const sw = node("swirl", cy, BODY[0] + 0.05, BODY[1], 0);
  // 5. FILTER: a pleated paper filter that catches the finest dust before the air leaves.
  const fl = node("filter", root);
  for (let k = 0; k < 6; k++) box(fl, 0.008, 0.06, 0.09, M.filter, BODY[0] - 0.08 + k * 0.012, BODY[1] + 0.12, 0, 0, 0, k % 2 ? 0.3 : -0.3);
  // 6. MOTOR AND FAN: a tiny motor spinning a fan over 100,000 times a minute.
  const mo = node("motor", root);
  cyl(mo, 0.045, 0.1, M.body, BODY[0] - 0.05, BODY[1] + 0.2, 0, "x", 12);
  const fs = node("fan_spin", mo, BODY[0] - 0.05, BODY[1] + 0.2, 0);
  for (let k = 0; k < 9; k++) box(fs, 0.012, 0.035, 0.006, M.steel, 0.04, Math.cos((k / 9) * TAU) * 0.025, Math.sin((k / 9) * TAU) * 0.025, (k / 9) * TAU, 0, 0);
  cyl(mo, 0.03, 0.05, M.copper, BODY[0] - 0.12, BODY[1] + 0.2, 0, "x", 10);
  // 7. HANDLE AND BATTERY: the grip with its trigger, and a pack of cells below it.
  const hb = node("handle", root);
  box(hb, 0.04, 0.2, 0.04, M.body, BODY[0] - 0.16, BODY[1] + 0.05, 0);
  box(hb, 0.03, 0.04, 0.02, M.dark, BODY[0] - 0.12, BODY[1] + 0.08, 0);
  box(hb, 0.12, 0.08, 0.07, M.dark, BODY[0] - 0.12, BODY[1] - 0.1, 0);
  for (let k = 0; k < 3; k++) cyl(hb, 0.014, 0.06, M.cell, BODY[0] - 0.16 + k * 0.035, BODY[1] - 0.1, 0, "z", 6);
  box(hb, 0.02, 0.012, 0.005, glowMat("#39FF14"), BODY[0] - 0.07, BODY[1] - 0.06, 0.036);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("brush_spin", "rotation", DUR, (t) => [0, 0, brush(t)], 60));
  tracks.push(track("fan_spin", "rotation", DUR, (t) => [fan(t), 0, 0], 60));
  tracks.push(track("dust", "scale", DUR, (t) => [1, 0.3 + 2.2 * Math.min(1, Math.max(0, (t - 2) / 8)), 1], 30));
  const a = node("airflow", life);
  tracks.push(...arrowStream("dirt", a, [[HEAD[0] + 0.1, 0.02, 0], [HEAD[0] - 0.02, HEAD[1] + 0.05, 0], [BODY[0] + 0.12, BODY[1] - 0.1, 0], [BODY[0] + 0.1, BODY[1], 0.03]], 5, 1.2, DUR, dirty, 0.025));
  for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU; box(sw, 0.02, 0.008, 0.008, swirlM, Math.cos(an) * 0.045, (k % 3) * 0.03 - 0.03, Math.sin(an) * 0.045, 0, -an, 0); }
  tracks.push(track("swirl", "rotation", DUR, (t) => [0, swirl(t), 0], 60));
  tracks.push(...arrowStream("cleanout", a, [[BODY[0] + 0.05, BODY[1] + 0.1, 0], [BODY[0] - 0.05, BODY[1] + 0.2, 0], [BODY[0] - 0.25, BODY[1] + 0.25, 0.05]], 3, 1, DUR, cleanAir, 0.025));
  tracks.push(track("airflow", "scale", DUR, (t) => (go(t) > 0.2 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const VACUUM = def("vacuum", "home", buildVacuum, ["floor_head", "brush_roll", "wand", "cyclone", "filter", "motor", "handle"], {
  display: 3.4,
  xray: ["cyclone"],
});
