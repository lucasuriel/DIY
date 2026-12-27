// ELECTRIC SCOOTER: a kick scooter with a battery in the deck and a motor inside the back wheel.
// Units are metres; x forwards. How It Works (12 s): the rider thumbs the throttle, the controller
// sends pulses of current from the battery (lime) to the hub motor's coils, and the wheel turns;
// at 9.5 s the brake: the motor works as a generator and puts a little charge back (amber).
import { arrowStream, beam, box, cyl, node, track } from "../structures/sk.js";
import { ring, wheel } from "./kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const R = 0.11;
const REAR = [-0.46, R];
const FRONT = [0.5, R];
const roll = turns(40);

function buildScooter() {
  const { scene, root, life, tracks } = start("scooter");
  const M = mats({
    deck: "#2b2b35", grip: "#1c1c22", tyre: "#1c1c22", rim: "#b3b8bd", dark: "#3a3834", hub: "#9aa3a8", steel: "#8c959b",
    cell: "#3d8a4a", copper: "#c27a3a", magnet: "#c8443a", lime: "#39FF14", disc: "#b3b8bd", board: "#2a6a3a",
  });
  const power = glowMat("#39FF14");
  const back = glowMat("#ffb34a");

  // 1. DECK: the board you stand on, a hollow aluminium box.
  const dk = node("deck", root);
  box(dk, 0.74, 0.04, 0.17, M.deck, 0.02, 0.17, 0);
  box(dk, 0.7, 0.008, 0.15, M.grip, 0.02, 0.195, 0);
  box(dk, 0.74, 0.07, 0.17, M.deck, 0.02, 0.12, 0).scale.y = 1;
  beam(dk, [REAR[0], R, 0.06], [-0.32, 0.15, 0.06], 0.02, M.steel);
  beam(dk, [REAR[0], R, -0.06], [-0.32, 0.15, -0.06], 0.02, M.steel);
  box(dk, 0.18, 0.02, 0.12, M.dark, REAR[0] - 0.02, R + 0.12, 0); // rear mudguard: also a foot brake
  // 2. BATTERY: lithium cells packed inside the deck.
  const bt = node("battery", root);
  for (let k = 0; k < 10; k++) for (const z of [-0.04, 0.04]) cyl(bt, 0.018, 0.065, M.cell, -0.27 + k * 0.058, 0.12, z, "z", 8);
  // 3. CONTROLLER: the little computer that turns the throttle into pulses of current.
  const ct = node("controller", root);
  box(ct, 0.12, 0.04, 0.12, M.board, 0.33, 0.12, 0);
  for (let k = 0; k < 3; k++) box(ct, 0.02, 0.025, 0.02, M.dark, 0.3 + k * 0.03, 0.15, 0.03);
  // 4. HUB MOTOR: the back wheel IS the motor: magnets in the wheel turn round coils on the fixed axle.
  const hm = node("hub_motor", root);
  const rw = wheel(hm, "wheel_rear", R, 0.05, M, REAR[0], REAR[1], 0, { spokes: 0, rim: 0.86, disc: true });
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; box(rw, 0.016, 0.014, 0.05, k % 2 ? M.magnet : M.steel, Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0); }
  const coils = node("coils", hm, REAR[0], REAR[1], 0);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; box(coils, 0.02, 0.03, 0.04, M.copper, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0, 0, 0, a); }
  // 5. FRONT WHEEL AND DISC BRAKE.
  const fw = node("front_wheel", root);
  wheel(fw, "wheel_front", R, 0.05, M, FRONT[0], FRONT[1], 0, { spokes: 5, rim: 0.8 });
  const dsc = node("brake_disc", fw, FRONT[0], FRONT[1], 0.04);
  ring(dsc, 0.06, 0.006, M.disc, 0, 0, 0, "z", 16);
  box(fw, 0.04, 0.03, 0.02, M.dark, FRONT[0] + 0.03, FRONT[1] + 0.06, 0.045); // calliper
  // 6. STEM: the tall tube to the handlebar, with a fold hinge at the bottom.
  const sm = node("stem", root);
  for (const z of [-0.04, 0.04]) beam(sm, [FRONT[0], R, z], [0.44, 0.24, z], 0.022, M.steel);
  cyl(sm, 0.025, 0.07, M.dark, 0.43, 0.24, 0, "z", 8); // hinge
  beam(sm, [0.43, 0.26, 0], [0.36, 1.1, 0], 0.035, M.steel);
  // 7. HANDLEBAR: grips, the throttle under the right thumb, brake lever, a display and a light.
  const hb = node("handlebar", root);
  box(hb, 0.03, 0.03, 0.5, M.dark, 0.36, 1.1, 0);
  for (const s of [-1, 1]) box(hb, 0.035, 0.035, 0.1, M.grip, 0.36, 1.1, s * 0.22);
  const thr = node("throttle", hb, 0.39, 1.1, 0.15);
  box(thr, 0.04, 0.02, 0.03, M.lime, 0, 0, 0);
  box(hb, 0.06, 0.04, 0.08, M.dark, 0.38, 1.13, 0);
  box(hb, 0.05, 0.025, 0.06, glowMat("#39FF14"), 0.385, 1.15, 0);
  box(hb, 0.03, 0.05, 0.08, glowMat("#fff4c0"), 0.4, 1.0, 0);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("wheel_rear", "rotation", DUR, (t) => [0, 0, -roll(t)], 60));
  tracks.push(track("wheel_front", "rotation", DUR, (t) => [0, 0, -roll(t)], 60));
  tracks.push(track("brake_disc", "rotation", DUR, (t) => [0, 0, -roll(t)], 60));
  tracks.push(track("throttle", "rotation", DUR, (t) => [0, 0, go(t) > 0.05 && t < 9.4 ? -0.5 : 0], 30));
  const pw = node("power", life);
  tracks.push(...arrowStream("cur", pw, [[-0.25, 0.16, 0.1], [0.33, 0.16, 0.1], [0.3, 0.1, 0.1], [REAR[0], 0.1, 0.1]], 4, 1.5, DUR, power, 0.04));
  tracks.push(track("power", "scale", DUR, (t) => (go(t) > 0.05 && t < 9.4 ? 1 : 0), 30));
  const rg = node("regen", life);
  tracks.push(...arrowStream("regen_a", rg, [[REAR[0], 0.08, -0.1], [0.3, 0.08, -0.1], [-0.25, 0.14, -0.1]], 3, 1.2, DUR, back, 0.04));
  tracks.push(track("regen", "scale", DUR, (t) => (t > 9.5 && t < 11.2 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const SCOOTER = def("scooter", "depot", buildScooter, ["deck", "battery", "controller", "hub_motor", "front_wheel", "stem", "handlebar"], {
  display: 3.6,
  travel: (t) => roll(t) * R,
  heading: "x",
  xray: ["deck"],
  views: { explore: [1, 2.4, 5.4], how: [0.6, 2.2, 5], build: [6.5, 8, 10] },
});
