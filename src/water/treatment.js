// WATER TREATMENT PLANT: turning muddy river water into safe drinking water, in five steps laid out
// in a row. Units are metres x 0.1 (a model of a small town's plant); water flows along +x.
// How It Works (12 s): river water (brown) is screened and pumped in; a chemical makes the dirt clump
// together while paddles stir (flocculation); in the long settling tank the clumps sink; the sand
// filter catches what's left; chlorine kills germs; clean water (blue) goes to the tank and the town.
import { arrowStream, box, cyl, node, pipe, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const paddles = turns(6);

function buildTreatment() {
  const { scene, root, life, tracks } = start("treatment");
  const M = mats({
    concrete: ["#a49c8c", { noise: 6 }], dark: "#2b2b35", steel: "#9aa3a8", blue: "#3a60c0", muddy: ["#8a6a42", { noise: 6 }],
    cloudy: ["#7a8a7a", { noise: 5 }], clear: ["#3a80b0", { noise: 3 }], sand: ["#c8b080", { noise: 8 }], gravel: ["#77736c", { noise: 9 }],
    yellow: "#e0b040", green: "#2f8a72", sludge: "#5a4632", white: "#E6E0D2",
  });
  const dirty = glowMat("#a8865a");
  const clean = glowMat("#4ab0ff");
  const tank = (parent, x, w, d, h, water) => {
    box(parent, w, 0.05, d, M.concrete, x, 0.025, 0);
    for (const s of [-1, 1]) box(parent, 0.05, h, d, M.concrete, x + (s * w) / 2, h / 2, 0);
    box(parent, w, h, 0.05, M.concrete, x, h / 2, -d / 2);
    box(parent, w - 0.05, h * 0.8, d - 0.05, water, x, h * 0.42, 0.01);
  };

  // 1. INTAKE: a screen keeps out sticks and fish, and a pump lifts the river water in.
  const ik = node("intake", root);
  box(ik, 0.6, 0.04, 1.2, M.muddy, -2.6, 0.02, 0);
  for (let k = 0; k < 8; k++) box(ik, 0.02, 0.5, 0.02, M.steel, -2.4, 0.25, -0.35 + k * 0.1);
  cyl(ik, 0.14, 0.25, M.blue, -2.15, 0.14, 0.3, "y", 10);
  pipe(ik, [[-2.15, 0.3, 0.3], [-2.15, 0.7, 0.3], [-1.7, 0.7, 0.3]], 0.04, M.steel);
  // 2. MIXING AND FLOCCULATION: a chemical is added that makes tiny bits of dirt stick into clumps; slow paddles help.
  const fl = node("flocculation", root);
  tank(fl, -1.3, 0.8, 0.9, 0.6, M.muddy);
  const pd = node("paddles", fl, -1.3, 0.35, 0);
  for (let k = 0; k < 4; k++) box(pd, 0.04, 0.4, 0.6, M.steel, 0, 0, 0, (k / 4) * Math.PI, 0, 0).rotation.set((k / 4) * Math.PI, 0, 0);
  cyl(fl, 0.02, 0.9, M.steel, -1.3, 0.35, 0, "z", 6);
  cyl(fl, 0.1, 0.3, M.yellow, -1.3, 0.85, -0.3, "y", 10); // chemical tank
  pipe(fl, [[-1.3, 0.7, -0.3], [-1.3, 0.62, -0.1]], 0.015, M.yellow);
  // 3. SETTLING TANK: the water moves very slowly, so the heavy clumps sink to the bottom as sludge.
  const st = node("settling", root);
  tank(st, -0.1, 1.4, 0.9, 0.6, M.cloudy);
  const sl = node("sludge", st, -0.1, 0.06, 0);
  box(sl, 1.3, 0.06, 0.8, M.sludge, 0, 0.03, 0);
  for (let k = 0; k < 10; k++) { const c = node(`clump_${k}`, st, -0.7 + k * 0.13, 0.5, -0.3 + (k % 3) * 0.3); box(c, 0.04, 0.04, 0.04, M.sludge, 0, 0, 0); }
  // 4. SAND FILTER: layers of sand and gravel the water trickles down through, trapping the smallest bits.
  const sf = node("filter", root);
  box(sf, 0.7, 0.05, 0.9, M.concrete, 1.05, 0.025, 0);
  for (const s of [-1, 1]) box(sf, 0.05, 0.7, 0.9, M.concrete, 1.05 + s * 0.35, 0.35, 0);
  box(sf, 0.7, 0.7, 0.05, M.concrete, 1.05, 0.35, -0.45);
  box(sf, 0.65, 0.15, 0.85, M.gravel, 1.05, 0.12, 0);
  box(sf, 0.65, 0.25, 0.85, M.sand, 1.05, 0.32, 0);
  box(sf, 0.65, 0.12, 0.85, M.cloudy, 1.05, 0.5, 0);
  // 5. CHLORINE: a tiny dose of chlorine kills the germs, and keeps the water safe in the pipes.
  const ch = node("chlorine", root);
  cyl(ch, 0.12, 0.45, M.green, 1.65, 0.23, -0.3, "y", 10);
  pipe(ch, [[1.65, 0.45, -0.3], [1.65, 0.55, -0.1], [1.55, 0.3, 0.1]], 0.015, M.green);
  // 6. CLEAN WATER TANK AND PUMP: stores the clean water and pumps it up to the town's water tower.
  const cw = node("clean_tank", root);
  cyl(cw, 0.4, 0.9, M.white, 2.3, 0.45, 0, "y", 16);
  cyl(cw, 0.38, 0.6, M.clear, 2.3, 0.33, 0.01, "y", 16);
  pipe(cw, [[1.4, 0.15, 0.2], [1.9, 0.15, 0.2]], 0.04, M.steel);
  cyl(cw, 0.1, 0.2, M.blue, 2.8, 0.1, 0.3, "y", 10);
  pipe(cw, [[2.7, 0.15, 0.2], [2.9, 0.15, 0.3], [3.1, 0.15, 0.3], [3.1, 0.9, 0.3]], 0.04, M.blue);
  // 7. CONTROL ROOM: a lab where samples are tested every hour.
  const cr = node("lab", root);
  box(cr, 0.7, 0.55, 0.5, M.white, 0.2, 0.28, -0.9);
  box(cr, 0.3, 0.2, 0.02, glowMat("#9ad8ff", 0.6), 0.2, 0.35, -0.64);
  box(cr, 0.72, 0.05, 0.52, M.blue, 0.2, 0.58, -0.9);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("paddles", "rotation", DUR, (t) => [paddles(t), 0, 0], 30));
  for (let k = 0; k < 10; k++) tracks.push(track(`clump_${k}`, "position", DUR, (t) => [-0.7 + k * 0.13 + ((t * 0.04) % 0.13), 0.5 - 0.42 * (((t / 6 + k / 10) % 1)), -0.3 + (k % 3) * 0.3], 30));
  const fw = node("flow", life);
  tracks.push(...arrowStream("raw", fw, [[-2.9, 0.08, 0], [-2.15, 0.35, 0.3], [-2.15, 0.75, 0.3], [-1.7, 0.75, 0.3], [-0.9, 0.55, 0.3], [0.5, 0.55, 0.3]], 6, 3, DUR, dirty, 0.06));
  tracks.push(...arrowStream("down", fw, [[0.75, 0.62, 0.1], [1.05, 0.6, 0.1], [1.05, 0.1, 0.1], [1.4, 0.12, 0.2], [1.9, 0.18, 0.2]], 4, 2, DUR, clean, 0.05));
  tracks.push(...arrowStream("town", fw, [[2.7, 0.2, 0.25], [3.1, 0.2, 0.32], [3.1, 1.0, 0.32]], 3, 1.5, DUR, clean, 0.06));
  tracks.push(track("flow", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  void TAU;
  return finish(scene, tracks);
}

export const TREATMENT = def("treatment", "water", buildTreatment, ["intake", "flocculation", "settling", "filter", "chlorine", "clean_tank", "lab"], { display: 4.6 });
