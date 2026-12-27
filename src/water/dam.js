// DAM AND HYDRO POWER: a concrete dam across a valley, cut through the middle so you can follow the
// water. Units are metres x 0.02 (a model); the river flows along +x. How It Works (12 s): water from
// deep in the reservoir rushes down the penstock (blue), spins the turbine, which turns the generator
// above it; electricity (lime) goes to the transformer and out on the power line; the used water
// leaves calmly down the tailrace. When the lake is full, the spillway gates open (8-10 s).
import { arrowStream, box, cyl, node, pipe, prism, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";
import { smooth } from "../power/pk.js";

const turb = turns(24);
const spill = (t) => (t < 8 ? 0 : t < 8.6 ? smooth((t - 8) / 0.6) : t < 9.8 ? 1 : t < 10.4 ? 1 - smooth((t - 9.8) / 0.6) : 0);

function buildDam() {
  const { scene, root, life, tracks } = start("dam");
  const M = mats({
    concrete: ["#a49c8c", { noise: 6, line: "#948c7c", every: 6 }], lake: ["#2f6e9a", { noise: 4 }], river: ["#3a80b0", { noise: 4 }],
    rock: ["#6a6a66", { noise: 9 }], grass: "#4f8a3a", steel: "#9aa3a8", turbine: "#d0a040", gen: "#3a60c0", copper: "#c27a3a",
    dark: "#2b2b35", white: "#E6E0D2", gate: "#c8402e",
  });
  const water = glowMat("#7ac0e8");
  const power = glowMat("#39FF14");

  // 1. VALLEY: the rock and riverbed the dam stands in.
  const va = node("valley", root);
  box(va, 4.6, 0.2, 1.6, M.rock, 0, 0.1, 0);
  for (const z of [-0.85, 0.85]) prism(va, [[-2.3, 0.2], [2.3, 0.2], [2.3, 0.9], [-2.3, 1.7]], 0.2, M.rock, 0, 0, z);
  // 2. RESERVOIR: the lake behind the dam: a huge store of water held up high.
  const rs = node("reservoir", root);
  box(rs, 1.8, 1.25, 1.5, M.lake, -1.3, 0.2 + 0.625, 0);
  // 3. DAM WALL: thick concrete, wide at the bottom where the water pushes hardest.
  const dw = node("dam_wall", root);
  prism(dw, [[-0.4, 0.2], [0.5, 0.2], [0.05, 1.6], [-0.35, 1.6]], 1.5, M.concrete, 0, 0, 0);
  box(dw, 0.5, 0.06, 1.6, M.concrete, -0.15, 1.63, 0); // road on top
  // 4. INTAKE AND PENSTOCK: a gate deep in the lake, and a steep steel pipe down to the turbine.
  const ps = node("penstock", root);
  box(ps, 0.08, 0.3, 0.3, M.gate, -0.45, 0.65, 0);
  pipe(ps, [[-0.4, 0.65, 0], [0.1, 0.45, 0], [0.55, 0.28, 0]], 0.08, M.steel);
  // 5. TURBINE: a wheel of curved blades that the rushing water spins.
  const tb = node("turbine", root);
  cyl(tb, 0.2, 0.12, M.dark, 0.75, 0.28, 0, "y", 16);
  const ts = node("turbine_spin", tb, 0.75, 0.3, 0);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; box(ts, 0.14, 0.08, 0.02, M.turbine, Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, 0, -a + 0.5, 0); }
  cyl(ts, 0.03, 0.6, M.steel, 0, 0.3, 0, "y", 8); // shaft up to the generator
  // 6. GENERATOR AND POWERHOUSE: the turbine's shaft spins magnets inside coils, making electricity.
  const gn = node("generator", root);
  box(gn, 0.7, 0.45, 0.8, M.white, 0.75, 0.78, 0).scale.set(1, 1, 1);
  const gs = node("rotor", gn, 0.75, 0.75, 0);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; box(gs, 0.05, 0.2, 0.05, k % 2 ? glowMat("#c8443a") : M.steel, Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); }
  cyl(gn, 0.22, 0.24, M.copper, 0.75, 0.75, 0, "y", 16).scale.set(1, 1, 1);
  // 7. TRANSFORMER AND POWER LINE: raise the voltage and send the electricity to towns far away.
  const tf = node("power_line", root);
  box(tf, 0.25, 0.25, 0.2, M.gen, 1.35, 0.33, -0.5);
  box(tf, 0.06, 1.3, 0.06, M.steel, 1.9, 0.85, -0.5);
  box(tf, 0.5, 0.04, 0.04, M.steel, 1.9, 1.45, -0.5);
  pipe(tf, [[1.35, 0.5, -0.5], [1.9, 1.42, -0.42], [2.4, 1.3, -0.42]], 0.008, M.dark);
  // 8. SPILLWAY AND TAILRACE: the channel over the dam for floods, and the river below.
  const sp = node("spillway", root);
  box(sp, 1.8, 0.05, 1.3, M.river, 1.3, 0.21, 0.05);
  const gt = node("spill_gate", sp, -0.15, 1.5, 0.55);
  box(gt, 0.06, 0.25, 0.3, M.gate, 0, 0, 0);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("turbine_spin", "rotation", DUR, (t) => [0, turb(t), 0], 60));
  tracks.push(track("rotor", "rotation", DUR, (t) => [0, turb(t), 0], 60));
  tracks.push(track("spill_gate", "position", DUR, (t) => [-0.15, 1.5 + 0.2 * spill(t), 0.55], 30));
  const wt = node("waterflow", life);
  tracks.push(...arrowStream("pen", wt, [[-0.9, 0.7, 0.12], [-0.4, 0.7, 0.12], [0.1, 0.5, 0.12], [0.6, 0.32, 0.12], [1.0, 0.25, 0.3], [2.2, 0.25, 0.3]], 6, 2.5, DUR, water, 0.08));
  tracks.push(track("waterflow", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  const sw = node("spill", life);
  tracks.push(...arrowStream("over", sw, [[-0.4, 1.45, 0.55], [0.05, 1.5, 0.55], [0.45, 0.35, 0.55], [1.5, 0.26, 0.55]], 4, 1.2, DUR, water, 0.08));
  tracks.push(track("spill", "scale", DUR, (t) => (spill(t) > 0.3 ? 1 : 0), 30));
  const pw = node("electric", life);
  tracks.push(...arrowStream("out", pw, [[0.75, 1.05, -0.2], [1.35, 0.5, -0.5], [1.9, 1.48, -0.42], [2.4, 1.36, -0.42]], 4, 1.5, DUR, power, 0.06));
  tracks.push(track("electric", "scale", DUR, (t) => (go(t) > 0.2 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const DAM = def("dam", "water", buildDam, ["valley", "reservoir", "dam_wall", "penstock", "turbine", "generator", "power_line", "spillway"], { display: 4.6, xray: ["generator", "reservoir", "dam_wall"] });
