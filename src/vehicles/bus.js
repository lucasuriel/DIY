// BUS: a low-floor electric city bus, built so everyone can get on. Units are metres; x forwards.
// Batteries on the roof feed a motor at the back axle. At the stop it "kneels": the air suspension
// lets the door side down, and a ramp slides out for wheelchairs, buggies and anyone who needs it.
// How It Works (12 s): it drives in (lime current to the motor), stops at 4 s, kneels, opens its doors
// and puts out the ramp; at 8 s it tidies up and drives off.
import { arrowStream, box, cyl, node, person, track } from "../structures/sk.js";
import { wheel } from "./kit.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const L = 10;
const R = 0.5;
const AXLES = [3.4, -2.6];
// Drive in, stop at 4 s, wait, drive off from 8.2 s. Distance and wheel angle follow the speed.
const speed = (t) => (t < 1 ? smooth(t) : t < 3 ? 1 : t < 4 ? 1 - smooth(t - 3) : t < 8.2 ? 0 : t < 9.2 ? smooth(t - 8.2) : t < 11 ? 1 : 1 - smooth((t - 11) / 1));
const N = 600;
const acc = (() => { const a = [0]; for (let i = 1; i <= N; i++) a.push(a[i - 1] + speed(((i - 0.5) / N) * DUR) * (DUR / N)); return a; })();
const dist = (t) => { const f = Math.min(N, Math.max(0, (t / DUR) * N)); const i = Math.floor(f); return 6 * (acc[i] + (i < N ? (acc[i + 1] - acc[i]) * (f - i) : 0)); };
const stop = (t) => (t < 4.2 || t > 8 ? 0 : t < 4.8 ? smooth((t - 4.2) / 0.6) : t < 7.4 ? 1 : 1 - smooth((t - 7.4) / 0.6));
const ramp = (t) => (t < 4.8 || t > 7.4 ? 0 : t < 5.4 ? smooth((t - 4.8) / 0.6) : t < 6.8 ? 1 : 1 - smooth((t - 6.8) / 0.6));

