// PYROLYSIS REACTOR: a small plant that turns waste plastic into oil, gas and char by heating it
// with no air, so it can't burn: the long molecules just crack into shorter ones. Built in its real
// order: the steel frame, the feed hopper of shredded plastic, the screw feeder, the reactor drum
// (its jacket cut away at the front), the burners under it, the condenser (a tube of cooling water
// round the vapour pipe), the oil tank, the gas line back to the burners, and the char bin.
// Units are metres; +z is the front, the flow runs left to right.
// How It Works (24 s loop): chips drop from the hopper and the screw pushes them into the drum,
// which turns slowly. The burners heat it to about 450 °C and it glows; the plastic melts and
// cracks into hot vapour (yellow), which rises out of the drum into the condenser. Cooling water
// (blue) flows the other way round it; the vapour turns to drops of oil (amber) that fill the
// tank. The gas that won't turn to liquid (grey) goes back to the burners and is burned to heat the
// drum, so the plant heats itself. What's left, black char, drops out the far end into the bin.
import * as THREE from "three";
import { TAU, spin } from "../power/pk.js";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";

const DUR = 24;
const RX0 = -1.0; // drum, left end
const RX1 = 0.9; // drum, right end
const RY = 1.1; // drum axis height
const RR = 0.38; // drum radius
const HX = -2.0; // hopper
const CNX = 1.55; // condenser x
const drumTurn = spin(0, 2, 22, 24, 3, DUR);

