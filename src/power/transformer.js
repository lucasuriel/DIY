// TRANSFORMER: a step-up power transformer, built in its real order, one node per layer: the
// plinth, the iron core, the copper windings, the oil-filled tank (its front cut away), the
// bushings, the conservator, the radiators with fans, and the control cabinet. Units are metres;
// +z is the front.
// How It Works (24 s loop): fat, slow amber arrows bring the generator's power into the
// low-voltage coils. The alternating current makes the core a magnet that flips back and forth:
// cyan arrows circle round the core. That changing magnetism pushes electricity round the
// high-voltage coils, which have many more turns, so out of the tall bushings come thin, fast lime
// arrows: much higher voltage, much smaller current, just right for long power lines. Hot oil
// (red) rises into the radiators, cools as the fans blow, and sinks back (blue).
import * as THREE from "three";
import { arrowStream, box, cyl, lathe, mat, merge, node, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";
import { TAU, cablePit, gantry } from "./pk.js";

const DUR = 24;
const TK = { x: 1.6, z: 0.9, y0: 0.5, y1: 2.6 }; // tank half-sizes and heights
const LIMBS = [-0.95, 0, 0.95];
const CY0 = 0.75; // core bottom
const CY1 = 2.3; // core top
const W0 = 1.0; // windings bottom
const W1 = 2.05; // windings top
const OPEN = 1.6; // front cut in the outer coils, radians

export function buildTransformer() {
  const scene = new THREE.Group();
  const root = node("transformer", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    gravel: mat("#5a5650", { noise: 12 }),
    tank: mat("#6a7a6a", { noise: 5, line: "#5a6a5a", every: 8 }),
    inside: mat("#3a4a3a", { noise: 4 }),
    core: mat("#4a4a52", { noise: 3, line: "#3a3a40", every: 2 }),
    lv: mat("#c8803a", { noise: 4, line: "#a8602a", every: 2 }),
    hv: mat("#8a5a2a", { noise: 4, line: "#6a4020", every: 2 }),
    paper: mat("#c9b48a", { noise: 4 }),
    oil: mat("#e0b040", { plain: true, glow: "#5a4008", glass: 0.22 }),
    porcelain: mat("#7a5a40", { noise: 4 }),
    steel: mat("#6f7a80", { noise: 5 }),
    dark: mat("#2b2b35", { noise: 3 }),
    fin: mat("#7a8a7a", { noise: 4, line: "#5a6a5a", every: 2 }),
    cable: mat("#1c1c22", { plain: true }),
    wire: mat("#9aa3a8", { noise: 2 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    lvFlow: mat("#ffb34a", { plain: true, glow: "#c86a10" }),
    hvFlow: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    mag: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    hot: mat("#ff6a3a", { plain: true, glow: "#c8301a" }),
    cold: mat("#6a9aff", { plain: true, glow: "#3a6aff" }),
  };

  // 1. PLINTH: a concrete base in a pit of gravel. If the tank ever leaked, the oil would soak
  // into the pit instead of spreading.
  const pl = node("plinth", root);
  span(pl, [-3.2, 0, -1.8], [3.2, 0.1, 1.8], M.gravel);
  span(pl, [-TK.x - 0.1, 0.1, -TK.z - 0.1], [TK.x + 0.1, TK.y0, TK.z + 0.1], M.concrete);
  for (const x of [-3.2, 3.15]) span(pl, [x, 0, -1.8], [x + 0.05, 0.3, 1.8], M.concrete);
  merge(pl);

  // 2. CORE: thousands of thin iron sheets stacked into three upright limbs joined top and bottom.
  // Iron carries magnetism far better than air, so it guides it from one coil to the other.
  const co = node("core", root);
  for (const x of LIMBS) span(co, [x - 0.17, CY0, -0.17], [x + 0.17, CY1, 0.17], M.core);
  span(co, [-1.15, CY0 - 0.22, -0.17], [1.15, CY0, 0.17], M.core);
  span(co, [-1.15, CY1, -0.17], [1.15, CY1 + 0.22, 0.17], M.core);
  for (const x of [-0.7, 0.7]) span(co, [x - 0.04, CY0 - 0.32, -0.25], [x + 0.04, CY0 - 0.22, 0.25], M.steel); // clamps
  merge(co);

  // 3. WINDINGS: two copper coils round each limb. The inner one, few turns of thick copper, takes
  // the low-voltage power in; the outer one has many more turns of thinner wire, so the voltage it
  // gives out is many times higher. Paper and oil keep them insulated.
  const wd = node("windings", root);
  for (const x of LIMBS) {
    const c = node(`windings_${x < 0 ? "a" : x > 0 ? "c" : "b"}`, wd, x, 0, 0);
    cyl(c, 0.26, W1 - W0, M.lv, 0, (W0 + W1) / 2, 0, "y", 12);
    lathe(c, [[0.4, W0], [0.4, W1]], M.hv, OPEN / 2, TAU - OPEN, 14, M.paper);
    for (const y of [W0, W1]) lathe(c, [[0.41, y - 0.03], [0.41, y + 0.03]], M.paper, OPEN / 2, TAU - OPEN, 14);
    merge(c);
  }
  // Leads from the coils up to the bushings.
  LIMBS.forEach((x) => {
    pipe(wd, [[x, W1, -0.3], [x, TK.y1 - 0.05, -0.35]], 0.03, M.wire, 4);
    pipe(wd, [[x + 0.15, W1, 0.15], [x + 0.25, TK.y1 - 0.05, 0.45]], 0.05, M.lv, 4);
  });
  merge(wd);

  // 4. TANK: a sealed steel tank full of oil. The oil insulates the coils and carries their heat
  // away. Its front is cut away here.
  const tk = node("tank", root);
  span(tk, [-TK.x, TK.y0, -TK.z], [TK.x, TK.y1, -TK.z + 0.06], M.tank);
  for (const x of [-TK.x, TK.x - 0.06]) span(tk, [x, TK.y0, -TK.z], [x + 0.06, TK.y1, TK.z], M.tank);
  span(tk, [-TK.x, TK.y1 - 0.06, -TK.z], [TK.x, TK.y1, TK.z], M.tank);
  span(tk, [-TK.x, TK.y0, -TK.z], [TK.x, TK.y0 + 0.06, TK.z], M.inside);
  span(tk, [-TK.x, TK.y0, TK.z - 0.06], [TK.x, TK.y0 + 0.25, TK.z], M.tank); // front sill
  for (const x of [-TK.x, TK.x - 0.08]) span(tk, [x, TK.y0, TK.z - 0.08], [x + 0.08, TK.y1, TK.z], M.tank);
  span(tk, [-TK.x + 0.06, TK.y0 + 0.06, -TK.z + 0.06], [TK.x - 0.06, TK.y1 - 0.18, TK.z - 0.08], M.oil);
  merge(tk);

  // 5. BUSHINGS: insulated posts that carry the power through the tank lid without touching it.
  // The tall ones on the back row are high voltage: the higher the voltage, the longer the stack
  // of ribbed porcelain needs to be.
  const bu = node("bushings", root);
  LIMBS.forEach((x) => {
    for (let k = 0; k < 7; k++) cyl(bu, k % 2 ? 0.11 : 0.15, 0.17, M.porcelain, x, TK.y1 + 0.09 + k * 0.17, -0.35, "y", 8);
    cyl(bu, 0.05, 0.25, M.wire, x, TK.y1 + 1.35, -0.35, "y", 6);
    for (let k = 0; k < 3; k++) cyl(bu, k % 2 ? 0.08 : 0.11, 0.12, M.porcelain, x + 0.25, TK.y1 + 0.06 + k * 0.12, 0.45, "y", 8);
    cyl(bu, 0.04, 0.15, M.wire, x + 0.25, TK.y1 + 0.45, 0.45, "y", 6);
  });
  // Low-voltage cables in from the generator (left); high-voltage lines out to the pylons (right).
  LIMBS.forEach((x, i) => {
    pipe(bu, [[x + 0.25, TK.y1 + 0.52, 0.45], [x + 0.25, TK.y1 + 0.75, 0.6 + i * 0.12], [-2.6, TK.y1 + 0.75, 0.6 + i * 0.12], [-2.6, 0.1, 1.2 + i * 0.12]], 0.06, M.cable, 4);
    pipe(bu, [[x, TK.y1 + 1.47, -0.35], [x + 0.2, TK.y1 + 1.6, -0.6 - i * 0.2], [3.6, TK.y1 + 1.95, -0.6 - i * 0.2]], 0.025, M.wire, 4);
  });
  // The low-voltage cables come up from the generator through a pit; the high-voltage lines leave
  // from a gantry to the pylons.
  cablePit(bu, -2.6, 1.32, M.concrete, M.steel, 0.6, 0.6);
  gantry(bu, 3.6, [-0.6, -0.8, -1.0], TK.y1 + 2.5, M.steel, M.porcelain, M.concrete);
  merge(bu);

  // 6. CONSERVATOR: a small tank above the main one. Oil swells as it warms; this gives it room.
  // On the pipe between them sits a relay that trips the transformer if gas bubbles show a fault.
  const cs = node("conservator", root);
  cyl(cs, 0.32, 2.2, M.tank, -0.2, TK.y1 + 1.25, -TK.z + 0.05, "x", 10);
  for (const x of [-1.1, 0.7]) span(cs, [x - 0.05, TK.y1, -TK.z], [x + 0.05, TK.y1 + 1.0, -TK.z + 0.1], M.steel);
  pipe(cs, [[0.9, TK.y1 + 1.05, -TK.z + 0.05], [1.2, TK.y1 + 0.5, -TK.z + 0.05], [1.2, TK.y1, -TK.z + 0.05]], 0.05, M.steel, 5);
  span(cs, [1.1, TK.y1 + 0.35, -TK.z - 0.05], [1.3, TK.y1 + 0.55, -TK.z + 0.15], M.dark); // gas relay
  merge(cs);

  // 7. RADIATORS: banks of thin steel fins on both ends. Hot oil rises out of the tank's top into
  // them, cools, and sinks back in at the bottom; fans underneath blow air through when it's hot.
  const ra = node("radiators", root);
  for (const s of [-1, 1]) {
    const x0 = s * (TK.x + 0.15);
    for (let k = 0; k < 6; k++) span(ra, [x0 + s * 0.0 - 0.02 + s * k * 0.0, TK.y0 + 0.3, -0.75 + k * 0.3 - 0.03], [x0 + s * 0.7, TK.y1 - 0.2, -0.75 + k * 0.3 + 0.03], M.fin);
    for (const y of [TK.y0 + 0.35, TK.y1 - 0.25]) {
      pipe(ra, [[s * TK.x, y, 0], [x0 + s * 0.35, y, 0]], 0.07, M.steel, 5);
      span(ra, [Math.min(x0, x0 + s * 0.7), y - 0.06, -0.85], [Math.max(x0, x0 + s * 0.7), y + 0.06, 0.85], M.steel);
    }
    const fan = node(`radiators_fan${s < 0 ? "L" : "R"}`, ra, x0 + s * 0.35, TK.y0 + 0.05, 0);
    for (let k = 0; k < 4; k++) box(fan, 0.5, 0.03, 0.1, M.dark, 0, 0, 0, 0, (k / 4) * Math.PI, 0);
    merge(fan);
  }
  merge(ra);

  // 8. CONTROLS: thermometers for the oil and windings, the fan switches and the tap changer
  // motor that adjusts the number of turns in use to keep the output voltage just right.
  const ct = node("controls", root);
  const CX = TK.x + 1.15;
  for (const x of [CX - 0.25, CX + 0.25]) span(ct, [x - 0.04, 0.1, 1.15], [x + 0.04, 0.5, 1.23], M.steel);
  span(ct, [CX - 0.35, 0.5, 1.05], [CX + 0.35, 1.45, 1.4], M.dark);
  span(ct, [CX - 0.25, 1.0, 1.4], [CX + 0.25, 1.32, 1.42], M.screen);
  for (let k = 0; k < 3; k++) box(ct, 0.05, 0.05, 0.02, M.led, CX - 0.15 + k * 0.15, 0.7, 1.42);
  // Sensor and control cables: into the tank's side, and to both fans.
  pipe(ct, [[CX - 0.35, 1.2, 1.2], [TK.x + 0.1, 1.3, TK.z + 0.05], [TK.x - 0.03, 1.3, TK.z - 0.2]], 0.025, M.cable, 4);
  pipe(ct, [[CX, 0.5, 1.15], [CX, 0.12, 0.6], [TK.x + 0.5, 0.12, 0.3], [TK.x + 0.5, TK.y0, 0.1]], 0.025, M.cable, 4);
  pipe(ct, [[CX - 0.2, 0.5, 1.1], [CX - 0.2, 0.12, 1.5], [-TK.x - 0.5, 0.12, 1.5], [-TK.x - 0.5, TK.y0, 0.1]], 0.025, M.cable, 4);
  merge(ct);

  // An electrician in arc-flash gear reads the monitoring box.
  const cw = node("crew", root);
  const lead = worker("trafo_elec", cw, -0.4, 2.2, Math.PI + 0.2, { vest: "#e07a20", shirt: "#c8693a", tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));

  // Low voltage in: fat, slow arrows down the cables into the inner coils.
  const lvIn = node("lv_in", life);
  LIMBS.forEach((x, i) => tracks.push(...arrowStream(`lv${i}`, lvIn, [[-3.4, TK.y1 + 0.82, 0.6 + i * 0.12], [x + 0.25, TK.y1 + 0.82, 0.6 + i * 0.12], [x + 0.25, TK.y1 + 0.3, 0.45], [x + 0.2, W1 - 0.2, 0.3]], 2, 4, DUR, M.lvFlow, 0.6)));
  // Magnetism: cyan arrows looping round the two windows of the core.
  const mg = node("magnetism", life);
  for (const [a, b] of [[LIMBS[0], LIMBS[1]], [LIMBS[1], LIMBS[2]]]) {
    tracks.push(...arrowStream(`mag${a}`.replace(/[.-]/g, "n"), mg, [[a, CY0 - 0.1, 0.22], [a, CY1 + 0.1, 0.22], [b, CY1 + 0.1, 0.22], [b, CY0 - 0.1, 0.22], [a, CY0 - 0.1, 0.22]], 4, 2, DUR, M.mag, 0.3));
  }
  // High voltage out: thin, fast arrows from the tall bushings along the lines.
  const hvOut = node("hv_out", life);
  LIMBS.forEach((x, i) => tracks.push(...arrowStream(`hv${i}`, hvOut, [[x, TK.y1 + 1.5, -0.35], [x + 0.2, TK.y1 + 1.63, -0.6 - i * 0.2], [3.6, TK.y1 + 1.93, -0.6 - i * 0.2]], 4, 1, DUR, M.hvFlow, 0.22)));
  // Oil: hot up through the tank and into the radiators, cold back down and in at the bottom.
  const oil = node("oil", life);
  for (const s of [-1, 1]) {
    tracks.push(...arrowStream(`hot${s}`, oil, [[s * 0.5, TK.y0 + 0.4, 0.6], [s * 0.5, TK.y1 - 0.3, 0.6], [s * (TK.x + 0.3), TK.y1 - 0.25, 0.6]], 2, 3, DUR, M.hot, 0.25));
    tracks.push(...arrowStream(`cold${s}`, oil, [[s * (TK.x + 0.45), TK.y1 - 0.35, 0.95], [s * (TK.x + 0.45), TK.y0 + 0.35, 0.95], [s * 0.7, TK.y0 + 0.3, 0.6]], 2, 3, DUR, M.cold, 0.25));
  }
  for (const s of ["L", "R"]) tracks.push(track(`radiators_fan${s}`, "rotation", DUR, (t) => [0, (40 * TAU * t) / DUR, 0], 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const TRANSFORMER = {
  id: "transformer",
  world: "power",
  build: buildTransformer,
  clip: "how_it_works",
  available: true,
  display: 5.4,
  views: { explore: [2.6, 3.4, 7.0], how: [0.8, 3.8, 8.6], build: [7.5, 9.5, 11.5] },
  parts: ["plinth", "core", "windings", "tank", "bushings", "conservator", "radiators", "controls"],
  steps: [["plinth"], ["core"], ["windings"], ["tank"], ["bushings"], ["conservator"], ["radiators"], ["controls"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
};
