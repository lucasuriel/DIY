// HYDROGEN ELECTROLYZER: splits water into hydrogen and oxygen with electricity, so sun and wind
// power can be stored as a fuel. Built in its real order: the skid, the water tank, the purifier
// (water must be very pure), the power unit (it turns the alternating current from a solar farm
// into the steady direct current the cells need), the stack of cells, the two gas separators, the
// dryer, the hydrogen storage tank and the oxygen vent. Units are metres; +z is the front.
// How It Works (24 s loop): pure water is pumped into the stack. Current (yellow) flows from the
// power unit into one end of the stack and out of the other, through every cell. In each cell a
// thin membrane sits between two electrodes: at one, water splits into oxygen (red bubbles); at
// the other, hydrogen (cyan bubbles), twice as many, because water is H2O: two hydrogens for
// every oxygen. The bubbles ride the water up to the separators, which let the gas out the top
// and send the water back. Hydrogen is dried and stored (the gauge climbs); oxygen goes up the
// vent, or can be sold to hospitals.
import * as THREE from "three";
import { TAU } from "../power/pk.js";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";

const DUR = 24;
const SY = 0.95; // stack axis height
const SX0 = -0.75;
const SX1 = 0.55;
const NC = 10; // cells
const cellX = (k) => SX0 + 0.18 + k * ((SX1 - SX0 - 0.36) / (NC - 1));

