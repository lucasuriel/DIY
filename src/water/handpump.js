// HAND PUMP: a village hand pump on its borehole, with the ground cut away down to the water. Units
// are metres; the ground's surface is at y = G. How It Works (12 s): push the handle down and it lifts
// the pump rod; deep below, the plunger rises inside the cylinder and lifts the water above it, while
// the foot valve opens and lets more water in underneath; lift the handle and the plunger's own valve
// opens so it slides down through the water. Each stroke pushes a gush out of the spout (blue).
import { arrowStream, box, cyl, node, person, track } from "../structures/sk.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";

const G = 1.6; // ground surface
const CYL = 0.35; // pump cylinder height (deep in the water)
const PER = 1.5; // seconds per stroke
const stroke = (t) => (t < 1 || t > 10.75 ? 0 : 0.5 - 0.5 * Math.cos(((t - 1) / PER) * Math.PI * 2)); // 0 handle up, 1 handle down
const gush = (t) => t > 1 && t < 10.75 && ((t - 1) % PER) / PER < 0.5;

function buildHandpump() {
  const { scene, root, life, tracks } = start("handpump");
  const M = mats({
    soil: ["#7a5a3a", { noise: 8, line: "#6a4a2e", every: 5 }], rock: ["#6a6a66", { noise: 9 }], sand: ["#a8895a", { noise: 8 }],
    water: ["#3a80b0", { noise: 4 }], concrete: ["#a49c8c", { noise: 6 }], pump: "#3a60c0", steel: "#9aa3a8", rod: "#d0a040",
    rubber: "#2b2b35", bucket: "#c8402e", grass: "#4f8a3a",
  });
  const flow = glowMat("#7ac0e8");

  // 1. GROUND: a cut through the earth: soil, sand, rock, and the water-filled layer at the bottom, the aquifer.
  const gr = node("ground", root);
  box(gr, 2.4, 0.5, 1.2, M.water, 0, 0.25, -0.2);
  box(gr, 2.4, 0.45, 1.2, M.sand, 0, 0.72, -0.2);
  box(gr, 2.4, 0.2, 1.2, M.rock, 0, 1.05, -0.2);
  box(gr, 2.4, 0.45, 1.2, M.soil, 0, 1.37, -0.2);
  box(gr, 2.4, 0.04, 1.2, M.grass, 0, G - 0.02, -0.2);
  // 2. BOREHOLE: a narrow hole drilled down into the aquifer, lined with a pipe called the casing.
  const bh = node("borehole", root);
  cyl(bh, 0.09, G - 0.05, M.steel, 0, (G - 0.05) / 2 + 0.05, 0, "y", 12);
  // 3. RISING MAIN: the pipe the water is lifted up through, inside the casing.
  const rm = node("rising_main", root);
  cyl(rm, 0.035, G + 0.5, M.steel, 0, 0.3 + (G + 0.5) / 2, 0.02, "y", 8);
  // 4. CYLINDER AND VALVES: at the bottom, a brass cylinder with a plunger, and a one-way foot valve below it.
  const cy = node("cylinder", root);
  cyl(cy, 0.05, CYL, M.rod, 0, 0.12 + CYL / 2, 0.02, "y", 10);
  const fv = node("foot_valve", cy, 0, 0.12, 0.02);
  box(fv, 0.08, 0.01, 0.08, M.rubber, 0, 0, 0);
  const pl = node("plunger", cy, 0, 0.2, 0.02);
  cyl(pl, 0.045, 0.06, M.rubber, 0, 0, 0, "y", 10);
  // 5. PUMP ROD: a long steel rod from the handle down to the plunger.
  const pr = node("pump_rod", root);
  const rod = node("rod_move", pr, 0, 0, 0.02);
  cyl(rod, 0.01, G + 0.75 - 0.2, M.steel, 0, 0.2 + (G + 0.75 - 0.2) / 2, 0, "y", 6);
  // 6. PLATFORM: a concrete apron with a drain, so spilled water can't seep back and dirty the well.
  const pf = node("platform", root);
  cyl(pf, 0.75, 0.12, M.concrete, 0, G + 0.06, 0, "y", 16);
  box(pf, 0.2, 0.06, 0.9, M.concrete, 0, G + 0.03, 0.95);
  // 7. PUMP HEAD AND HANDLE: the iron head with the spout, and the long lever that gives you a big push.
  const ph = node("pump_head", root);
  cyl(ph, 0.1, 0.75, M.pump, 0, G + 0.12 + 0.375, 0, "y", 12);
  box(ph, 0.22, 0.2, 0.24, M.pump, 0, G + 0.95, 0);
  cyl(ph, 0.03, 0.3, M.pump, 0, G + 0.55, 0.22, "z", 8); // spout
  const hd = node("handle", ph, -0.12, G + 0.98, 0);
  box(hd, 1.0, 0.05, 0.05, M.pump, -0.5, 0, 0);
  box(hd, 0.18, 0.06, 0.06, M.rubber, -0.95, 0, 0);
  // 8. BUCKET AND PUMPER: someone working the handle, a bucket under the spout.
  const bk = node("bucket", root);
  cyl(bk, 0.13, 0.25, M.bucket, 0, G + 0.24, 0.36, "y", 10, 0.15);
  const pp = person("pumper", bk, { shirt: "#e0b040", h: 1.55 });
  pp.position.set(-1.25, G + 0.12, 0.25);
  pp.rotation.y = Math.PI / 2;

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("handle", "rotation", DUR, (t) => [0, 0, 0.35 - 0.55 * stroke(t)], 30));
  tracks.push(track("rod_move", "position", DUR, (t) => [0, 0.12 * stroke(t), 0.02], 30));
  tracks.push(track("plunger", "position", DUR, (t) => [0, 0.2 + 0.12 * stroke(t), 0.02], 30));
  tracks.push(track("foot_valve", "rotation", DUR, (t) => [gush(t) ? 0.6 : 0, 0, 0], 30));
  const up = node("lift", life);
  tracks.push(...arrowStream("rise", up, [[0.06, 0.15, 0.05], [0.06, G + 0.55, 0.05], [0, G + 0.55, 0.37], [0, G + 0.3, 0.37]], 5, 1, DUR, flow, 0.06));
  tracks.push(track("lift", "scale", DUR, (t) => (gush(t) ? 1 : 0), 30));
  const aq = node("aquifer", life);
  for (const x of [-0.8, 0.8]) tracks.push(...arrowStream(`seep${x}`, aq, [[x, 0.25, 0.4], [0.1 * Math.sign(-x), 0.15, 0.1]], 2, 2, DUR, flow, 0.05));
  return finish(scene, tracks);
}

export const HANDPUMP = def("handpump", "water", buildHandpump, ["ground", "borehole", "rising_main", "cylinder", "pump_rod", "platform", "pump_head", "bucket"], { display: 3.8, xray: ["ground", "borehole"] });