function buildBus() {
  const { scene, root, life, tracks } = start("bus");
  const M = mats({
    body: "#2f8a72", white: "#E6E0D2", dark: "#2b2b35", tyre: "#1c1c22", rim: "#b3b8bd", hub: "#9aa3a8", steel: "#8c959b",
    glass: ["#9ac8e8", { plain: true, glass: 0.45 }], cell: "#3d8a4a", seat: "#3a60c0", copper: "#c27a3a", yellow: "#e0b040", floor: "#6a6e74",
  });
  const power = glowMat("#39FF14");

  // 1. CHASSIS AND AIR SUSPENSION: the frame and the air bags that let the body rise and kneel.
  const ch = node("chassis", root);
  box(ch, L - 0.6, 0.12, 2.2, M.dark, 0, 0.32, 0);
  for (const x of AXLES) for (const z of [-0.8, 0.8]) cyl(ch, 0.14, 0.2, M.dark, x, 0.48, z, "y", 10);
  // 2. WHEELS: one steering axle at the front, the driven axle at the back.
  const wh = node("wheels", root);
  AXLES.forEach((x, a) => { for (const z of [-1.15, 1.15]) wheel(wh, `wheel_${a}_${z > 0 ? "r" : "l"}`, R, 0.3, M, x, R, z, { spokes: 6, rim: 0.65, disc: true }); });
  // 3. BODY: a long box whose floor is only a step above the kerb: no stairs inside.
  const bd = node("body", root);
  const body = node("body_lift", bd);
  box(body, L, 0.1, 2.5, M.floor, 0, 0.42, 0);
  for (const z of [-1.24, 1.24]) {
    box(body, L, 0.8, 0.04, M.body, 0, 0.85, z);
    box(body, L, 1.2, 0.04, M.glass, 0, 1.85, z);
    for (let x = -L / 2 + 0.2; x < L / 2; x += 1.6) box(body, 0.08, 1.2, 0.06, M.dark, x, 1.85, z);
    box(body, L, 0.3, 0.05, M.body, 0, 2.6, z);
  }
  box(body, L, 0.08, 2.5, M.white, 0, 2.75, 0);
  box(body, 0.05, 2.3, 2.5, M.glass, L / 2, 1.6, 0);
  box(body, 0.05, 2.3, 2.5, M.body, -L / 2, 1.6, 0);
  box(body, 0.06, 0.3, 1.6, glowMat("#39FF14"), L / 2 + 0.02, 2.55, 0); // destination sign (a lime bar)
  for (const z of [-0.95, 0.95]) box(body, 0.06, 0.16, 0.3, glowMat("#fff4c0"), L / 2 + 0.02, 0.7, z);
  for (let k = 0; k < 5; k++) for (const z of [-0.8, 0.8]) box(body, 0.45, 0.45, 0.5, M.seat, -3.6 + k * 1.3, 0.75, z);
  for (let k = 0; k < 4; k++) box(body, 0.04, 2.2, 0.04, M.yellow, -3 + k * 2, 1.55, 0.3); // grab poles
  const drv = person("driver", body, { sit: true, shirt: "#3a60c0", h: 1.7 });
  drv.position.set(L / 2 - 1.0, 0.5, -0.7);
  drv.rotation.y = Math.PI / 2;
  // 4. DOORS: wide double doors on the kerb side (+z), sliding open at the stop.
  const dr = node("doors", root);
  const dl = node("door_l", dr, 1.4, 0, 1.26);
  const dR = node("door_r", dr, 2.0, 0, 1.26);
  for (const d of [dl, dR]) { box(d, 0.6, 2.1, 0.04, M.glass, 0, 1.5, 0); box(d, 0.6, 0.06, 0.05, M.dark, 0, 0.47, 0); box(d, 0.6, 0.06, 0.05, M.dark, 0, 2.53, 0); }
  // 5. RAMP: a flat plate that slides out from under the door floor to the kerb.
  const rp = node("ramp", root);
  const rs = node("ramp_slide", rp, 1.7, 0.4, 1.0);
  box(rs, 1.0, 0.04, 0.9, M.yellow, 0, 0, 0);
  for (let k = 0; k < 5; k++) box(rs, 0.9, 0.01, 0.04, M.dark, 0, 0.025, -0.35 + k * 0.18);
  // 6. BATTERIES: packs of lithium cells along the roof.
  const bt = node("batteries", root);
  for (let k = 0; k < 4; k++) { box(bt, 1.6, 0.3, 1.8, M.dark, -3 + k * 2, 2.95, 0); for (let j = 0; j < 6; j++) cyl(bt, 0.05, 0.2, M.cell, -3.6 + k * 2 + j * 0.24, 3.12, 0.6, "y", 6); }
  // 7. MOTOR: an electric motor driving the back axle, with its inverter.
  const mo = node("motor", root);
  cyl(mo, 0.32, 0.8, M.copper, AXLES[1] + 0.9, 0.55, 0, "z", 12);
  box(mo, 0.6, 0.4, 0.6, M.dark, AXLES[1] + 1.8, 0.6, 0);
  box(mo, 1.2, 0.12, 0.12, M.steel, AXLES[1] + 0.3, R, 0);
  // 8. A PASSENGER: someone in a wheelchair waiting at the stop, who rolls on.
  const pa = node("passenger", root);
  const chair = node("chair_roll", pa, 1.7, 0, 2.6);
  for (const z of [-0.3, 0.3]) { const w = cyl(chair, 0.3, 0.04, M.dark, 0, 0.3, z, "z", 14); void w; }
  box(chair, 0.45, 0.05, 0.45, M.seat, 0, 0.5, 0);
  box(chair, 0.05, 0.5, 0.45, M.seat, 0, 0.75, -0.22).rotation.x = 0;
  const pp = person("rider", chair, { sit: true, shirt: "#c8402e", h: 1.6 });
  pp.position.set(0, 0.25, 0);
  pp.rotation.y = Math.PI;

  // ---------------------------------------------------------------- How It Works
  for (const [a, x] of AXLES.entries()) for (const s of ["r", "l"]) tracks.push(track(`wheel_${a}_${s}`, "rotation", DUR, (t) => [0, 0, -dist(t) / R], 30));
  void AXLES.map((x) => x);
  // Kneel: the body tips down 8 cm on the door side.
  tracks.push(track("body_lift", "rotation", DUR, (t) => [0.03 * stop(t), 0, 0], 30));
  tracks.push(track("body_lift", "position", DUR, (t) => [0, -0.08 * stop(t), 0], 30));
  tracks.push(track("door_l", "position", DUR, (t) => [1.4 - 0.55 * ramp(t), -0.08 * stop(t), 1.26 + 0.08 * ramp(t)], 30));
  tracks.push(track("door_r", "position", DUR, (t) => [2.0 + 0.55 * ramp(t), -0.08 * stop(t), 1.26 + 0.08 * ramp(t)], 30));
  tracks.push(track("ramp_slide", "position", DUR, (t) => [1.7, 0.4 - 0.06 * stop(t) - 0.2 * ramp(t), 1.0 + 0.9 * ramp(t)], 30));
  // The passenger rolls up the ramp and in while it's out.
  const roll = (t) => (t < 5.6 ? 0 : t < 6.6 ? smooth(t - 5.6) : 1);
  tracks.push(track("chair_roll", "position", DUR, (t) => [1.7, 0.42 * roll(t), 2.6 - 2.0 * roll(t)], 30));
  tracks.push(track("passenger", "scale", DUR, (t) => (t >= 4.2 && t < 7.2 ? 1 : 0), 30));
  const pw = node("power", life);
  tracks.push(...arrowStream("cur", pw, [[-3, 3.2, -0.6], [-4.6, 3.0, -0.9], [-4.6, 0.8, -0.9], [AXLES[1] + 1.8, 0.8, -0.4], [AXLES[1] + 0.9, 0.8, -0.4]], 5, 2, DUR, power, 0.18));
  tracks.push(track("power", "scale", DUR, (t) => (speed(t) > 0.1 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const BUS = def("bus", "depot", buildBus, ["chassis", "wheels", "body", "doors", "ramp", "batteries", "motor", "passenger"], {
  display: 4.8,
  travel: (t) => dist(t),
  heading: "x",
  xray: ["body"],
  views: { explore: [1.4, 2.6, 5.6], how: [0.8, 2.2, 5.2], build: [7.5, 8.5, 10.5] },
});
