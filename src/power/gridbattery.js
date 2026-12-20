// GRID BATTERY: a battery storage container, built in its real order, one node per layer: the
// concrete pad, the container (its front cut away), the battery racks, the battery management
// computer, the cooling unit, the fire-safety system, the inverter and the transformer that join it
// to the grid. Units are metres; +z is the front.
// How It Works (24 s loop): by day there's spare power from the solar and wind farms, so lime
// arrows flow in from the grid, through the transformer and inverter, into the racks, and every
// module's charge bar fills. At night, when people get home and switch everything on, the arrows
// turn round: the racks send their power back out to the grid and the bars drain. All the time the
// cooling unit blows cold air (cyan) down through the racks and takes the warm air (orange) back,
// and the management computer watches every module.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";
import { TAU, cablePit, clamp01, smooth } from "./pk.js";

const DUR = 24;
const C = { x: 2.4, z: 0.9, y0: 0.35, y1: 2.55 }; // container half-length, half-depth, heights
const RACKS = [-1.2, -0.25, 0.7, 1.65];
const MODS = 6;
// Charge: fills from 1 to 11 s, holds, drains from 13 to 23 s.
const charge = (t) => 0.2 + 0.75 * (smooth((t - 1) / 10) - smooth((t - 13) / 10));
const charging = (t) => t > 1 && t < 11.3;
const discharging = (t) => t > 12.8 && t < 23;

