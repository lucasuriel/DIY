// AIR CONDITIONER: a split system, an indoor unit on the wall and an outdoor unit outside, joined
// by two copper pipes. Units are metres; the wall is at z = 0, indoors is +z. It doesn't make cold:
// it carries heat out. How It Works (12 s): the compressor squeezes the refrigerant gas hot (red),
// the outdoor coil and fan throw that heat outside, the expansion valve lets it spread and go very
// cold (blue), and the indoor coil soaks heat out of the room air the indoor fan blows across it.
import { arrowStream, box, cyl, node, pipe, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const fanOut = turns(30);
const fanIn = turns(18);
const comp = turns(60);

function buildAircon() {
  const { scene, root, life, tracks } = start("aircon");
  const M = mats({
    unit: "#E6E0D2", dark: "#2b2b35", steel: "#9aa3a8", copper: "#c27a3a", fin: "#b3b8bd", wall: ["#c9bfa8", { noise: 5, line: "#b8ae98", every: 8 }],
    comp: "#3a3834", foam: "#1c1c22", green: "#39FF14", louver: "#d8d4ca",
  });
  const hot = glowMat("#ff5a2a");
  const cold = glowMat("#4ab0ff");
  const warmAir = glowMat("#ffb34a", 0.8);
  const coolAir = glowMat("#9ad8ff", 0.8);

  // 1. WALL: the outside wall of the house, with the hole the pipes go through.
  const wl = node("wall", root);
  box(wl, 0.12, 2.3, 2.6, M.wall, 0, 1.15, -0.05, 0, Math.PI / 2, 0);
  // 2. OUTDOOR UNIT: a box with a big fan, outside (-z) on the ground.
  const ou = node("outdoor_unit", root);
  box(ou, 0.9, 0.7, 0.35, M.unit, -0.6, 0.4, -0.45);
  cyl(ou, 0.26, 0.02, M.dark, -0.7, 0.42, -0.27, "z", 18);
  const fo = node("fan_out", ou, -0.7, 0.42, -0.25);
  for (let k = 0; k < 3; k++) box(fo, 0.42, 0.06, 0.01, M.steel, 0, 0, 0, 0, 0, (k / 3) * Math.PI);
  // 3. COMPRESSOR: the pump in the outdoor unit that squeezes the refrigerant gas, making it hot.
  const cp = node("compressor", root);
  cyl(cp, 0.09, 0.26, M.comp, -0.26, 0.3, -0.48, "y", 12);
  const crank = node("comp_spin", cp, -0.26, 0.46, -0.48);
  box(crank, 0.12, 0.02, 0.02, M.steel, 0, 0, 0);
  // 4. CONDENSER COIL: a long zigzag of pipe with thin fins behind the outdoor fan, where the heat leaves.
  const cd = node("condenser", root);
  for (let k = 0; k < 8; k++) box(cd, 0.8, 0.02, 0.02, M.copper, -0.6, 0.12 + k * 0.08, -0.6);
  for (let k = 0; k < 20; k++) box(cd, 0.005, 0.62, 0.05, M.fin, -0.98 + k * 0.04, 0.4, -0.6);
  // 5. PIPES: two insulated copper pipes through the wall: one carries cold liquid in, one gas back out.
  const pp = node("pipes", root);
  pipe(pp, [[-0.26, 0.45, -0.4], [-0.15, 0.9, -0.3], [-0.1, 1.85, -0.15], [0.15, 1.85, 0.15]], 0.025, M.foam);
  pipe(pp, [[-0.4, 0.3, -0.3], [-0.2, 0.9, -0.22], [-0.15, 1.78, -0.15], [0.15, 1.78, 0.18]], 0.02, M.copper);
  // 6. EXPANSION VALVE: a narrow gap the refrigerant squeezes through; on the other side it spreads out and goes very cold.
  const ev = node("expansion_valve", root);
  cyl(ev, 0.03, 0.08, M.copper, -0.2, 0.85, -0.25, "y", 8);
  box(ev, 0.05, 0.03, 0.05, M.dark, -0.2, 0.9, -0.25);
  // 7. INDOOR UNIT: the long box high on the wall, with the evaporator coil and a long drum fan.
  const iu = node("indoor_unit", root);
  box(iu, 1.0, 0.3, 0.24, M.unit, 0.6, 1.95, 0.25);
  for (let k = 0; k < 10; k++) box(iu, 0.02, 0.24, 0.12, M.fin, 0.15 + k * 0.1, 1.98, 0.2);
  for (let k = 0; k < 3; k++) box(iu, 0.9, 0.02, 0.02, M.copper, 0.6, 1.9 + k * 0.06, 0.2);
  const fi = node("fan_in", iu, 0.6, 1.86, 0.3);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; box(fi, 0.9, 0.012, 0.03, M.dark, 0, Math.cos(a) * 0.04, Math.sin(a) * 0.04, a, 0, 0); }
  const lv = node("louver", iu, 0.6, 1.8, 0.37);
  box(lv, 0.9, 0.01, 0.06, M.louver, 0, 0, 0);
  box(iu, 0.05, 0.02, 0.005, glowMat("#39FF14"), 1.0, 2.0, 0.375);
  // 8. THERMOSTAT: the remote control that sets the temperature you want.
  const th = node("thermostat", root);
  box(th, 0.06, 0.12, 0.02, M.unit, 1.3, 1.3, 0.12);
  box(th, 0.04, 0.03, 0.005, glowMat("#39FF14"), 1.3, 1.34, 0.13);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("fan_out", "rotation", DUR, (t) => [0, 0, fanOut(t)], 60));
  tracks.push(track("fan_in", "rotation", DUR, (t) => [fanIn(t), 0, 0], 60));
  tracks.push(track("comp_spin", "rotation", DUR, (t) => [0, comp(t), 0], 60));
  tracks.push(track("louver", "rotation", DUR, (t) => [0.4 + 0.25 * Math.sin(t * 0.8), 0, 0], 30));
  const loop = node("refrigerant", life);
  tracks.push(...arrowStream("hotgas", loop, [[-0.26, 0.5, -0.48], [-0.26, 0.86, -0.62], [-0.98, 0.7, -0.62], [-0.2, 0.15, -0.62], [-0.2, 0.8, -0.27]], 5, 2.5, DUR, hot, 0.05));
  tracks.push(...arrowStream("coldliq", loop, [[-0.2, 0.9, -0.25], [-0.15, 1.78, -0.12], [0.15, 1.78, 0.14], [1.05, 1.92, 0.14]], 4, 2, DUR, cold, 0.05));
  tracks.push(...arrowStream("backgas", loop, [[1.05, 2.04, 0.14], [0.15, 1.88, 0.12], [-0.1, 1.88, -0.12], [-0.26, 0.5, -0.4]], 4, 2.5, DUR, cold, 0.04));
  tracks.push(track("refrigerant", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  const air = node("air", life);
  for (const x of [0.3, 0.6, 0.9]) {
    tracks.push(...arrowStream(`room${x}`, air, [[x, 2.2, 0.5], [x, 2.1, 0.32]], 1, 1, DUR, warmAir, 0.06));
    tracks.push(...arrowStream(`cool${x}`, air, [[x, 1.78, 0.4], [x, 1.4, 0.9]], 2, 1.2, DUR, coolAir, 0.07));
  }
  for (const y of [0.25, 0.55]) tracks.push(...arrowStream(`out${y}`, air, [[-0.7, y, -0.2], [-0.7, y, 0.3]].map(([x, yy, z]) => [x, yy, -z - 0.5]), 2, 1, DUR, warmAir, 0.07));
  tracks.push(track("air", "scale", DUR, (t) => (go(t) > 0.3 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const AIRCON = def("aircon", "home", buildAircon, ["wall", "outdoor_unit", "compressor", "condenser", "pipes", "expansion_valve", "indoor_unit", "thermostat"], {
  display: 3.6,
  xray: ["wall", "outdoor_unit", "indoor_unit"],
  views: { explore: [5.8, 2.9, 1.6], how: [5.6, 2.6, 1.2], build: [6.5, 8.5, 10.5] },
});
