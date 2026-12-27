// BOAT: a small river boat with an outboard motor, like the ones that carry people and goods on
// rivers everywhere. Units are metres; x forwards. The hull floats because it pushes aside its own
// weight in water. How It Works (12 s): the water pushes up on the hull (blue arrows); the outboard
// starts, its propeller throws water backwards (lime) and the boat moves forwards; at 6 s the
// tiller turns the motor and the rudder-like push swings the bow; it slows from 9.5 s.
import { arrowStream, beam, box, cyl, node, person, prism, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, pace, start, turns } from "../kit2.js";

const L = 5.2;
const prop = turns(60);
const steer = pace(5.8, 6.4, 7.6, 8.2);

function buildBoat() {
  const { scene, root, life, tracks } = start("boat");
  const M = mats({
    hull: ["#2f6fb0", { noise: 5, line: "#24578a", every: 4 }], white: "#E6E0D2", wood: ["#9a6a3e", { noise: 7, line: "#86592f", every: 3 }],
    dark: "#2b2b35", steel: "#8c959b", motor: "#3a3834", red: "#c8402e", yellow: "#e0b040", tank: "#c8402e",
  });
  const push = glowMat("#39FF14", 0.85);
  const up = glowMat("#7ac0e8", 0.85);

  // 1. HULL: a pointed shell, wide and shallow, sealed so water can't get in.
  const hl = node("hull", root);
  for (const s of [-1, 1]) {
    prism(hl, [[-L / 2, 0.2], [L / 2 - 0.6, 0.15], [L / 2, 0.85], [-L / 2, 0.85]], 0.06, M.hull, 0, 0, s * 0.95);
    beam(hl, [L / 2 - 0.6, 0.15, s * 0.95], [L / 2 + 0.2, 0.85, 0], 0.06, M.hull, 0.6);
  }
  box(hl, L - 0.6, 0.08, 1.9, M.hull, -0.3, 0.17, 0);
  box(hl, 0.08, 0.7, 1.9, M.hull, -L / 2, 0.5, 0); // transom, where the motor clamps
  box(hl, L - 0.4, 0.05, 0.1, M.white, -0.1, 0.87, 0.97);
  box(hl, L - 0.4, 0.05, 0.1, M.white, -0.1, 0.87, -0.97);
  // 2. KEEL: a fin along the bottom that stops it sliding sideways.
  const kl = node("keel", root);
  box(kl, L - 1.2, 0.2, 0.06, M.dark, 0, 0.06, 0);
  // 3. DECK AND SEATS: planks across the boat, which also brace the hull.
  const dk = node("deck", root);
  for (let k = 0; k < 8; k++) box(dk, 0.22, 0.04, 1.86, M.wood, -2.0 + k * 0.5, 0.26, 0);
  for (const x of [-1.2, 0.4, 1.5]) box(dk, 0.32, 0.06, 1.86, M.wood, x, 0.62, 0);
  // 4. OUTBOARD MOTOR: an engine on a long leg; a shaft inside turns the propeller under water.
  const ob = node("outboard", root);
  const sw = node("motor_swing", ob, -L / 2 - 0.12, 0.8, 0);
  box(sw, 0.5, 0.45, 0.35, M.motor, -0.08, 0.2, 0);
  box(sw, 0.5, 0.06, 0.36, M.red, -0.08, 0.42, 0);
  box(sw, 0.14, 1.0, 0.1, M.motor, -0.05, -0.45, 0);
  box(sw, 0.3, 0.08, 0.04, M.motor, -0.1, -0.95, 0); // anti-cavitation plate
  const pr = node("propeller", sw, -0.18, -0.95, 0);
  cyl(pr, 0.04, 0.12, M.steel, 0, 0, 0, "x", 8);
  for (let k = 0; k < 3; k++) { const b = box(pr, 0.03, 0.2, 0.09, M.steel, 0, Math.cos((k / 3) * TAU) * 0.1, Math.sin((k / 3) * TAU) * 0.1); b.rotation.set((k / 3) * TAU, 0.4, 0); }
  // 5. TILLER: the handle that swings the whole motor to steer, with the throttle grip on its end.
  const tl = node("tiller", sw, 0.35, 0.3, 0);
  box(tl, 0.6, 0.05, 0.05, M.dark, 0, 0, 0);
  box(tl, 0.12, 0.06, 0.06, M.yellow, 0.3, 0, 0);
  // 6. FUEL TANK: a red tank with a hose to the motor.
  const ft = node("fuel_tank", root);
  box(ft, 0.45, 0.3, 0.32, M.tank, -1.9, 0.43, -0.55);
  cyl(ft, 0.03, 0.06, M.dark, -1.9, 0.6, -0.55, "y", 6);
  // 7. CREW AND CARGO: a boatman at the tiller and sacks of goods.
  const cr = node("crew", root);
  const bm = person("boatman", cr, { sit: true, shirt: "#e0b040", h: 1.7 });
  bm.position.set(-1.65, 0.62, 0.35);
  bm.rotation.y = Math.PI / 2;
  for (let k = 0; k < 3; k++) cyl(cr, 0.2, 0.35, M.white, 0.6 + k * 0.35, 0.45, -0.3 + (k % 2) * 0.5, "y", 8, 0.15);
  // 8. LIFE JACKETS AND BAILER: safety kit on board.
  const sf = node("safety", root);
  for (let k = 0; k < 2; k++) box(sf, 0.3, 0.08, 0.36, glowMat("#ff7a1a"), 1.5, 0.68 + k * 0.08, 0.5);
  cyl(sf, 0.1, 0.12, M.yellow, 1.2, 0.34, -0.6, "y", 8);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("propeller", "rotation", DUR, (t) => [prop(t), 0, 0], 60));
  tracks.push(track("motor_swing", "rotation", DUR, (t) => [0, 0.35 * steer(t), 0], 30));
  tracks.push(track("boat", "rotation", DUR, (t) => [0, -0.12 * steer(t), 0.02 * Math.sin(t * 1.3)], 30));
  const pw = node("wash", life);
  for (const z of [-0.12, 0.12]) tracks.push(...arrowStream(`wash${z}`, pw, [[-L / 2 - 0.4, -0.15, z], [-L / 2 - 2.0, -0.15, z]], 3, 0.8, DUR, push, 0.14));
  tracks.push(track("wash", "scale", DUR, (t) => (go(t) > 0.15 ? 1 : 0), 30));
  const fl = node("float", life);
  for (const x of [-1.6, 0, 1.4]) for (const z of [-0.6, 0.6]) tracks.push(...arrowStream(`up${x}${z}`, fl, [[x, -0.15, z], [x, 0.35, z]], 1, 2, DUR, up, 0.14));
  return finish(scene, tracks);
}

export const BOAT = def("boat", "depot", buildBoat, ["hull", "keel", "deck", "outboard", "tiller", "fuel_tank", "crew", "safety"], {
  display: 4.4,
  travel: (t) => prop(t) * 0.05,
  heading: "x",
  float: (t) => Math.sin(t * 1.6) * 0.04,
  views: { explore: [1, 2.4, 5.2], how: [0.4, 2, 4.8], build: [7.5, 8.5, 10.5] },
});