export function buildGridBattery() {
  const scene = new THREE.Group();
  const root = node("gridbattery", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    box: mat("#d8d4ca", { noise: 4, line: "#c3bfb4", every: 4 }),
    inside: mat("#9a968c", { noise: 4 }),
    rack: mat("#3a3a40", { noise: 3 }),
    module: mat("#5a6068", { noise: 3, line: "#4a4a52", every: 4 }),
    cell: mat("#3a60c0", { noise: 3 }),
    dark: mat("#2b2b35", { noise: 3 }),
    steel: mat("#6f7a80", { noise: 5 }),
    duct: mat("#B3AA9D", { noise: 3 }),
    red: mat("#c8402e", { noise: 3 }),
    trafo: mat("#5a7a5a", { noise: 5, line: "#4a6a4a", every: 4 }),
    cable: mat("#1c1c22", { plain: true }),
    dc: mat("#d04040", { noise: 2 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    out: mat("#ffb34a", { plain: true, glow: "#c86a10" }),
    cold: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    warm: mat("#ff8a5a", { plain: true, glow: "#a83a1a" }),
    sun: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    moon: mat("#E6E0D2", { plain: true, glow: "#7E766C" }),
  };

  // 1. PAD: a level concrete slab with a cable trench, strong enough for a container full of
  // batteries: as heavy as a loaded lorry.
  const pd = node("pad", root);
  span(pd, [-5.4, 0, -1.4], [3.4, 0.25, 1.4], M.concrete);
  span(pd, [-5.1, 0.25, 1.0], [-0.6, 0.28, 1.25], M.dark); // trench cover
  merge(pd);

  // 2. CONTAINER: a steel shipping container, insulated, with doors at the end. The side facing
  // you is cut away so you can see in.
  const ct = node("container", root);
  span(ct, [-C.x, C.y0 - 0.1, -C.z], [C.x, C.y0, C.z], M.box); // floor frame
  span(ct, [-C.x, C.y0, -C.z], [C.x, C.y1, -C.z + 0.05], M.box);
  span(ct, [-C.x, C.y1 - 0.05, -C.z], [C.x, C.y1, C.z], M.box);
  for (const x of [-C.x, C.x - 0.05]) span(ct, [x, C.y0, -C.z], [x + 0.05, C.y1, C.z], M.box);
  for (const x of [-C.x, C.x - 0.1]) span(ct, [x, C.y0, C.z - 0.1], [x + 0.1, C.y1, C.z], M.box);
  span(ct, [-C.x, C.y0, C.z - 0.1], [C.x, C.y0 + 0.15, C.z], M.box);
  span(ct, [-C.x, C.y1 - 0.15, C.z - 0.1], [C.x, C.y1, C.z], M.box);
  span(ct, [-C.x + 0.05, C.y0, -C.z + 0.05], [C.x - 0.05, C.y0 + 0.03, C.z - 0.1], M.inside);
  merge(ct);

  // 3. RACKS: rows of shelves holding battery modules. Each module is a case of many lithium cells
  // wired together; a whole container holds thousands of cells, enough to power a small town for
  // an hour or two.
  const rk = node("racks", root);
  for (const x of RACKS) {
    span(rk, [x - 0.4, C.y0, -C.z + 0.1], [x + 0.4, C.y1 - 0.35, -C.z + 0.75], M.rack);
    for (let m = 0; m < MODS; m++) {
      const y = C.y0 + 0.12 + m * 0.3;
      span(rk, [x - 0.36, y, -C.z + 0.12], [x + 0.36, y + 0.24, -C.z + 0.78], M.module);
      for (let k = 0; k < 5; k++) box(rk, 0.08, 0.14, 0.02, M.cell, x - 0.28 + k * 0.14, y + 0.12, -C.z + 0.79);
    }
    pipe(rk, [[x + 0.3, C.y1 - 0.35, -C.z + 0.4], [x + 0.3, C.y1 - 0.2, -C.z + 0.4]], 0.03, M.dc, 4);
  }
  // A DC busbar along the top joins every rack to the inverter.
  pipe(rk, [[RACKS[3] + 0.3, C.y1 - 0.2, -C.z + 0.4], [-C.x + 0.2, C.y1 - 0.2, -C.z + 0.4], [-C.x + 0.2, C.y0 + 0.2, -C.z + 0.4], [-C.x - 0.1, C.y0 + 0.2, -C.z + 0.4]], 0.04, M.dc, 4);
  merge(rk);

  // 4. MANAGEMENT COMPUTER: watches the voltage and temperature of every cell, balances them, and
  // decides when to charge and when to send power out.
  const bm = node("bms", root);
  span(bm, [-C.x + 0.1, C.y0, -C.z + 0.1], [-C.x + 0.55, C.y1 - 0.4, -C.z + 0.6], M.dark);
  span(bm, [-C.x + 0.1, C.y0 + 1.1, -C.z + 0.6], [-C.x + 0.55, C.y0 + 1.5, -C.z + 0.62], M.screen);
  for (let k = 0; k < 4; k++) box(bm, 0.05, 0.05, 0.02, M.led, -C.x + 0.18 + k * 0.1, C.y0 + 0.8, -C.z + 0.62);
  for (const x of RACKS) pipe(bm, [[-C.x + 0.55, C.y0 + 0.4, -C.z + 0.35], [x - 0.42, C.y0 + 0.4, -C.z + 0.35]], 0.015, M.cable, 4);
  merge(bm);

  // 5. COOLING: batteries last longest at room temperature. An air conditioner on the end blows
  // cold air along a duct in the roof and down through the racks.
  const cl = node("cooling", root);
  span(cl, [C.x, C.y0 + 0.6, -0.6], [C.x + 0.5, C.y1 - 0.3, 0.6], M.duct);
  for (let y = C.y0 + 0.75; y < C.y1 - 0.4; y += 0.12) span(cl, [C.x + 0.5, y, -0.55], [C.x + 0.52, y + 0.05, 0.55], M.steel);
  span(cl, [-C.x + 0.6, C.y1 - 0.3, -C.z + 0.15], [C.x - 0.05, C.y1 - 0.08, -C.z + 0.6], M.duct);
  const fan = node("cooling_fan", cl, C.x + 0.53, C.y0 + 1.3, 0);
  for (let k = 0; k < 4; k++) box(fan, 0.02, 0.55, 0.1, M.dark, 0, 0, 0, (k / 4) * Math.PI, 0, 0);
  merge(fan);
  merge(cl);

  // 6. FIRE SAFETY: a damaged cell can overheat. Smoke and gas detectors on the ceiling and a red
  // pipe of nozzles fed by the gas bottles in the corner can put out a fire in seconds.
  const sf = node("safety", root);
  pipe(sf, [[-C.x + 0.7, C.y1 - 0.06, 0.4], [C.x - 0.15, C.y1 - 0.06, 0.4]], 0.03, M.red, 4);
  for (const x of RACKS) { box(sf, 0.08, 0.1, 0.08, M.red, x, C.y1 - 0.13, 0.4); cyl(sf, 0.07, 0.04, M.box, x + 0.25, C.y1 - 0.08, 0.1, "y", 8); }
  for (const dz of [0.25, 0.5]) cyl(sf, 0.1, 1.0, M.red, C.x - 0.3, C.y0 + 0.55, dz, "y", 8);
  pipe(sf, [[C.x - 0.3, C.y0 + 1.05, 0.4], [C.x - 0.3, C.y1 - 0.06, 0.4]], 0.03, M.red, 4);
  merge(sf);

  // 7. INVERTER: batteries store direct current; the grid runs on alternating current. This turns
  // one into the other, in both directions: AC to DC to charge, DC to AC to give power back.
  const iv = node("inverter", root);
  span(iv, [-3.65, 0.25, -0.6], [-2.75, 2.0, 0.5], M.box);
  span(iv, [-3.5, 1.4, 0.5], [-2.9, 1.8, 0.52], M.screen);
  for (let y = 0.5; y < 1.3; y += 0.12) span(iv, [-3.5, y, 0.5], [-2.9, y + 0.05, 0.52], M.steel);
  pipe(iv, [[-C.x - 0.1, C.y0 + 0.2, -C.z + 0.4], [-2.75, C.y0 + 0.2, -0.4]], 0.04, M.dc, 4);
  merge(iv);

  // 8. TRANSFORMER: raises the inverter's voltage to the grid's, and back down on the way in.
  const tf = node("transformer", root);
  span(tf, [-5.0, 0.25, -0.6], [-4.0, 1.5, 0.5], M.trafo);
  for (let z = -0.5; z < 0.5; z += 0.15) span(tf, [-5.15, 0.4, z - 0.03], [-5.0, 1.35, z + 0.03], M.trafo);
  pipe(tf, [[-3.65, 0.6, 0.0], [-4.0, 0.6, 0.0]], 0.05, M.cable, 4);
  pipe(tf, [[-4.5, 0.3, 0.5], [-4.5, 0.12, 1.1], [-5.3, 0.12, 1.1]], 0.06, M.cable, 4);
  cablePit(tf, -5.55, 1.1, M.concrete, M.steel, 0.5, 0.5); // to the grid
  merge(tf);

  // An electrician checks the battery monitor through the open doors.
  const cw = node("crew", root);
  const lead = worker("bess_elec", cw, -0.8, 2.0, Math.PI - 0.2, { skin: 3, tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));

  // Sun by day, moon by night, above the container.
  const sn = node("sky_sun", life, -1.5, 4.0, 0);
  box(sn, 0.6, 0.6, 0.6, M.sun);
  box(sn, 0.9, 0.16, 0.16, M.sun);
  box(sn, 0.16, 0.9, 0.16, M.sun);
  tracks.push(track("sky_sun", "scale", DUR, (t) => onBetween(t, 0.3, 11.8, 0.6), 20));
  const mn = node("sky_moon", life, 1.5, 4.0, 0);
  box(mn, 0.6, 0.6, 0.2, M.moon);
  box(mn, 0.4, 0.45, 0.22, M.dark, 0.18, 0.08, 0.01);
  tracks.push(track("sky_moon", "scale", DUR, (t) => onBetween(t, 12.4, 23.6, 0.6), 20));

  // Power path between the grid and the racks: in by day, out by night.
  const path = [[-5.6, 0.32, 1.1], [-4.5, 0.32, 1.1], [-4.5, 0.6, 0.55], [-3.65, 0.65, 0.05], [-2.75, C.y0 + 0.25, -0.4], [-C.x + 0.2, C.y0 + 0.25, -C.z + 0.42], [-C.x + 0.2, C.y1 - 0.15, -C.z + 0.42], [RACKS[3] + 0.3, C.y1 - 0.15, -C.z + 0.42]];
  const inF = node("flow_in", life);
  tracks.push(...arrowStream("in", inF, path, 6, 3, DUR, M.power, 0.3));
  tracks.push(track("flow_in", "scale", DUR, (t) => (charging(t) ? 1 : 0), 20));
  const outF = node("flow_out", life);
  tracks.push(...arrowStream("out", outF, [...path].reverse(), 6, 3, DUR, M.out, 0.3));
  tracks.push(track("flow_out", "scale", DUR, (t) => (discharging(t) ? 1 : 0), 20));

  // Every module's charge bar.
  const bars = node("charge", life);
  RACKS.forEach((x, r) => {
    for (let m = 0; m < MODS; m++) {
      const y = C.y0 + 0.12 + m * 0.3;
      const b = node(`charge_${r}_${m}`, bars, x - 0.34, y + 0.21, -C.z + 0.8);
      const mesh = box(b, 0.68, 0.04, 0.02, M.power, 0.34, 0, 0);
      mesh.geometry.translate(0, 0, 0);
      tracks.push(track(`charge_${r}_${m}`, "scale", DUR, (t) => [Math.max(0.02, charge(t) + 0.03 * Math.sin(r + m)), 1, 1], 20));
    }
  });

  // Cooling: cold air along the roof duct and down through the racks, warm air back to the unit.
  const air = node("air", life);
  for (const x of RACKS) tracks.push(...arrowStream(`cold${x}`.replace(/[.-]/g, "n"), air, [[C.x + 0.2, C.y1 - 0.2, -0.3], [x, C.y1 - 0.2, -C.z + 0.4], [x, C.y0 + 0.2, -C.z + 0.85]], 2, 4, DUR, M.cold, 0.22));
  tracks.push(...arrowStream("warm", air, [[RACKS[0], C.y0 + 0.4, 0.4], [C.x - 0.4, C.y0 + 0.6, 0.4], [C.x + 0.1, C.y0 + 0.9, 0.2]], 3, 4, DUR, M.warm, 0.25));
  tracks.push(track("cooling_fan", "rotation", DUR, (t) => [(30 * TAU * t) / DUR, 0, 0], 30));

  // The management screen: four bars that follow the charge.
  const sc = node("bms_screen", life, -C.x + 0.18, C.y0 + 1.14, -C.z + 0.63);
  for (let k = 0; k < 4; k++) {
    const b = node(`bms_bar_${k}`, sc, k * 0.09, 0, 0);
    const mesh = box(b, 0.05, 0.3, 0.01, M.power, 0, 0.15, 0);
    mesh.geometry.translate(0, 0, 0);
    tracks.push(track(`bms_bar_${k}`, "scale", DUR, (t) => [1, Math.max(0.05, clamp01(charge(t) + 0.02 * k)), 1], 20));
  }

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const GRIDBATTERY = {
  id: "gridbattery",
  world: "power",
  build: buildGridBattery,
  clip: "how_it_works",
  available: true,
  display: 5.8,
  views: { explore: [2.0, 3.4, 7.6], how: [0.0, 3.6, 9.0], build: [7.5, 9.5, 11.5] },
  parts: ["pad", "container", "racks", "bms", "cooling", "safety", "inverter", "transformer"],
  steps: [["pad"], ["container"], ["racks"], ["bms"], ["cooling"], ["safety"], ["inverter"], ["transformer"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
