// WHEELCHAIR: a light manual wheelchair with its rider. Units are metres; the chair faces +x.
// How It Works (12 s): the rider pushes both hand rims, the big wheels roll and the small front
// casters trail behind their swivels; at 5.5 s one rim forwards and one back turns it on the spot,
// the casters swinging round; at 10 s the wheel locks press on the tyres to hold it still.
import { arrowStream, beam, box, cyl, node, person, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const R = 0.3;
const RX = -0.08; // rear axle x
const TW = 0.32; // half track
// Forwards roll (1-5 s), spin on the spot (5.5-9.5 s), lock at 10 s. Whole turns for the loop.
const roll = (t) => (t < 1 ? 0 : t < 5 ? smooth((t - 1) / 4) : 1) * TAU * 2;
const turnA = (t) => (t < 5.5 ? 0 : t < 9.5 ? smooth((t - 5.5) / 4) : 1) * TAU;
const lock = (t) => (t > 10 && t < 11.6 ? 1 : 0);

function buildWheelchair() {
  const { scene, root, life, tracks } = start("wheelchair");
  const M = mats({
    frame: "#2b2b35", tyre: "#1c1c22", rim: "#b3b8bd", push: "#9aa3a8", seat: "#3a60c0", cushion: "#2f6e9a", caster: "#3a3834",
    foot: "#5a5e66", brake: "#c8402e",
  });
  const push = glowMat("#39FF14");
  const spin = node("chair_turn", root);

  // 1. FRAME: a light rigid frame of aluminium tubes, folded at the front into the footrest.
  const fr = node("frame", spin);
  for (const s of [-1, 1]) {
    beam(fr, [RX, R, s * 0.22], [0.32, 0.42, s * 0.2], 0.03, M.frame);
    beam(fr, [0.32, 0.42, s * 0.2], [0.38, 0.12, s * 0.16], 0.03, M.frame);
    beam(fr, [RX - 0.02, 0.45, s * 0.22], [RX - 0.06, 0.95, s * 0.22], 0.03, M.frame);
  }
  box(fr, 0.03, 0.03, 0.44, M.frame, RX, 0.45, 0);
  // 2. WHEELS: big rear wheels on quick-release axles, tilted in a little at the top for stability.
  const wh = node("wheels", spin);
  for (const s of [-1, 1]) {
    const w = node(`wheel_${s > 0 ? "r" : "l"}`, wh, RX, R, s * TW);
    w.rotation.x = s * 0.06;
    ring(w, R - 0.015, 0.018, M.tyre, 0, 0, 0, "z", 28);
    ring(w, R - 0.035, 0.008, M.rim, 0, 0, 0, "z", 28);
    for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; box(w, R - 0.06, 0.004, 0.004, M.rim, Math.cos(a) * (R - 0.04) / 2, Math.sin(a) * (R - 0.04) / 2, 0, 0, 0, a); }
    cyl(w, 0.03, 0.06, M.rim, 0, 0, 0, "z", 10);
  }
  // 3. PUSH RIMS: smooth hoops fixed outside each wheel, to grip and push without touching the dirty tyre.
  const pr = node("push_rims", spin);
  for (const s of [-1, 1]) {
    const p = node(`rim_${s > 0 ? "r" : "l"}`, pr, RX, R, s * (TW + 0.035));
    ring(p, R - 0.04, 0.01, M.push, 0, 0, 0, "z", 24);
  }
  // 4. CASTERS: two small front wheels on swivels, so the chair can turn in its own length.
  const cs = node("casters", spin);
  for (const s of [-1, 1]) {
    const sw = node(`swivel_${s > 0 ? "r" : "l"}`, cs, 0.36, 0.13, s * 0.18);
    cyl(sw, 0.012, 0.06, M.frame, 0, 0.02, 0, "y", 6);
    const cw = node(`caster_${s > 0 ? "r" : "l"}`, sw, -0.04, -0.05, 0);
    cyl(cw, 0.06, 0.025, M.caster, 0, 0, 0, "z", 12);
  }
  // 5. SEAT AND BACKREST: a firm cushion and a back cut low, so the arms can swing freely.
  const st = node("seat", spin);
  box(st, 0.42, 0.06, 0.4, M.cushion, 0.1, 0.47, 0);
  box(st, 0.03, 0.32, 0.4, M.seat, RX - 0.05, 0.68, 0);
  // 6. FOOTREST: a plate the feet rest on.
  const ft = node("footrest", spin);
  box(ft, 0.12, 0.02, 0.32, M.foot, 0.4, 0.12, 0);
  // 7. WHEEL LOCKS AND ANTI-TIP BARS: levers that press on the tyres, and small wheels behind that stop it tipping back.
  const br = node("brakes", spin);
  for (const s of [-1, 1]) {
    const lv = node(`lock_${s > 0 ? "r" : "l"}`, br, RX + 0.28, 0.38, s * (TW - 0.06));
    box(lv, 0.02, 0.12, 0.02, M.brake, 0, 0.06, 0);
    beam(br, [RX - 0.05, 0.3, s * 0.2], [RX - 0.32, 0.08, s * 0.2], 0.02, M.frame);
    cyl(br, 0.025, 0.02, M.caster, RX - 0.33, 0.06, s * 0.2, "z", 8);
  }
  // 8. RIDER.
  const rd = node("rider", spin);
  const p = person("person", rd, { sit: true, shirt: "#c8402e", h: 1.65 });
  p.position.set(0.05, 0.45, 0);
  p.rotation.y = Math.PI / 2;

  // ---------------------------------------------------------------- How It Works
  // Roll forwards (both wheels the same way), then spin (opposite ways).
  tracks.push(track("wheel_r", "rotation", DUR, (t) => [0.06, 0, -roll(t) - turnA(t) * 2], 30));
  tracks.push(track("wheel_l", "rotation", DUR, (t) => [-0.06, 0, -roll(t) + turnA(t) * 2], 30));
  tracks.push(track("rim_r", "rotation", DUR, (t) => [0, 0, -roll(t) - turnA(t) * 2], 30));
  tracks.push(track("rim_l", "rotation", DUR, (t) => [0, 0, -roll(t) + turnA(t) * 2], 30));
  tracks.push(track("chair_turn", "rotation", DUR, (t) => [0, turnA(t), 0], 30));
  for (const s of ["r", "l"]) {
    tracks.push(track(`swivel_${s}`, "rotation", DUR, (t) => [0, t > 5.6 && t < 9.4 ? (s === "r" ? 1.3 : -1.3) : 0, 0], 30));
    tracks.push(track(`caster_${s}`, "rotation", DUR, (t) => [0, 0, -roll(t) * 4.5], 30));
    tracks.push(track(`lock_${s}`, "rotation", DUR, (t) => [0, 0, -0.5 * lock(t)], 30));
  }
  const pw = node("push", life);
  for (const s of [-1, 1]) tracks.push(...arrowStream(`hand${s}`, pw, [[RX - 0.05, R + 0.28, s * (TW + 0.06)], [RX + 0.2, R + 0.18, s * (TW + 0.06)]], 2, 0.8, DUR, push, 0.04));
  tracks.push(track("push", "scale", DUR, (t) => (t > 1 && t < 9.4 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const WHEELCHAIR = def("wheelchair", "access", buildWheelchair, ["frame", "wheels", "push_rims", "casters", "seat", "footrest", "brakes", "rider"], { display: 3.4 });
