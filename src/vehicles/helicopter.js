// HELICOPTER: a small rescue helicopter. Units are metres; x forwards. A turbine engine drives a
// gearbox that turns the main rotor slowly and the tail rotor fast. The swashplate tilts the blades
// as they go round. How It Works (12 s): rotors spin up, air is pushed down (lime) and it lifts off;
// at 5.5 s the swashplate tilts, the whole rotor tips forward and it noses over to fly; it settles
// back down from 9.5 s. The tail rotor stops the body spinning the other way.
import { arrowStream, beam, box, cyl, node, person, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, pace, start, turns } from "../kit2.js";

const MAST = 2.25;
const ROT_R = 2.7;
const main = turns(30);
const tail = turns(150);
const lift = pace(2.2, 3.6, 9.4, 11.2);
const tilt = pace(5.5, 6.3, 8.6, 9.4);

function buildHelicopter() {
  const { scene, root, life, tracks } = start("helicopter");
  const M = mats({
    body: "#e0b040", body2: "#c8402e", dark: "#2b2b35", steel: "#8c959b", glass: ["#9ac8e8", { plain: true, glass: 0.5 }],
    blade: "#3a3834", engine: "#6a6f74", seat: "#3a3834", gear: "#b3b8bd",
  });
  const air = glowMat("#39FF14", 0.8);
  const fuel = glowMat("#ffb34a");

  // 1. SKIDS: two tubes it stands on, on curved legs that bend a little to soften landings.
  const sk = node("skids", root);
  for (const z of [-0.85, 0.85]) {
    box(sk, 2.6, 0.08, 0.08, M.steel, 0.1, 0.04, z);
    box(sk, 0.1, 0.08, 0.08, M.steel, 1.42, 0.1, z, 0, 0, 0.5);
    for (const x of [-0.5, 0.7]) beam(sk, [x, 0.05, z], [x, 0.6, z * 0.55], 0.06, M.steel);
  }
  // 2. CABIN: the shell with its big bubble of glass, seats and the pilot.
  const cb = node("cabin", root);
  box(cb, 2.4, 1.1, 1.5, M.body, -0.1, 1.15, 0);
  box(cb, 2.42, 0.14, 1.52, M.body2, -0.1, 0.85, 0);
  box(cb, 0.9, 1.0, 1.4, M.glass, 1.45, 1.2, 0);
  box(cb, 0.5, 0.7, 1.3, M.glass, 1.95, 1.05, 0);
  box(cb, 1.6, 0.06, 1.3, M.dark, 0.3, 0.66, 0);
  for (const z of [-0.35, 0.35]) box(cb, 0.5, 0.6, 0.5, M.seat, 0.9, 0.95, z);
  const pilot = person("pilot", cb, { sit: true, shirt: "#2f6e3a", h: 1.7, hat: "#E6E0D2" });
  pilot.position.set(0.8, 0.68, 0.35);
  pilot.rotation.y = Math.PI / 2;
  // The cyclic stick in front of the pilot: it tilts the swashplate.
  const stick = node("stick", cb, 1.25, 0.7, 0.35);
  box(stick, 0.04, 0.45, 0.04, M.dark, 0, 0.22, 0);

  // 3. ENGINE: a small gas turbine on the roof: air in the front, hot gas out the back.
  const en = node("engine", root);
  cyl(en, 0.28, 1.2, M.engine, -0.4, 1.95, 0, "x", 12);
  cyl(en, 0.3, 0.1, M.dark, 0.22, 1.95, 0, "x", 12);
  cyl(en, 0.2, 0.4, M.dark, -1.15, 1.95, 0, "x", 10, 0.26);
  // 4. GEARBOX: slows the turbine's 30,000 turns a minute down to about 400 for the rotor.
  const gb = node("gearbox", root);
  box(gb, 0.6, 0.45, 0.6, M.gear, 0.3, 2.0, 0);
  cyl(gb, 0.07, 1.1, M.steel, -1.2, 1.85, 0, "x", 8); // drive shaft to the tail
  // 5. SWASHPLATE: two rings on the mast; tilting the lower one tilts the blades as they turn.
  const sw = node("swashplate", root, 0.3, 2.3, 0);
  cyl(sw, 0.32, 0.06, M.steel, 0, 0, 0, "y", 14);
  const swTop = node("swash_top", sw, 0, 0.08, 0);
  cyl(swTop, 0.28, 0.05, M.gear, 0, 0, 0, "y", 14);
  for (const z of [-0.25, 0.25]) beam(sw, [0, -0.3, z], [0, -0.02, z], 0.03, M.dark);

  // 6. MAIN ROTOR: four long blades on the mast. Each blade is a thin wing: spun round, it pushes air down.
  const mr = node("main_rotor", root, 0.3, MAST, 0);
  const mrTilt = node("rotor_tilt", mr);
  const mrSpin = node("rotor_spin", mrTilt);
  cyl(mrSpin, 0.07, 0.5, M.steel, 0, -0.15, 0, "y", 8);
  cyl(mrSpin, 0.2, 0.12, M.dark, 0, 0.05, 0, "y", 10);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; const b = box(mrSpin, ROT_R, 0.04, 0.24, M.blade, Math.cos(a) * ROT_R / 2, 0.05, Math.sin(a) * ROT_R / 2, 0.06, -a, 0); b.rotation.order = "YXZ"; }

  // 7. TAIL BOOM AND ROTOR: a long boom with a small sideways rotor. The main rotor's turn would spin
  // the body the other way; the tail rotor pushes sideways to stop it.
  const tl = node("tail", root);
  beam(tl, [-1.3, 1.45, 0], [-5.2, 1.75, 0], 0.22, M.body, 0.3);
  box(tl, 0.5, 0.9, 0.08, M.body2, -5.0, 2.15, 0);
  box(tl, 0.9, 0.06, 0.6, M.body, -4.6, 1.7, 0);
  const tr = node("tail_rotor", tl, -5.15, 2.2, 0.12);
  for (let k = 0; k < 2; k++) box(tr, 0.08, 1.2, 0.03, M.blade, 0, 0, 0, 0, 0, (k / 2) * Math.PI);
  cyl(tr, 0.08, 0.08, M.dark, 0, 0, 0, "z", 8);
  // 8. FUEL TANK: under the floor, feeding the engine.
  const ft = node("fuel_tank", root);
  box(ft, 1.2, 0.3, 1.1, M.dark, -0.4, 0.45, 0);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("rotor_spin", "rotation", DUR, (t) => [0, main(t), 0], 60));
  tracks.push(track("tail_rotor", "rotation", DUR, (t) => [0, 0, tail(t)], 60));
  tracks.push(track("swash_top", "rotation", DUR, (t) => [0, main(t), 0], 30));
  // Stick forward, swashplate tilts, rotor tips forward, the whole helicopter noses over.
  tracks.push(track("stick", "rotation", DUR, (t) => [0, 0, -0.35 * tilt(t)], 30));
  tracks.push(track("swashplate", "rotation", DUR, (t) => [0, 0, -0.15 * tilt(t)], 30));
  tracks.push(track("rotor_tilt", "rotation", DUR, (t) => [0, 0, -0.08 * tilt(t)], 30));
  tracks.push(track("helicopter", "rotation", DUR, (t) => [0, 0, -0.12 * tilt(t)], 30));
  // Air pushed down through the rotor, faster as it spins up.
  const dn = node("down", life);
  for (const [x, z] of [[1.6, 1.4], [-1.2, -1.4], [1.4, -1.6], [-1.0, 1.6]]) tracks.push(...arrowStream(`air_${x}_${z}`, dn, [[x, MAST + 0.6, z], [x, 0.2, z]], 3, 1.2, DUR, air, 0.22));
  tracks.push(track("down", "scale", DUR, (t) => (go(t) > 0.3 ? 1 : 0), 30));
  const fu = node("fuelflow", life);
  tracks.push(...arrowStream("fuel", fu, [[-0.4, 0.62, 0.3], [-0.4, 1.7, 0.3], [0.2, 1.95, 0.3]], 3, 1.5, DUR, fuel, 0.12));
  tracks.push(track("fuelflow", "scale", DUR, (t) => (go(t) > 0.05 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const HELICOPTER = def("helicopter", "depot", buildHelicopter, ["skids", "cabin", "fuel_tank", "engine", "gearbox", "swashplate", "main_rotor", "tail"], {
  display: 4.6,
  float: (t) => 0.9 * lift(t),
  xray: ["cabin"],
  views: { explore: [1.2, 2.8, 5.6], how: [0.6, 2.6, 5.4], build: [7.5, 8.5, 10.5] },
});