export function buildPyrolysis() {
  const scene = new THREE.Group();
  const root = node("pyrolysis", scene);
  const M = {
    frame: mat("#4f6a52", { noise: 4 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    shell: mat("#7a7f84", { noise: 5 }),
    insul: mat("#c8b890", { noise: 6 }),
    inside: mat("#4a3a30", { noise: 5 }),
    flakeA: mat("#9ad0e8", { noise: 3 }),
    flakeB: mat("#E6E0D2", { noise: 3 }),
    flakeC: mat("#8ac8a0", { noise: 3 }),
    bale: mat("#a8d0e0", { noise: 6, line: "#7aa8c0", every: 3 }),
    strap: mat("#2b2b35", { plain: true }),
    tank: mat("#d8d4ca", { noise: 4 }),
    water: mat("#3a8ac8", { noise: 3 }),
    oilTank: mat("#b06a2a", { noise: 4 }),
    char: mat("#1c1c22", { noise: 4 }),
    yellow: mat("#e0b040", { noise: 3 }),
    floor: mat("#5d6266", { noise: 5 }),
    glow: mat("#ff7a2a", { plain: true, glow: "#ff5a1a", glass: 0.2 }),
    flame: mat("#ffb34a", { plain: true, glow: "#ff8a1a" }),
    vapour: mat("#ffe066", { plain: true, glow: "#ffcc33" }),
    oil: mat("#d08a2a", { plain: true, glow: "#c86a10" }),
    gas: mat("#b8bcc0", { plain: true, glow: "#8a9098" }),
    cool: mat("#6ad0ff", { plain: true, glow: "#3ab0ff" }),
    chip: mat("#9ad0e8", { plain: true, glow: "#3a6a8a" }),
    blackChip: mat("#2b2b35", { plain: true }),
  };

  // 1. FRAME: a steel skid that holds everything at the right heights.
  const fr = node("frame", root);
  span(fr, [-2.6, -0.02, -0.75], [2.3, 0.0, 0.75], M.floor);
  span(fr, [-1.2, 0.0, -0.5], [1.1, 0.12, 0.5], M.frame);
  for (const x of [-0.9, 0.8]) for (const z of [-0.4, 0.4]) span(fr, [x - 0.05, 0.12, z - 0.05], [x + 0.05, RY - RR - 0.1, z + 0.05], M.frame);
  for (const x of [-0.9, 0.8]) span(fr, [x - 0.06, RY - RR - 0.12, -0.45], [x + 0.06, RY - RR - 0.04, 0.45], M.frame);
  merge(fr);

  // 2. HOPPER: a funnel full of shredded plastic: bottles, bags and tubs, cleaned and chopped.
  const hp = node("hopper", root);
  for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) span(hp, [HX + x - 0.04, 0, z - 0.04], [HX + x + 0.04, 1.6, z + 0.04], M.frame);
  const fun = new THREE.Group();
  fun.position.set(HX, 1.6, 0);
  hp.add(fun);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.14, 0.7, 4, 1, true), M.steel);
  funnel.position.y = 0.35;
  funnel.rotation.y = Math.PI / 4;
  fun.add(funnel);
  const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.13, 0.68, 4, 1, true), M.dark);
  fin.position.y = 0.35;
  fin.rotation.y = Math.PI / 4;
  fin.material = M.dark;
  fun.add(fin);
  merge(hp);
  // The hopper is filled level with clean flakes of shredded bottles: clear blue, white and green.
  const pile = node("hopper_pile", hp);
  const FL = [M.flakeA, M.flakeB, M.flakeC];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) box(pile, 0.095, 0.03, 0.095, FL[(i * 2 + j) % 3], HX - 0.25 + i * 0.1, 2.16, -0.25 + j * 0.1);
  merge(pile);
  // Beside it, a bale of crushed bottles waiting to be shredded, tied with two straps.
  const bale = node("hopper_bale", hp);
  span(bale, [HX - 0.3, 0.0, 0.42], [HX + 0.3, 0.5, 0.74], M.bale);
  for (const x of [HX - 0.15, HX + 0.15]) span(bale, [x - 0.02, -0.005, 0.415], [x + 0.02, 0.505, 0.745], M.strap);
  merge(bale);

  // 3. FEEDER: a screw in a tube that pushes the chips into the drum, and an airlock so no air gets
  // in with them (air would make the plastic burn instead of crack).
  const fe = node("feeder", root);
  span(fe, [HX - 0.18, 1.42, -0.18], [HX + 0.18, 1.62, 0.18], M.dark); // airlock
  const tubeA = [HX, 1.32, 0];
  const tubeB = [RX0 + 0.05, RY + 0.08, 0];
  pipe(fe, [tubeA, tubeB], 0.13, M.steel, 8);
  cyl(fe, 0.16, 0.25, M.dark, HX - 0.15, 1.32, 0, "x", 10); // motor
  merge(fe);
  const axis = node("screw_axis", fe, ...tubeA);
  const dir = new THREE.Vector3(...tubeB).sub(new THREE.Vector3(...tubeA));
  const L = dir.length();
  axis.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
  const scr = node("screw", axis);
  for (let k = 0; k < 9; k++) box(scr, 0.02, 0.2, 0.05, M.yellow, 0.1 + k * (L - 0.2) / 8, 0, 0, k * 0.7, 0, 0);
  merge(scr);

  // 4. REACTOR: a steel drum that turns slowly so the plastic tumbles and heats evenly, inside a
  // thick insulated jacket (cut away at the front).
  const rc = node("reactor", root);
  const jacket = new THREE.Group();
  jacket.rotation.z = -Math.PI / 2;
  rc.add(jacket);
  const jProfile = [[RR + 0.16, RX0], [RR + 0.16, RX1]];
  jacket.add(new THREE.Mesh(new THREE.LatheGeometry(jProfile.map(([r, y]) => new THREE.Vector2(r, y)), 14, 0.9, TAU - 1.8), M.insul));
  jacket.add(new THREE.Mesh(new THREE.LatheGeometry([...jProfile].reverse().map(([r, y]) => new THREE.Vector2(r, y)), 14, 0.9, TAU - 1.8), M.insul));
  jacket.position.y = RY;
  for (const x of [RX0, RX1]) cyl(rc, RR + 0.17, 0.06, M.shell, x, RY, 0, "x", 14);
  pipe(rc, [[0.55, RY + RR + 0.1, 0], [0.55, RY + RR + 0.45, 0]], 0.09, M.steel, 8); // vapour outlet
  merge(rc);
  const drum = node("drum", rc, 0, RY, 0);
  cyl(drum, RR, RX1 - RX0 - 0.1, M.shell, (RX0 + RX1) / 2, 0, 0, "x", 14);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    box(drum, RX1 - RX0 - 0.2, 0.03, 0.06, M.dark, (RX0 + RX1) / 2, Math.cos(a) * (RR + 0.01), Math.sin(a) * (RR + 0.01), a, 0, 0);
  }
  merge(drum);

  // 5. BURNERS: a row of gas burners under the drum, fed by the plant's own gas.
  const bu = node("burners", root);
  for (let k = 0; k < 4; k++) {
    const x = RX0 + 0.3 + k * 0.45;
    cyl(bu, 0.08, 0.1, M.dark, x, RY - RR - 0.3, 0, "y", 8);
  }
  pipe(bu, [[RX0 + 0.2, RY - RR - 0.36, 0.1], [RX1 - 0.1, RY - RR - 0.36, 0.1]], 0.035, M.yellow, 5);
  merge(bu);

  // 6. CONDENSER: the vapour pipe runs down through a jacket of cooling water. The water carries
  // the heat away, so the vapour cools and turns to liquid oil.
  const cn = node("condenser", root);
  pipe(cn, [[0.55, RY + RR + 0.45, 0], [0.75, RY + RR + 0.6, 0], [CNX, RY + RR + 0.6, 0]], 0.08, M.steel, 8);
  cyl(cn, 0.2, 1.3, M.water, CNX, 1.55, 0, "y", 10);
  for (const y of [0.92, 2.18]) cyl(cn, 0.23, 0.05, M.steel, CNX, y, 0, "y", 10);
  pipe(cn, [[CNX + 0.2, 1.0, 0], [CNX + 0.5, 1.0, 0.2], [CNX + 0.6, 0, 0.3]], 0.04, M.water, 5); // water in
  pipe(cn, [[CNX + 0.2, 2.1, 0], [CNX + 0.5, 2.1, -0.2], [CNX + 0.6, 0, -0.3]], 0.04, M.water, 5); // water out
  for (const z of [-0.15, 0.15]) span(cn, [CNX - 0.18, 0, z - 0.03], [CNX - 0.12, 0.92, z + 0.03], M.frame);
  merge(cn);

  // 7. OIL TANK: catches the oil dripping out of the condenser. Oil from plastic can be refined
  // into fuel or made back into new plastic.
  const ot = node("oiltank", root);
  pipe(ot, [[CNX, 0.92, 0], [CNX, 0.75, 0]], 0.04, M.steel, 5);
  cyl(ot, 0.3, 0.55, M.oilTank, CNX, 0.3, 0.0, "y", 12);
  cyl(ot, 0.31, 0.04, M.steel, CNX, 0.58, 0, "y", 12);
  box(ot, 0.05, 0.4, 0.02, M.dark, CNX + 0.08, 0.32, 0.3);
  merge(ot);

  // 8. GAS LINE: the gas that won't turn to oil (like methane) is piped from the top of the tank
  // back under the drum, to the burners.
  const gl = node("gasline", root);
  const gasPts = [[CNX - 0.2, 0.55, -0.15], [CNX - 0.4, 0.4, -0.35], [0.0, 0.4, -0.35], [RX0 + 0.2, 0.4, 0.1], [RX0 + 0.2, RY - RR - 0.36, 0.1]];
  pipe(gl, gasPts, 0.035, M.yellow, 5);
  cyl(gl, 0.06, 0.12, M.dark, 0.0, 0.4, -0.35, "x", 8); // flame arrester
  merge(gl);

  // 9. CHAR BIN: the black solid left behind (mostly carbon) drops out of the far end. It can be
  // used like charcoal or to make carbon black for tyres and ink.
  const cb = node("charbin", root);
  pipe(cb, [[RX1 + 0.05, RY - 0.1, 0.25], [RX1 + 0.2, RY - 0.4, 0.4]], 0.08, M.steel, 6);
  span(cb, [RX1 - 0.05, 0.0, 0.25], [RX1 + 0.45, 0.4, 0.65], M.dark);
  span(cb, [RX1 - 0.02, 0.4, 0.28], [RX1 + 0.42, 0.42, 0.62], M.char);
  merge(cb);

  // CREW: an operator loads the hopper and watches the drum's temperature.
  const cw = node("crew", root);
  const lead = worker("pyro_op", cw, HX + 0.7, 1.0, Math.PI * 0.9, { skin: 1, shirt: "#5a5f64", tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0, side: -1 }));
  // The drum turns and the screw turns.
  tracks.push(track("drum", "rotation", DUR, (t) => [drumTurn(t), 0, 0], 30));
  tracks.push(track("screw", "rotation", DUR, (t) => [drumTurn(t) * 4, 0, 0], 30));
  // The drum glows hot inside the cutaway.
  const gw = node("drum_glow", life, (RX0 + RX1) / 2, RY, 0);
  cyl(gw, RR + 0.02, RX1 - RX0 - 0.12, M.glow, 0, 0, 0, "x", 14);
  tracks.push(track("drum_glow", "scale", DUR, (t) => { const k = Math.min(1, t / 3) * Math.min(1, (DUR - t) / 1.5); return [1, 0.2 + 0.8 * k, 0.2 + 0.8 * k]; }, 30));
  // Burner flames, flickering.
  const fl = node("flames", life);
  for (let k = 0; k < 4; k++) {
    const f = node(`flame_${k}`, fl, RX0 + 0.3 + k * 0.45, RY - RR - 0.2, 0);
    cyl(f, 0.07, 0.18, M.flame, 0, 0, 0, "y", 6, 0.01);
    tracks.push(track(`flame_${k}`, "scale", DUR, (t) => { const s = 0.8 + 0.3 * Math.sin(t * 13 + k * 2); return [1, s, 1]; }, 30));
  }
  // Chips: from the hopper down the screw and into the drum.
  tracks.push(...arrowStream("chip", node("chips", life), [[HX, 2.0, 0], [HX, 1.35, 0], tubeB, [RX0 + 0.3, RY - 0.1, 0]], 5, 4, DUR, M.chip, 0.12));
  // Vapour up and over to the condenser, oil drops into the tank, cooling water up the jacket.
  tracks.push(...arrowStream("vap", node("vapour", life), [[0.2, RY, 0], [0.55, RY + RR + 0.1, 0], [0.55, RY + RR + 0.45, 0], [0.75, RY + RR + 0.6, 0], [CNX, RY + RR + 0.6, 0], [CNX, 1.9, 0]], 6, 3, DUR, M.vapour, 0.12));
  tracks.push(...arrowStream("oil", node("oil", life), [[CNX, 1.5, 0.22], [CNX, 0.95, 0.22], [CNX, 0.6, 0.15]], 3, 2, DUR, M.oil, 0.1));
  tracks.push(...arrowStream("cw", node("coolwater", life), [[CNX + 0.6, 0.1, 0.3], [CNX + 0.5, 1.0, 0.2], [CNX + 0.23, 1.0, 0.0], [CNX + 0.23, 2.1, 0.0], [CNX + 0.5, 2.1, -0.2], [CNX + 0.6, 0.1, -0.3]], 6, 4, DUR, M.cool, 0.1));
  // Gas back to the burners.
  tracks.push(...arrowStream("gas", node("gas", life), gasPts.map(([x, y, z]) => [x, y, z + 0.08]), 5, 4, DUR, M.gas, 0.1));
  // Char tumbles out into the bin.
  tracks.push(...arrowStream("charc", node("char_out", life), [[RX1 - 0.1, RY - 0.2, 0.15], [RX1 + 0.2, RY - 0.4, 0.4], [RX1 + 0.2, 0.45, 0.45]], 2, 4, DUR, M.blackChip, 0.1));
  // The oil level rises during the loop.
  const lvl = node("oil_level", life, CNX + 0.08, 0.14, 0.31);
  box(lvl, 0.03, 0.04, 0.02, M.oil, 0, 0.02, 0);
  tracks.push(track("oil_level", "scale", DUR, (t) => [1, 1 + 8 * (t / DUR), 1], 15));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const PYROLYSIS = {
  id: "pyrolysis",
  world: "chem",
  build: buildPyrolysis,
  clip: "how_it_works",
  available: true,
  display: 4.6,
  views: { explore: [0.2, 2.6, 5.6], how: [0.0, 2.3, 4.6], build: [7, 8, 10] },
  parts: ["frame", "hopper", "feeder", "reactor", "burners", "condenser", "oiltank", "gasline", "charbin"],
  steps: [["frame"], ["reactor"], ["burners"], ["hopper"], ["feeder"], ["condenser"], ["oiltank"], ["gasline"], ["charbin"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
};
