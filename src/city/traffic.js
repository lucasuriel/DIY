// TRAFFIC LIGHTS: a pedestrian crossing on a road, with its lights, button and controller. Units are
// metres; the road runs along x, the crossing along z. How It Works (12 s): a car rolls over the loop
// buried in the road and the controller feels it (lime); someone presses the button (2 s) and it
// beeps; the car lights go amber (3.5 s) then red (4.5 s); the walking figure turns green with a
// fast ticking beep for people who can't see it (5-8.5 s); then it flashes and the cars go again.
import { arrowStream, box, cyl, node, person, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const car = (t) => (t < 4 ? 0 : 1); // 0 green, else red phase
const lamp = (t) => (t < 3.5 || t > 10 ? "g" : t < 4.5 ? "a" : t < 9.5 ? "r" : "ra");
const walk = (t) => t > 5 && t < 8.5;
const flash = (t) => t >= 8.5 && t < 9.5 && Math.floor(t * 4) % 2 === 0;
const carX = (t) => (t < 2 ? -4 + t * 1.1 : t < 9.8 ? -1.8 : -1.8 + (t - 9.8) * 2.6);

function buildTraffic() {
  const { scene, root, life, tracks } = start("traffic");
  const M = mats({
    road: ["#3f4248", { noise: 5 }], white: "#e8e4d8", kerb: ["#a09a90", { noise: 6 }], pole: "#2b2b35", head: "#1c1c22",
    off: "#2b2b35", cab: "#5a6a5a", loop: "#3a3d43", yellow: "#e0b040", body: "#c8402e", glass: "#9ac8e8", tyre: "#1c1c22",
  });
  const sig = glowMat("#39FF14");
  const beep = glowMat("#E6E0D2", 0.6);
  const R = glowMat("#ff3a2a"), A = glowMat("#ffb000"), G = glowMat("#39FF14");

  // 1. ROAD AND CROSSING: the road with its zebra stripes and kerbs, with dropped kerbs and bumpy paving for wheelchairs and blind people.
  const rd = node("road", root);
  box(rd, 8, 0.04, 3, M.road, 0, 0.02, 0);
  for (let k = 0; k < 6; k++) box(rd, 0.4, 0.045, 2.8, M.white, -1 + k * 0.6 - 0.5, 0.025, 0).scale.set(1, 1, 1);
  for (const s of [-1, 1]) {
    box(rd, 8, 0.15, 1, M.kerb, 0, 0.075, s * 2);
    for (let k = 0; k < 10; k++) for (let j = 0; j < 3; j++) cyl(rd, 0.04, 0.03, M.yellow, -0.4 + k * 0.1, 0.16, s * (1.6 + j * 0.1), "y", 6);
  }
  // 2. LOOP DETECTOR: a coil of wire under the road. A car's metal over it changes its magnetism, so the controller knows a car is there.
  const lp = node("loop", root);
  ring(lp, 0.5, 0.03, M.loop, -2.4, 0.045, -0.7, "y", 8);
  // 3. POLES AND SIGNAL HEADS: red, amber and green for the cars, one on each side.
  const sh = node("signals", root);
  const heads = [];
  for (const s of [-1, 1]) {
    cyl(sh, 0.06, 3, M.pole, s * 1.6, 1.5, s * 1.8, "y", 8);
    box(sh, 0.3, 0.9, 0.3, M.head, s * 1.6, 2.7, s * 1.8);
    const h = { r: node(`r${s}`, sh, s * 1.6 - s * 0.16, 3.0, s * 1.8), a: node(`a${s}`, sh, s * 1.6 - s * 0.16, 2.7, s * 1.8), g: node(`g${s}`, sh, s * 1.6 - s * 0.16, 2.4, s * 1.8) };
    for (const [k, n] of Object.entries(h)) { cyl(n, 0.1, 0.03, M.off, 0, 0, 0, "x", 12); const on = node(`${k}${s}_on`, n); cyl(on, 0.1, 0.04, { r: R, a: A, g: G }[k], 0, 0, 0, "x", 12); }
    heads.push(s);
  }
  // 4. PEDESTRIAN SIGNALS: the red standing and green walking figures facing across the road.
  const ps = node("walk_signals", root);
  for (const s of [-1, 1]) {
    box(ps, 0.25, 0.5, 0.12, M.head, s * 1.6, 2.0, s * 1.6);
    const rn = node(`stand${s}`, ps, s * 1.6, 2.1, s * 1.6 - s * 0.07); box(rn, 0.12, 0.16, 0.02, R, 0, 0, 0);
    const gn = node(`walk${s}`, ps, s * 1.6, 1.88, s * 1.6 - s * 0.07); box(gn, 0.12, 0.16, 0.02, G, 0, 0, 0);
  }
  // 5. PUSH BUTTON AND BEEPER: the button box, with a spinning cone underneath for blind people to feel, and a speaker for the ticking beep.
  const pb = node("button", root);
  box(pb, 0.18, 0.28, 0.12, M.yellow, -1.6, 1.05, -1.55);
  box(pb, 0.08, 0.04, 0.02, M.pole, -1.6, 1.1, -1.48);
  cyl(pb, 0.02, 0.06, M.pole, -1.6, 0.9, -1.48, "y", 8, 0.001);
  // 6. CONTROLLER: the cabinet by the road with the computer that runs the timings.
  const ct = node("controller", root);
  box(ct, 0.6, 1.1, 0.4, M.cab, 2.8, 0.7, -2.2);
  box(ct, 0.1, 0.04, 0.01, glowMat("#39FF14"), 2.8, 1.05, -1.99);
  // 7. TRAFFIC: a car, and a person waiting to cross.
  const tr = node("traffic", root);
  const cm = node("car_move", tr, -4, 0, -0.7);
  box(cm, 1.6, 0.45, 0.8, M.body, 0, 0.42, 0);
  box(cm, 0.9, 0.35, 0.75, M.glass, -0.1, 0.8, 0);
  for (const [x, z] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) cyl(cm, 0.17, 0.1, M.tyre, x, 0.17, z, "z", 10);
  const pp = person("walker", tr, { shirt: "#3a60c0", h: 1.6 });
  pp.position.set(-0.3, 0.15, -2.0);

  // ---------------------------------------------------------------- How It Works
  for (const s of [-1, 1]) {
    tracks.push(track(`r${s}_on`, "scale", DUR, (t) => (lamp(t).includes("r") ? 1 : 0.001), 30));
    tracks.push(track(`a${s}_on`, "scale", DUR, (t) => (lamp(t) === "a" || lamp(t) === "ra" ? 1 : 0.001), 30));
    tracks.push(track(`g${s}_on`, "scale", DUR, (t) => (lamp(t) === "g" ? 1 : 0.001), 30));
    tracks.push(track(`walk${s}`, "scale", DUR, (t) => (walk(t) || flash(t) ? 1 : 0.001), 30));
    tracks.push(track(`stand${s}`, "scale", DUR, (t) => (!walk(t) && t < 8.5 || t > 9.5 ? 1 : 0.001), 30));
  }
  tracks.push(track("car_move", "position", DUR, (t) => [carX(t), 0, -0.7], 30));
  const walkZ = (t) => -2.0 + 4.0 * (t < 5.3 ? 0 : t < 8 ? smooth((t - 5.3) / 2.7) : 1);
  tracks.push(track("walker", "position", DUR, (t) => [-0.3, Math.abs(walkZ(t)) > 1.5 ? 0.15 : 0.04, walkZ(t)], 30));
  const sg = node("sense", life);
  tracks.push(...arrowStream("loop_s", sg, [[-2.4, 0.08, -0.7], [-2.4, 0.08, -2.2], [2.8, 0.3, -2.2]], 3, 1, DUR, sig, 0.06));
  tracks.push(...arrowStream("btn_s", sg, [[-1.6, 1.0, -1.7], [-1.6, 0.2, -2.3], [2.6, 0.5, -2.3]], 3, 1, DUR, sig, 0.06));
  tracks.push(track("sense", "scale", DUR, (t) => (t > 1 && t < 3 ? 1 : 0), 30));
  const bp = node("beeps", life);
  for (let k = 0; k < 2; k++) {
    const r = node(`beep_${k}`, bp, -1.6, 1.0, -1.55);
    ring(r, 0.15, 0.01, beep, 0, 0, 0, "y", 14);
    tracks.push(track(`beep_${k}`, "scale", DUR, (t) => { const u = (t * 2 + k / 2) % 1; return [1 + u * 3, 1, 1 + u * 3]; }, 30));
  }
  tracks.push(track("beeps", "scale", DUR, (t) => ((t > 2 && t < 2.4) || walk(t) ? 1 : 0), 30));
  void car;
  return finish(scene, tracks);
}

export const TRAFFIC = def("traffic", "city", buildTraffic, ["road", "loop", "signals", "walk_signals", "button", "controller", "traffic"], { display: 4.4 });
