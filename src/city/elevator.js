// ELEVATOR: a traction lift in a three-storey shaft, the front wall cut away. Units are metres.
// How It Works (12 s): someone presses the call button on the ground floor (1 s); the doors open, they
// step in, the doors close (1.5-3.5 s); the motor at the top turns the sheave, the steel ropes lift the
// car while the counterweight comes down (4-8 s, so the motor only lifts the difference); at the top
// the doors open (8.5 s); then it goes back down for the next ride.
import { arrowStream, box, cyl, node, person, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const FL = 2.4; // floor height
const TOPF = 2; // top floor index
const SHW = 1.6, SHD = 1.6; // shaft
const carY = (t) => (t < 4 ? 0 : t < 8 ? smooth((t - 4) / 4) * FL * TOPF : t < 10 ? FL * TOPF : t < 11.8 ? FL * TOPF * (1 - smooth((t - 10) / 1.8)) : 0);
const doors = (t) => (t > 1.5 && t < 3.4 ? Math.min(1, (t - 1.5) / 0.4, (3.4 - t) / 0.4) : t > 8.4 && t < 9.8 ? Math.min(1, (t - 8.4) / 0.4, (9.8 - t) / 0.4) : 0);
const R = 0.35; // sheave radius

function buildElevator() {
  const { scene, root, life, tracks } = start("elevator");
  const M = mats({
    wall: ["#a49c8c", { noise: 6, line: "#948c7c", every: 6 }], rail: "#5a5e66", car: "#9aa3a8", carIn: "#d8d4ca", door: "#b3b8bd",
    weight: "#3a3834", rope: "#2b2b35", motor: "#3a60c0", sheave: "#c8ccd0", floor: "#8a8274", red: "#c8402e", yellow: "#e0b040", dark: "#2b2b35",
  });
  const lift = glowMat("#39FF14");
  const H = FL * (TOPF + 1) + 0.6;

  // 1. SHAFT: a concrete tube through the building, with a landing on every floor. Front cut away.
  const sh = node("shaft", root);
  box(sh, SHW + 0.2, H, 0.1, M.wall, 0, H / 2, -SHD / 2 - 0.05);
  for (const s of [-1, 1]) box(sh, 0.1, H, SHD, M.wall, s * (SHW / 2 + 0.05), H / 2, 0);
  for (let f = 0; f <= TOPF; f++) {
    box(sh, 1.2, 0.12, 1.0, M.floor, SHW / 2 + 0.7, f * FL, 0.3);
    const btn = node(`call_${f}`, sh, SHW / 2 + 0.15, f * FL + 1.1, SHD / 2 - 0.15);
    box(btn, 0.03, 0.1, 0.06, f === 0 ? glowMat("#ffb34a") : M.dark, 0, 0, 0);
  }
  // 2. GUIDE RAILS: steel T-rails up both sides that the car and counterweight run on.
  const gr = node("guide_rails", root);
  for (const s of [-1, 1]) box(gr, 0.06, H, 0.1, M.rail, s * (SHW / 2 - 0.05), H / 2, 0.1);
  box(gr, 0.05, H, 0.05, M.rail, -SHW / 2 + 0.25, H / 2, -SHD / 2 + 0.12);
  // 3. CAR: the cabin, hung from the ropes, with a person who rides up.
  const cr = node("car", root);
  const carM = node("car_move", cr);
  box(carM, SHW - 0.25, 0.08, SHD - 0.4, M.car, 0.05, 0.1, 0.15);
  box(carM, SHW - 0.25, 0.08, SHD - 0.4, M.car, 0.05, 2.25, 0.15);
  box(carM, SHW - 0.25, 2.2, 0.04, M.carIn, 0.05, 1.17, -0.5);
  for (const s of [-1, 1]) box(carM, 0.04, 2.2, SHD - 0.4, M.carIn, 0.05 + s * (SHW - 0.25) / 2, 1.17, 0.15);
  box(carM, 0.06, 0.2, 0.06, glowMat("#39FF14"), -0.5, 1.4, -0.45);
  const rider = person("rider", carM, { shirt: "#2f8a72", h: 1.6 });
  rider.position.set(0.1, 0.14, 0.05);
  // 4. DOORS: two panels that slide apart only when the car is level with a floor.
  const dr = node("doors", root);
  const dm = node("doors_move", dr);
  const dl = node("door_l", dm, -0.2, 1.17, 0.66);
  const dR = node("door_r", dm, 0.3, 1.17, 0.66);
  for (const d of [dl, dR]) box(d, 0.5, 2.1, 0.04, M.door, 0, 0, 0);
  // 5. COUNTERWEIGHT: a stack of heavy blocks on the other end of the ropes, weighing as much as the car plus about half a load.
  const cw = node("counterweight", root);
  const cwM = node("cw_move", cw, -SHW / 2 + 0.25, 0, -SHD / 2 + 0.25);
  for (let k = 0; k < 8; k++) box(cwM, 0.3, 0.12, 0.2, M.weight, 0, k * 0.13, 0);
  // 6. MACHINE: an electric motor and gearbox at the top, turning the grooved wheel the ropes run over.
  const mc = node("machine", root);
  box(mc, SHW + 0.2, 0.15, SHD, M.wall, 0, H, 0);
  box(mc, 0.5, 0.4, 0.4, M.motor, 0.5, H + 0.28, -0.2);
  const sv = node("sheave", mc, -0.2, H + 0.4, -0.2);
  cyl(sv, R, 0.2, M.sheave, 0, 0, 0, "z", 18);
  for (let k = 0; k < 6; k++) box(sv, R * 1.9, 0.04, 0.22, M.dark, 0, 0, 0, 0, 0, (k / 6) * Math.PI);
  // 7. ROPES: steel ropes over the sheave, car on one side, counterweight on the other. They grip by friction.
  const rp = node("ropes", root);
  const carRope = node("car_rope", rp, 0.15, 0, 0.15);
  box(carRope, 0.03, 1, 0.03, M.rope, 0, 0.5, 0);
  const cwRope = node("cw_rope", rp, -SHW / 2 + 0.25, 0, -SHD / 2 + 0.25);
  box(cwRope, 0.03, 1, 0.03, M.rope, 0, 0.5, 0);
  // 8. SAFETY: the governor that grabs the rails if the car ever goes too fast, and the buffers at the bottom.
  const sf = node("safety", root);
  cyl(sf, 0.15, 0.06, M.red, 0.55, H + 0.3, 0.3, "z", 12);
  for (const x of [0.15, -SHW / 2 + 0.25]) cyl(sf, 0.08, 0.3, M.yellow, x, 0.15 - 0.2, 0.15, "y", 10);

  // ---------------------------------------------------------------- How It Works
  const topY = H + 0.4;
  const cwY = (t) => FL * TOPF - carY(t);
  tracks.push(track("car_move", "position", DUR, (t) => [0, carY(t), 0], 30));
  tracks.push(track("cw_move", "position", DUR, (t) => [-SHW / 2 + 0.25, cwY(t) + 0.1, -SHD / 2 + 0.25], 30));
  tracks.push(track("doors_move", "position", DUR, (t) => [0, carY(t), 0], 30));
  tracks.push(track("door_l", "position", DUR, (t) => [-0.2 - 0.45 * doors(t), 1.17, 0.66], 30));
  tracks.push(track("door_r", "position", DUR, (t) => [0.3 + 0.45 * doors(t), 1.17, 0.66], 30));
  tracks.push(track("sheave", "rotation", DUR, (t) => [0, 0, -carY(t) / R], 30));
  // Ropes: from the top down to the car's roof, and down to the counterweight.
  tracks.push(track("car_rope", "position", DUR, (t) => [0.15, carY(t) + 2.3, 0.15], 30));
  tracks.push(track("car_rope", "scale", DUR, (t) => [1, Math.max(0.05, topY - carY(t) - 2.3), 1], 30));
  tracks.push(track("cw_rope", "position", DUR, (t) => [-SHW / 2 + 0.25, cwY(t) + 1.1, -SHD / 2 + 0.25], 30));
  tracks.push(track("cw_rope", "scale", DUR, (t) => [1, Math.max(0.05, topY - cwY(t) - 1.1), 1], 30));
  tracks.push(track("rider", "scale", DUR, (t) => (t > 2.2 && t < 9.2 ? 1 : 0.001), 30));
  const ar = node("pull", life);
  tracks.push(...arrowStream("up", ar, [[0.4, 0.8, 0.7], [0.4, FL * 2, 0.7]], 3, 1, DUR, lift, 0.12));
  tracks.push(track("pull", "scale", DUR, (t) => (t > 4.2 && t < 7.8 ? 1 : 0), 30));
  void TAU;
  return finish(scene, tracks);
}

export const ELEVATOR = def("elevator", "city", buildElevator, ["shaft", "guide_rails", "car", "doors", "counterweight", "machine", "ropes", "safety"], { display: 4.2, xray: ["shaft"] });
