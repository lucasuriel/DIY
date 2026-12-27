// WINDPUMP: a farm windmill that pumps water from a well into a tank, with no fuel and no wires.
// Units are metres x 0.25 (a model). How It Works (12 s): the wind (pale) turns the many-bladed rotor;
// the tail vane keeps it facing into the wind; in the gearbox a crank turns the spinning into an up
// and down push on the pump rod; deep in the well the pump lifts water up the pipe and into the tank
// (blue), a gush with every stroke.
import { arrowStream, beam, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const TH = 4.0; // tower height
const rotor = turns(6);
const GEAR = 1 / 3; // the crank turns once for every three turns of the rotor
const stroke = (t) => 0.5 - 0.5 * Math.cos(rotor(t) * GEAR);

function buildWindmill() {
  const { scene, root, life, tracks } = start("windmill");
  const M = mats({
    steel: "#9aa3a8", blade: "#d8d4ca", vane: "#c8402e", gear: "#5a5e66", tank: ["#7a8088", { noise: 5, line: "#6a7078", every: 4 }], water: ["#3a80b0", { noise: 3 }],
    ground: ["#7a5a3a", { noise: 8 }], concrete: ["#a49c8c", { noise: 6 }], rod: "#d0a040", dark: "#2b2b35",
  });
  const wind = glowMat("#E6E0D2", 0.6);
  const flow = glowMat("#7ac0e8");

  // 1. TOWER: four steel legs braced with cross pieces, tall enough to catch steady wind above trees.
  const tw = node("tower", root);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam(tw, [x * 0.7, 0, z * 0.7], [x * 0.12, TH, z * 0.12], 0.05, M.steel);
  for (let k = 1; k < 5; k++) { const y = (k * TH) / 5, w = 0.7 - (k / 5) * 0.58; for (const s of [-1, 1]) { beam(tw, [-w, y, s * w], [w, y, s * w], 0.025, M.steel); beam(tw, [s * w, y, -w], [s * w, y, w], 0.025, M.steel); } }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(tw, 0.2, 0.15, 0.2, M.concrete, x * 0.7, 0.07, z * 0.7);
  // 2. HEAD: the part on top that turns to face the wind.
  const hd = node("head", root, 0, TH, 0);
  // 3. ROTOR: many curved steel blades. Lots of blades give a strong turning force even in light wind.
  const rt = node("rotor", hd);
  const rs = node("rotor_spin", rt, 0.4, 0.25, 0);
  ring(rs, 0.95, 0.03, M.steel, 0, 0, 0, "x", 24);
  ring(rs, 0.45, 0.02, M.steel, 0, 0, 0, "x", 18);
  for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; const b = box(rs, 0.02, 0.55, 0.16, M.blade, 0, Math.cos(a) * 0.7, Math.sin(a) * 0.7, a, 0.4, 0); b.rotation.set(a, 0, 0); b.rotateY(0.45); }
  cyl(rs, 0.08, 0.2, M.dark, 0, 0, 0, "x", 10);
  // 4. GEARBOX AND CRANK: gears slow the rotor down, and a crank turns the spin into an up-and-down push.
  const gb = node("gearbox", hd);
  box(gb, 0.4, 0.35, 0.3, M.gear, 0.05, 0.2, 0);
  const cr = node("crank", gb, 0.05, 0.2, 0.17);
  box(cr, 0.16, 0.04, 0.03, M.rod, 0.06, 0, 0);
  // 5. TAIL VANE: a big flat fin on a long arm that swings the head round to face the wind.
  const tl = node("tail", hd);
  beam(tl, [-0.1, 0.25, 0], [-1.3, 0.3, 0], 0.04, M.steel);
  box(tl, 0.7, 0.55, 0.02, M.vane, -1.5, 0.35, 0);
  // 6. PUMP ROD: a long rod down the middle of the tower that goes up and down with the crank.
  const pr = node("pump_rod", root);
  const rm = node("rod_move", pr, 0.05, 0, 0);
  cyl(rm, 0.015, TH + 0.1 + 0.6, M.rod, 0, (TH + 0.1 - 0.6) / 2, 0, "y", 6);
  // 7. WELL AND PUMP: a borehole under the tower; the pump cylinder at the bottom lifts water with each stroke.
  const wl = node("well", root);
  box(wl, 1.8, 0.8, 1.0, M.ground, 0, -0.4, 0.4);
  box(wl, 1.8, 0.2, 1.0, M.water, 0, -0.7, 0.4);
  cyl(wl, 0.06, 1.0, M.steel, 0.05, -0.3, 0, "y", 8);
  cyl(wl, 0.05, 0.3, M.rod, 0.05, -0.65, 0, "y", 8);
  // 8. TANK: a water tank and trough for the farm, filled by the pipe.
  const tk = node("tank", root);
  cyl(tk, 0.6, 0.8, M.tank, 1.6, 0.4, 0.6, "y", 16);
  const lvl = node("tank_level", tk, 1.6, 0.05, 0.6);
  cyl(lvl, 0.57, 0.7, M.water, 0, 0.35, 0, "y", 16);
  beam(tk, [0.05, 0.3, 0.05], [1.2, 0.85, 0.5], 0.04, M.steel);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("rotor_spin", "rotation", DUR, (t) => [rotor(t), 0, 0], 60));
  tracks.push(track("crank", "rotation", DUR, (t) => [0, 0, rotor(t) * GEAR], 30));
  tracks.push(track("rod_move", "position", DUR, (t) => [0.05, 0.12 * stroke(t), 0], 30));
  tracks.push(track("head", "rotation", DUR, (t) => [0, 0.15 * Math.sin(t * 0.5), 0], 30));
  tracks.push(track("tank_level", "scale", DUR, (t) => [1, 0.4 + 0.5 * Math.min(1, t / 11), 1], 30));
  const wd = node("windflow", life);
  for (const [y, z] of [[0.5, 0.5], [-0.3, -0.5], [0.1, 0]]) tracks.push(...arrowStream(`w${y}${z}`, wd, [[2.6, TH + 0.25 + y, z], [0.6, TH + 0.25 + y, z], [-1.8, TH + 0.25 + y, z]], 3, 1.3, DUR, wind, 0.1));
  const wt = node("water", life);
  tracks.push(...arrowStream("up", wt, [[0.12, -0.7, 0.05], [0.12, 0.3, 0.05], [1.2, 0.9, 0.5], [1.4, 0.7, 0.55]], 4, 1, DUR, flow, 0.07));
  tracks.push(track("water", "scale", DUR, (t) => (go(t) > 0.2 && Math.sin(rotor(t) * GEAR) > 0 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const WINDMILL = def("windmill", "mill", buildWindmill, ["tower", "head", "rotor", "gearbox", "tail", "pump_rod", "well", "tank"], { display: 4.6 });