export function buildElectrolyzer() {
  const scene = new THREE.Group();
  const root = node("electrolyzer", scene);
  const M = {
    skid: mat("#4f6a52", { noise: 4 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    shell: mat("#d8d4ca", { noise: 4 }),
    blueTank: mat("#3a8ac8", { noise: 4 }),
    resin: mat("#e0b040", { noise: 6 }),
    plate: mat("#7a7f84", { noise: 3 }),
    membrane: mat("#3a8a5a", { noise: 3 }),
    endplate: mat("#3a60c0", { noise: 3 }),
    red: mat("#c8402e", { noise: 3 }),
    black: mat("#1c1c22", { noise: 2 }),
    copper: mat("#b0703a", { noise: 3 }),
    h2: mat("#E6E0D2", { noise: 3 }),
    o2band: mat("#c8402e", { noise: 3 }),
    h2band: mat("#3ab0c8", { noise: 3 }),
    solar: mat("#1f3a6e", { noise: 3, line: "#4a6a9a", every: 4 }),
    floor: mat("#5d6266", { noise: 5 }),
    gauge: mat("#E6E0D2", { plain: true }),
    lime: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    current: mat("#ffe066", { plain: true, glow: "#ffcc33" }),
    water: mat("#6ab0e8", { plain: true, glow: "#3a90d8" }),
    hBub: mat("#8af0ff", { plain: true, glow: "#4ad8ff" }),
    oBub: mat("#ff6a6a", { plain: true, glow: "#ff3a3a" }),
  };

  // 1. SKID: a steel frame that carries everything, so the whole unit ships on one truck.
  const sk = node("skid", root);
  span(sk, [-2.6, -0.02, -1.0], [2.6, 0.0, 1.0], M.floor);
  span(sk, [-2.3, 0.0, -0.8], [2.3, 0.12, 0.8], M.skid);
  merge(sk);

  // 2. WATER TANK: tap water to start with.
  const wt = node("watertank", root);
  cyl(wt, 0.32, 1.0, M.blueTank, -2.0, 0.62, 0.2, "y", 12);
  cyl(wt, 0.33, 0.05, M.steel, -2.0, 1.12, 0.2, "y", 12);
  merge(wt);

  // 3. PURIFIER: a column of resin beads that grabs the salts out of the water, and a pump. Salts
  // would coat the electrodes and stop the cells working.
  const pu = node("purifier", root);
  cyl(pu, 0.14, 0.9, M.shell, -1.4, 0.6, 0.35, "y", 10);
  cyl(pu, 0.12, 0.6, M.resin, -1.4, 0.55, 0.35, "y", 10);
  cyl(pu, 0.1, 0.16, M.dark, -1.4, 0.2, -0.05, "x", 8); // pump
  const WATER = [[-1.75, 0.3, 0.2], [-1.4, 0.2, 0.05], [-1.4, 0.15, 0.35], [-1.4, 1.1, 0.35], [-1.15, 1.1, 0.35], [-1.0, SY - 0.25, 0.1], [SX0, SY - 0.25, 0.1]];
  pipe(pu, WATER, 0.035, M.blueTank, 5);
  merge(pu);

  // 4. POWER UNIT: turns the solar farm's alternating current into steady direct current, at a few
  // volts per cell but thousands of amps. A cable runs in from a solar panel standing for the farm.
  const pw = node("power", root);
  span(pw, [-0.9, 0.12, -0.8], [0.3, 1.6, -0.45], M.shell);
  span(pw, [-0.7, 1.1, -0.449], [-0.2, 1.4, -0.44], M.dark);
  box(pw, 0.3, 0.04, 0.01, M.lime, -0.45, 1.25, -0.43);
  for (let k = 0; k < 5; k++) span(pw, [-0.85 + k * 0.22, 0.3, -0.449], [-0.7 + k * 0.22, 0.9, -0.445], M.plate);
  span(pw, [-2.3, 0.12, -0.75], [-2.22, 1.5, -0.67], M.steel); // solar post
  const pv = new THREE.Group();
  pv.position.set(-2.26, 1.6, -0.6);
  pv.rotation.x = -0.6;
  pw.add(pv);
  span(pv, [-0.4, -0.02, -0.3], [0.4, 0.02, 0.3], M.solar);
  pipe(pw, [[-2.26, 1.3, -0.68], [-1.5, 1.4, -0.7], [-0.9, 1.4, -0.65]], 0.025, M.black, 5);
  // Busbars: thick copper bars to each end of the stack, red to +, black to -.
  pipe(pw, [[0.2, 0.6, -0.45], [0.2, SY, -0.35], [SX1 + 0.05, SY, -0.2]], 0.04, M.red, 5);
  pipe(pw, [[-0.8, 0.6, -0.45], [-0.85, SY, -0.35], [SX0 - 0.05, SY, -0.2]], 0.04, M.black, 5);
  merge(pw);

  // 5. STACK: ten cells pressed together between two blue end plates by long bolts. Each cell is a
  // steel plate and a green membrane coated with electrodes; all cells are joined one after the
  // other, so the same current flows through them all.
  const st = node("stack", root);
  for (const x of [SX0, SX1]) span(st, [x - 0.06, SY - 0.42, -0.42], [x + 0.06, SY + 0.42, 0.42], M.endplate);
  for (let k = 0; k < NC; k++) {
    const x = cellX(k);
    span(st, [x - 0.04, SY - 0.35, -0.35], [x - 0.02, SY + 0.35, 0.35], M.plate);
    span(st, [x + 0.01, SY - 0.33, -0.33], [x + 0.02, SY + 0.33, 0.33], M.membrane);
  }
  for (const [y, z] of [[SY - 0.36, -0.36], [SY + 0.36, -0.36], [SY - 0.36, 0.36], [SY + 0.36, 0.36]]) {
    cyl(st, 0.025, SX1 - SX0 + 0.2, M.steel, (SX0 + SX1) / 2, y, z, "x", 6);
    for (const x of [SX0 - 0.1, SX1 + 0.1]) cyl(st, 0.045, 0.05, M.steel, x, y, z, "x", 6);
  }
  for (let k = 0; k < 2; k++) span(st, [SX0 + 0.3 + k * 0.4, 0.12, -0.3], [SX0 + 0.38 + k * 0.4, SY - 0.42, 0.3], M.skid);
  merge(st);

  // 6. SEPARATORS: two tanks, one for each side of the cells. Gas bubbles out of the water and
  // leaves through the top; the water goes back to the stack. Cyan band: hydrogen. Red: oxygen.
  const sp = node("separators", root);
  for (const [z, band] of [[0.35, M.h2band], [-0.35, M.o2band]]) {
    cyl(sp, 0.2, 1.3, M.shell, 1.15, 1.15, z, "y", 12);
    cyl(sp, 0.21, 0.12, band, 1.15, 1.5, z, "y", 12);
    for (const sx of [-1, 1]) span(sp, [1.15 + sx * 0.15 - 0.03, 0.12, z - 0.03], [1.15 + sx * 0.15 + 0.03, 0.55, z + 0.03], M.steel);
  }
  pipe(sp, [[SX1, SY + 0.3, 0.25], [0.85, SY + 0.3, 0.3], [0.95, 1.3, 0.35]], 0.04, M.steel, 5);
  pipe(sp, [[SX1, SY + 0.3, -0.25], [0.85, SY + 0.3, -0.3], [0.95, 1.3, -0.35]], 0.04, M.steel, 5);
  pipe(sp, [[1.15, 0.55, 0.0], [0.7, 0.4, 0.0], [SX1, SY - 0.3, 0.0]], 0.035, M.blueTank, 5); // water back
  merge(sp);

  // 7. DRYER: takes the last water vapour out of the hydrogen.
  const dr = node("dryer", root);
  pipe(dr, [[1.15, 1.8, 0.35], [1.15, 2.0, 0.35], [1.6, 2.0, 0.35], [1.6, 1.4, 0.35]], 0.035, M.h2band, 5);
  cyl(dr, 0.12, 0.6, M.shell, 1.6, 1.1, 0.35, "y", 10);
  merge(dr);

  // 8. STORAGE: a strong tank holds the hydrogen under pressure, with a gauge to show how full.
  const sg = node("storage", root);
  pipe(sg, [[1.6, 0.8, 0.35], [1.6, 0.5, 0.35], [1.85, 0.5, 0.1]], 0.035, M.h2band, 5);
  cyl(sg, 0.35, 1.2, M.h2, 2.1, 0.55, -0.1, "z", 14);
  for (const z of [-0.7, 0.5]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 6), M.h2);
    cap.position.set(2.1, 0.55, z);
    cap.scale.z = 0.4;
    sg.add(cap);
  }
  cyl(sg, 0.1, 0.03, M.gauge, 2.1, 0.98, 0.3, "y", 12);
  cyl(sg, 0.03, 0.08, M.steel, 2.1, 0.92, 0.3, "y", 6);
  merge(sg);

  // 9. VENT: the oxygen rises up a tall pipe and out into the air.
  const vt = node("vent", root);
  pipe(vt, [[1.15, 1.8, -0.35], [1.15, 2.6, -0.35], [1.3, 2.75, -0.35]], 0.045, M.o2band, 5);
  merge(vt);

  // CREW: an engineer watches the stack's voltage on a tablet; a technician checks the separators.
  const cw = node("crew", root);
  const lead = worker("ely_eng", cw, -0.2, 1.2, Math.PI, { vest: null, hat: "#E6E0D2", coat: "#f2f0e6", shirt: "#3a8a5a", tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));
  // Water in, current through, water back.
  tracks.push(...arrowStream("w", node("waterflow", life), WATER.map(([x, y, z]) => [x, y + 0.05, z + 0.05]), 7, 4, DUR, M.water, 0.08));
  tracks.push(...arrowStream("wb", node("waterback", life), [[1.15, 0.6, 0.05], [0.7, 0.45, 0.05], [SX1, SY - 0.25, 0.05]], 3, 3, DUR, M.water, 0.08));
  tracks.push(...arrowStream("cp", node("current_p", life), [[-2.26, 1.35, -0.6], [-1.5, 1.45, -0.62], [-0.9, 1.45, -0.6], [0.2, 0.6, -0.4], [0.2, SY, -0.3], [SX1 + 0.1, SY, -0.15], [SX0 - 0.1, SY, -0.15], [-0.85, SY, -0.3], [-0.8, 0.6, -0.4]], 10, 3, DUR, M.current, 0.09));
  // Bubbles in every cell: two hydrogen for every oxygen, rising.
  const bub = node("bubbles", life);
  for (let k = 0; k < NC; k++) {
    const x = cellX(k);
    for (let j = 0; j < 3; j++) {
      const isH = j < 2;
      const id = `b_${k}_${j}`;
      const b = node(id, bub, x + (isH ? 0.03 : -0.06), SY, 0);
      box(b, 0.035, 0.035, 0.035, isH ? M.hBub : M.oBub);
      const z = isH ? 0.12 + j * 0.1 : -0.18;
      const ph = (k * 0.37 + j * 0.5) % 1;
      tracks.push(track(id, "position", DUR, (t) => { const f = ((t / 1.5) + ph) % 1; return [x + (isH ? 0.03 : -0.06), SY - 0.3 + f * 0.6, z]; }, 20));
    }
  }
  // Gas to the separators and on: hydrogen to storage, oxygen up the vent.
  tracks.push(...arrowStream("hg", node("h2flow", life), [[SX1 + 0.05, SY + 0.3, 0.3], [0.85, SY + 0.35, 0.35], [0.95, 1.3, 0.4], [1.15, 1.85, 0.4], [1.15, 2.05, 0.4], [1.6, 2.05, 0.4], [1.6, 0.5, 0.42], [1.85, 0.5, 0.15], [2.1, 0.55, 0.1]], 10, 4, DUR, M.hBub, 0.09));
  tracks.push(...arrowStream("og", node("o2flow", life), [[SX1 + 0.05, SY + 0.3, -0.3], [0.85, SY + 0.35, -0.35], [0.95, 1.3, -0.4], [1.15, 1.85, -0.42], [1.15, 2.65, -0.42], [1.35, 3.1, -0.4]], 5, 4, DUR, M.oBub, 0.09));
  // The storage gauge's needle climbs as the tank fills.
  const nd = node("needle", life, 2.1, 1.0, 0.3);
  box(nd, 0.015, 0.01, 0.08, M.dark, 0, 0, 0.04);
  tracks.push(track("needle", "rotation", DUR, (t) => [0, -1.2 + 2.4 * (t / DUR), 0], 15));
  // The power unit's lamp.
  const lp = node("power_lamp", life, -0.45, 1.33, -0.43);
  box(lp, 0.05, 0.05, 0.01, M.lime);
  tracks.push(track("power_lamp", "scale", DUR, (t) => (Math.sin(t * TAU) > 0 ? 1 : 0.4), 15));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const ELECTROLYZER = {
  id: "electrolyzer",
  world: "chem",
  build: buildElectrolyzer,
  clip: "how_it_works",
  available: true,
  display: 5.0,
  views: { explore: [0.2, 2.4, 5.0], how: [0.1, 2.0, 3.8], build: [7.5, 8.5, 11] },
  parts: ["skid", "watertank", "purifier", "power", "stack", "separators", "dryer", "storage", "vent"],
  steps: [["skid"], ["stack"], ["power"], ["watertank"], ["purifier"], ["separators"], ["dryer"], ["storage"], ["vent"]],
  tutorial: { parts: 7, tools: 6, steps: 6 },
};
