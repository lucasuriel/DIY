// WASHING MACHINE: a front loader. Units are metres; x across the front, +z out of the front.
// How It Works (12 s): water flows in through the valve and soap drawer (blue), the drum rocks back
// and forth so the clothes tumble through the soapy water (2-6 s), the pump drains it (6-7.5 s),
// then the motor spins the drum very fast and the water is flung out through the holes (8-11 s).
import { arrowStream, box, cyl, node, pipe, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth, spin } from "../power/pk.js";

const W = 0.6, H = 0.85, D = 0.58;
const DY = 0.45; // drum centre height
const fill = (t) => (t < 0.6 ? 0 : t < 2 ? smooth((t - 0.6) / 1.4) : t < 6 ? 1 : t < 7.5 ? 1 - smooth((t - 6) / 1.5) : 0);
// Drum angle: rock back and forth (2-6 s), then a fast spin (8-11.8 s) of whole turns, so the loop is seamless.
const fastSpin = spin(8, 8.8, 10.8, 11.8, 14, DUR);
const drum = (t) => (t > 2 && t < 6 ? 0.9 * Math.sin((t - 2) * Math.PI * 1.5) : 0) + fastSpin(t);

function buildWasher() {
  const { scene, root, life, tracks } = start("washer");
  const M = mats({
    case: "#E6E0D2", dark: "#2b2b35", steel: "#b3b8bd", tub: "#6a6f74", glass: ["#9ac8e8", { plain: true, glass: 0.4 }],
    rubber: "#3a3834", copper: "#c27a3a", belt: "#1c1c22", red: "#c8402e", blue: "#3a60c0", yellow: "#e0b040", green: "#2f8a72", spring: "#9aa3a8",
  });
  const water = glowMat("#3a80d8", 0.55);
  const flow = glowMat("#7ac0e8");

  // 1. CABINET: the steel box, cut away so the inside shows.
  const cb = node("cabinet", root);
  box(cb, W, 0.04, D, M.case, 0, H, 0);
  box(cb, 0.02, H, D, M.case, -W / 2, H / 2, 0);
  box(cb, W, H, 0.02, M.case, 0, H / 2, -D / 2);
  box(cb, W, 0.06, D, M.dark, 0, 0.03, 0);
  box(cb, W, 0.14, 0.03, M.case, 0, H - 0.07, D / 2);
  // 2. SUSPENSION: springs above and dampers below, so the heavy tub can shake without walking off.
  const su = node("suspension", root);
  for (const x of [-0.18, 0.18]) {
    for (let k = 0; k < 6; k++) box(su, 0.03, 0.012, 0.03, M.spring, x, H - 0.1 - k * 0.025, -0.05);
    box(su, 0.03, 0.18, 0.03, M.dark, x, 0.15, 0);
  }
  // 3. TUB: the fixed outer drum that holds the water.
  const tb = node("tub", root);
  cyl(tb, 0.25, 0.42, M.tub, 0, DY, -0.04, "z", 18);
  // The water inside it (rises and falls).
  const wl = node("water_level", tb, 0, DY - 0.24, 0.02);
  box(wl, 0.46, 0.3, 0.36, water, 0, 0.15, 0);
  // 4. DRUM: the steel basket full of holes that turns inside the tub, with paddles to lift the clothes.
  const dr = node("drum", root);
  const ds = node("drum_spin", dr, 0, DY, 0.02);
  ring(ds, 0.22, 0.012, M.steel, 0, 0, 0.19, "z", 20);
  ring(ds, 0.22, 0.012, M.steel, 0, 0, -0.17, "z", 20);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; box(ds, 0.02, 0.008, 0.36, M.steel, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.01, 0, 0, a); }
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; box(ds, 0.05, 0.03, 0.34, M.steel, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.01, 0, 0, a + Math.PI / 2); }
  // Clothes: a few coloured lumps riding in the drum.
  [0.6, 2.4, 4.1, 5.2].forEach((a, k) => box(ds, 0.12, 0.08, 0.14, M[["red", "blue", "yellow", "green"][k]], Math.cos(a) * 0.13, Math.sin(a) * 0.13, -0.05 + (k % 2) * 0.12));
  // 5. MOTOR AND BELT: a motor under the tub turns a big pulley on the drum's shaft.
  const mo = node("motor", root);
  cyl(mo, 0.06, 0.14, M.copper, 0.12, 0.13, -0.15, "z", 12);
  const pul = node("pulley", mo, 0, DY, -0.27);
  cyl(pul, 0.18, 0.02, M.dark, 0, 0, 0, "z", 18);
  for (let k = 0; k < 4; k++) box(pul, 0.34, 0.02, 0.022, M.steel, 0, 0, 0, 0, 0, (k / 4) * Math.PI);
  pipe(mo, [[0.12, 0.13, -0.24], [0.17, DY - 0.05, -0.27], [0, DY + 0.18, -0.27], [-0.17, DY - 0.05, -0.27], [0.1, 0.1, -0.24]], 0.008, M.belt);
  // 6. DOOR: a round glass porthole with a rubber seal.
  const dg = node("door", root);
  ring(dg, 0.2, 0.03, M.rubber, 0, DY, D / 2 + 0.01, "z", 20);
  cyl(dg, 0.17, 0.03, M.glass, 0, DY, D / 2 + 0.02, "z", 18);
  ring(dg, 0.21, 0.025, M.steel, 0, DY, D / 2 + 0.04, "z", 20);
  // 7. VALVE, SOAP DRAWER AND PUMP: water in at the top, through the soap; the pump drains it out.
  const pm = node("plumbing", root);
  box(pm, 0.16, 0.06, 0.2, M.case, -0.18, H - 0.06, D / 2 - 0.1);
  box(pm, 0.05, 0.04, 0.05, M.blue, 0.2, H - 0.06, -D / 2 + 0.04);
  pipe(pm, [[0.2, H - 0.06, -D / 2], [0.2, H - 0.06, -D / 2 - 0.15]], 0.012, M.blue);
  pipe(pm, [[0.2, H - 0.06, -D / 2 + 0.04], [-0.18, H - 0.06, 0.1], [-0.18, DY + 0.2, 0.1]], 0.012, M.dark);
  cyl(pm, 0.05, 0.08, M.dark, -0.15, 0.1, 0.15, "y", 10);
  pipe(pm, [[0, DY - 0.25, 0], [-0.15, 0.14, 0.15], [-0.25, 0.1, -D / 2 - 0.05], [-0.25, 0.6, -D / 2 - 0.1]], 0.014, M.dark);
  // 8. CONTROLS: the dial and buttons, and the little computer that runs the programme.
  const ct = node("controls", root);
  cyl(ct, 0.04, 0.03, M.steel, 0.16, H - 0.07, D / 2 + 0.02, "z", 12);
  box(ct, 0.12, 0.04, 0.01, glowMat("#39FF14"), 0.0, H - 0.07, D / 2 + 0.02);
  for (let k = 0; k < 3; k++) box(ct, 0.025, 0.02, 0.01, M.dark, -0.18 + k * 0.04, H - 0.07, D / 2 + 0.02);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("drum_spin", "rotation", DUR, (t) => [0, 0, drum(t)], 60));
  tracks.push(track("pulley", "rotation", DUR, (t) => [0, 0, drum(t) * 0.3], 60));
  tracks.push(track("water_level", "scale", DUR, (t) => [1, Math.max(0.001, fill(t)), 1], 30));
  tracks.push(track("cabinet", "position", DUR, (t) => [t > 8.5 && t < 11 ? Math.sin(t * 90) * 0.004 : 0, 0, 0], 60));
  const fi = node("inflow", life);
  tracks.push(...arrowStream("in", fi, [[0.2, H - 0.03, -D / 2 - 0.12], [0.2, H - 0.03, -D / 2 + 0.04], [-0.18, H - 0.03, 0.1], [-0.18, DY + 0.18, 0.1]], 3, 1.2, DUR, flow, 0.04));
  tracks.push(track("inflow", "scale", DUR, (t) => (t > 0.5 && t < 2 ? 1 : 0), 30));
  const fo = node("outflow", life);
  tracks.push(...arrowStream("out", fo, [[0, DY - 0.24, 0.05], [-0.15, 0.16, 0.18], [-0.27, 0.12, -D / 2 - 0.05], [-0.27, 0.6, -D / 2 - 0.1]], 3, 1.2, DUR, flow, 0.04));
  tracks.push(track("outflow", "scale", DUR, (t) => ((t > 6 && t < 7.6) || (t > 8.3 && t < 10.5) ? 1 : 0), 30));
  const fl = node("fling", life);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; tracks.push(...arrowStream(`f${k}`, fl, [[Math.cos(a) * 0.2, DY + Math.sin(a) * 0.2, 0.1], [Math.cos(a) * 0.27, DY + Math.sin(a) * 0.27, 0.1]], 1, 0.4, DUR, flow, 0.025)); }
  tracks.push(track("fling", "scale", DUR, (t) => (t > 8.6 && t < 10.8 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const WASHER = def("washer", "home", buildWasher, ["cabinet", "suspension", "tub", "drum", "motor", "door", "plumbing", "controls"], {
  display: 3.4,
  xray: ["cabinet", "tub"],
});
