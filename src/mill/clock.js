// PENDULUM CLOCK: a weight-driven clock with its case open. Units are metres x 1.5. How It Works (12 s):
// the falling weight pulls its cord and tries to turn the gears; the pendulum swings once a second, and
// each swing rocks the anchor, which lets the escape wheel slip forward one tooth (tick, tock); the
// gears count those steps and turn the hands: the second hand every second, the minute hand slowly.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";

const S = 1.5;
const FACE_Y = 1.5;
// The pendulum swings with a 2 s period (one second each way); the escape wheel steps a tooth per swing.
const swing = (t) => 0.22 * Math.sin((t * Math.PI));
const ticks = (t) => Math.floor(t + 0.5);
const TEETH = 30;
const escA = (t) => (ticks(t) / TEETH) * TAU;

function buildClock() {
  const { scene, root, life, tracks } = start("clock");
  const M = mats({
    case: ["#6a3a20", { noise: 6, line: "#5a2e18", every: 4 }], face: "#f2ece0", brass: "#d0a040", steel: "#9aa3a8", dark: "#2b2b35",
    glass: ["#d8e8f0", { plain: true, glass: 0.3 }], cord: "#E6E0D2", hand: "#1c1c22",
  });
  const tick = glowMat("#39FF14");

  // 1. CASE: the tall wooden cabinet, door open.
  const cs = node("case", root);
  box(cs, 0.5 * S, 1.8 * S, 0.03 * S, M.case, 0, 0.9 * S, -0.12 * S);
  for (const s of [-1, 1]) box(cs, 0.03 * S, 1.8 * S, 0.25 * S, M.case, s * 0.25 * S, 0.9 * S, 0);
  box(cs, 0.56 * S, 0.05 * S, 0.3 * S, M.case, 0, 1.8 * S, 0);
  box(cs, 0.56 * S, 0.08 * S, 0.3 * S, M.case, 0, 0.04 * S, 0);
  // 2. DIAL AND HANDS: the face with its hours, and the hour, minute and second hands.
  const dl = node("dial", root);
  cyl(dl, 0.2 * S, 0.01 * S, M.face, 0, FACE_Y * S, 0.11 * S, "z", 24);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; box(dl, 0.012 * S, 0.03 * S, 0.005 * S, M.dark, Math.sin(a) * 0.17 * S, FACE_Y * S + Math.cos(a) * 0.17 * S, 0.12 * S, 0, 0, -a); }
  const hs = node("hand_s", dl, 0, FACE_Y * S, 0.125 * S); box(hs, 0.004 * S, 0.17 * S, 0.003 * S, glowMat("#c8402e"), 0, 0.07 * S, 0);
  const hm = node("hand_m", dl, 0, FACE_Y * S, 0.122 * S); box(hm, 0.01 * S, 0.16 * S, 0.003 * S, M.hand, 0, 0.07 * S, 0);
  const hh = node("hand_h", dl, 0, FACE_Y * S, 0.12 * S); box(hh, 0.014 * S, 0.1 * S, 0.003 * S, M.hand, 0, 0.045 * S, 0);
  // 3. GEAR TRAIN: brass wheels that count the escape wheel's steps and turn them into minutes and hours.
  const gt = node("gears", root);
  for (const [x, y, r] of [[-0.08, 1.35, 0.07], [0.06, 1.28, 0.05], [-0.02, 1.2, 0.06]]) {
    const g = node(`gear_${x}`, gt, x * S, y * S, 0.02 * S);
    ring(g, r * S, 0.006 * S, M.brass, 0, 0, 0, "z", 20);
    for (let k = 0; k < 4; k++) box(g, r * 2 * S, 0.006 * S, 0.004 * S, M.brass, 0, 0, 0, 0, 0, (k / 4) * Math.PI);
  }
  // 4. ESCAPE WHEEL: a wheel with slanted teeth that the anchor lets slip forward one tooth at a time.
  const ew = node("escape_wheel", root, 0, 1.6 * S, 0.02 * S);
  const es = node("escape_spin", ew);
  ring(es, 0.05 * S, 0.004 * S, M.brass, 0, 0, 0, "z", 20);
  for (let k = 0; k < TEETH; k++) { const a = (k / TEETH) * TAU; box(es, 0.006 * S, 0.012 * S, 0.004 * S, M.brass, Math.cos(a) * 0.056 * S, Math.sin(a) * 0.056 * S, 0, 0, 0, a + 0.4); }
  // 5. ANCHOR: the rocking piece with two hooks, joined to the pendulum, that locks and frees the escape wheel.
  const an = node("anchor", root, 0, 1.68 * S, 0.03 * S);
  box(an, 0.12 * S, 0.012 * S, 0.006 * S, M.steel, 0, 0, 0);
  for (const s of [-1, 1]) box(an, 0.008 * S, 0.04 * S, 0.006 * S, M.steel, s * 0.055 * S, -0.025 * S, 0, 0, 0, s * 0.3);
  // 6. PENDULUM: a rod with a heavy brass bob. It swings at a steady beat whatever the weight does.
  const pd = node("pendulum", root, 0, 1.7 * S, 0.0);
  box(pd, 0.008 * S, 1.0 * S, 0.006 * S, M.steel, 0, -0.5 * S, 0);
  cyl(pd, 0.07 * S, 0.02 * S, M.brass, 0, -1.0 * S, 0, "z", 18);
  // 7. WEIGHT AND CORD: the heavy weight that slowly falls and drives the clock; you wind it up again every week.
  const wt = node("weight", root);
  const wm = node("weight_move", wt, 0.17 * S, 0.9 * S, 0);
  cyl(wm, 0.035 * S, 0.22 * S, M.brass, 0, 0, 0, "y", 12);
  const cord = node("cord", wt, 0.17 * S, 1.4 * S, 0);
  box(cord, 0.004 * S, 1, 0.004 * S, M.cord, 0, -0.5, 0);
  cyl(wt, 0.03 * S, 0.06 * S, M.brass, 0.17 * S, 1.4 * S, 0, "z", 12); // the drum
  // 8. DOOR: the glass door over the pendulum.
  const dr = node("door", root);
  box(dr, 0.46 * S, 1.2 * S, 0.01 * S, M.glass, 0, 0.75 * S, 0.13 * S);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("pendulum", "rotation", DUR, (t) => [0, 0, swing(t)], 60));
  tracks.push(track("anchor", "rotation", DUR, (t) => [0, 0, swing(t) * 0.6], 60));
  tracks.push(track("escape_spin", "rotation", DUR, (t) => [0, 0, -escA(t)], 60));
  tracks.push(track("hand_s", "rotation", DUR, (t) => [0, 0, -(ticks(t) / 60) * TAU], 60));
  tracks.push(track("hand_m", "rotation", DUR, (t) => [0, 0, -1 - (t / 60 / 60) * TAU * 30], 30));
  tracks.push(track("hand_h", "rotation", DUR, (t) => [0, 0, -2.3 - (t / 3600) * TAU * 30], 30));
  for (const [x] of [[-0.08], [0.06], [-0.02]]) tracks.push(track(`gear_${x}`, "rotation", DUR, (t) => [0, 0, (x < 0 ? 1 : -1) * escA(t) * 0.3], 30));
  tracks.push(track("weight_move", "position", DUR, (t) => [0.17 * S, (0.9 - t * 0.012) * S, 0], 30));
  tracks.push(track("cord", "scale", DUR, (t) => [1, (0.5 + t * 0.012) * S, 1], 30));
  const tk = node("ticks", life);
  for (let k = 0; k < 2; k++) {
    const r = node(`tick_${k}`, tk, 0, 1.64 * S, 0.06 * S);
    ring(r, 0.04 * S, 0.004 * S, tick, 0, 0, 0, "z", 14);
    tracks.push(track(`tick_${k}`, "scale", DUR, (t) => { const u = (t + 0.5) % 1; return u < 0.4 ? 1 + u * 4 : 0.001; }, 30));
  }
  void arrowStream;
  return finish(scene, tracks);
}

export const CLOCK = def("clock", "mill", buildClock, ["case", "dial", "gears", "escape_wheel", "anchor", "pendulum", "weight", "door"], { display: 3.6, xray: ["door", "case"] });
