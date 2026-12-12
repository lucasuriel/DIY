// SOLAR PANELS + INVERTER: a small solar array, built in its real order, one node per layer: the
// footings, the tilted frame, six panels, the string wiring, the inverter (its front cut away)
// and the meter cabinet that joins it to the grid. Units are metres; +z is the front, facing the
// sun.
// How It Works (24 s loop): the sun crosses the sky. Its yellow rays hit the panels and amber
// arrows (steady, one-way DC) run down the string cables to the inverter. Inside, the switches
// flick on and off thousands of times a second, and the screen draws the smooth wave they shape:
// AC, the kind the grid uses. Lime arrows run out through the meter (its disc turning) to the pole.
// A cloud drifts across and the power dips; as the sun sets, it fades to nothing.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";
import { TAU, clamp01, smooth } from "./pk.js";

const DUR = 24;
const TILT = 0.55; // panel tilt from flat, radians
const PW = 1.3; // panel width (x)
const PH = 0.95; // panel height (up the slope)
const COLS = 3;
const Y0 = 0.7; // frame front edge height
const INV = { x: 3.3, y0: 0.35, y1: 1.85 }; // inverter cabinet
// How bright the sun is: up from the left, overhead at midday, down on the right; a cloud at 9.5–13.
const sunUp = (t) => Math.sin(Math.PI * clamp01((t - 0.5) / 23));
const cloud = (t) => 1 - 0.75 * (smooth((t - 9.5) / 1.2) - smooth((t - 12.3) / 1.2));
const output = (t) => sunUp(t) * cloud(t);
// A point on the tilted panel plane: u across (x), v up the slope.
const onPanel = (u, v, lift = 0) => [u, Y0 + Math.sin(TILT) * v + Math.cos(TILT) * lift, 0.9 - Math.cos(TILT) * v + Math.sin(TILT) * lift];

export function buildSolar() {
  const scene = new THREE.Group();
  const root = node("solar", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    alu: mat("#B3AA9D", { noise: 3 }),
    steel: mat("#6f7a80", { noise: 5 }),
    cell: mat("#2a4a8a", { noise: 3, line: "#7fa8d8", every: 4 }),
    back: mat("#E6E0D2", { noise: 3 }),
    dark: mat("#2b2b35", { noise: 3 }),
    plus: mat("#d04040", { noise: 2 }),
    minus: mat("#1c1c22", { plain: true }),
    cab: mat("#d8d4ca", { noise: 4 }),
    inside: mat("#5a6068", { noise: 4 }),
    cap: mat("#3a60c0", { noise: 3 }),
    sink: mat("#9aa3a8", { noise: 3, line: "#6f7a80", every: 2 }),
    chip: mat("#1c1c22", { noise: 2 }),
    copper: mat("#b0703a", { noise: 4 }),
    pcb: mat("#2f6b3a", { noise: 3 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    wood: mat("#7E766C", { noise: 6 }),
    sun: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    ray: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    dc: mat("#ffb34a", { plain: true, glow: "#c86a10" }),
    ac: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    cloud: mat("#c9c4b8", { plain: true, glow: "#3a3834", glass: 0.8 }),
  };
  const X0 = -((COLS * PW) / 2);

  // 1. FOOTINGS: concrete pads that hold the frame down. Panels catch the wind like a sail, so the
  // frame must be anchored.
  const ft = node("footings", root);
  for (const x of [X0 + 0.2, 0, -X0 - 0.2]) for (const z of [0.9, -0.95]) span(ft, [x - 0.25, 0, z - 0.25], [x + 0.25, 0.2, z + 0.25], M.concrete);
  span(ft, [INV.x - 0.7, 0, -0.5], [INV.x + 2.0, 0.2, 0.5], M.concrete);
  merge(ft);

  // 2. FRAME: aluminium posts and rails that tilt the panels towards the sun. The tilt is set by
  // how far the place is from the equator, so the panels face the sun at midday.
  const fr = node("frame", root);
  const topY = Y0 + Math.sin(TILT) * 2 * PH;
  const topZ = 0.9 - Math.cos(TILT) * 2 * PH;
  for (const x of [X0 + 0.2, 0, -X0 - 0.2]) {
    span(fr, [x - 0.05, 0.2, 0.85], [x + 0.05, Y0, 0.95], M.alu);
    span(fr, [x - 0.05, 0.2, topZ - 0.05], [x + 0.05, topY, topZ + 0.05], M.alu);
    pipe(fr, [onPanel(x, 0, -0.06), onPanel(x, 2 * PH, -0.06)], 0.05, M.alu, 4);
    pipe(fr, [[x, 0.25, 0.9], [x, topY - 0.1, topZ]], 0.03, M.alu, 4); // brace
  }
  for (const v of [0.25, 2 * PH - 0.25]) pipe(fr, [onPanel(X0, v, -0.02), onPanel(-X0, v, -0.02)], 0.04, M.alu, 4);
  merge(fr);

  // 3. PANELS: six panels, each a sheet of silicon cells under glass. Light knocks electrons loose
  // in the silicon, and the cell's layers push them one way: a steady flow, direct current.
  const pn = node("panels", root);
  const plate = node("panels_plate", pn, 0, Y0, 0.9);
  plate.rotation.x = -(Math.PI / 2 - TILT);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 2; r++) {
    const x = X0 + PW / 2 + c * PW;
    const y = PH / 2 + r * PH;
    box(plate, PW - 0.04, PH - 0.04, 0.04, M.alu, x, y, 0.0);
    box(plate, PW - 0.1, PH - 0.1, 0.02, M.cell, x, y, 0.025);
    box(plate, PW - 0.1, PH - 0.1, 0.01, M.back, x, y, -0.025);
  }
  merge(plate);
  merge(pn);

  // 4. STRINGS: a junction box on the back of each panel; the panels are wired in a chain (a
  // string) so their voltages add up, then red (+) and black (–) cables run to the inverter.
  const sr = node("strings", root);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < 2; r++) {
    const p = onPanel(X0 + PW / 2 + c * PW, PH / 2 + r * PH, -0.07);
    span(sr, [p[0] - 0.12, p[1] - 0.05, p[2] - 0.05], [p[0] + 0.12, p[1] + 0.05, p[2] + 0.05], M.dark);
  }
  const chain = [];
  for (let c = 0; c < COLS; c++) chain.push(onPanel(X0 + PW / 2 + c * PW, PH / 2, -0.1));
  for (let c = COLS - 1; c >= 0; c--) chain.push(onPanel(X0 + PW / 2 + c * PW, PH * 1.5, -0.1));
  pipe(sr, chain, 0.02, M.minus, 4);
  const DCP = [onPanel(-X0 - PW / 2, PH / 2, -0.1), [-X0 - 0.2, 0.3, 0.6], [-X0 + 0.2, 0.06, 0.3], [INV.x - 0.3, 0.26, 0.3], [INV.x - 0.3, INV.y0 + 0.1, 0.1]];
  pipe(sr, DCP, 0.035, M.plus, 4);
  pipe(sr, [onPanel(-X0 - PW / 2, PH * 1.5, -0.1), [-X0 - 0.1, topY - 0.3, topZ + 0.1], [-X0 + 0.15, 0.06, 0.1], [INV.x - 0.42, 0.26, 0.1], [INV.x - 0.42, INV.y0 + 0.1, 0.0]], 0.035, M.minus, 4);
  merge(sr);

  // 5. INVERTER: turns the panels' direct current into the alternating current the grid uses.
  // Capacitors smooth the input, fast switches chop it into pulses, and a copper coil smooths the
  // pulses into a wave. The front is cut away.
  const iv = node("inverter", root);
  const { x: IX, y0: IY0, y1: IY1 } = INV;
  span(iv, [IX - 0.55, 0.2, -0.3], [IX + 0.55, IY0, 0.3], M.steel); // stand
  span(iv, [IX - 0.55, IY0, -0.3], [IX + 0.55, IY1, -0.25], M.cab);
  for (const x of [IX - 0.55, IX + 0.5]) span(iv, [x, IY0, -0.3], [x + 0.05, IY1, 0.3], M.cab);
  span(iv, [IX - 0.55, IY1 - 0.05, -0.3], [IX + 0.55, IY1, 0.3], M.cab);
  span(iv, [IX - 0.55, IY0, -0.3], [IX + 0.55, IY0 + 0.05, 0.3], M.cab);
  span(iv, [IX - 0.5, IY0 + 0.05, 0.25], [IX + 0.5, IY0 + 0.12, 0.3], M.cab); // front sill
  for (let k = 0; k < 3; k++) cyl(iv, 0.08, 0.32, M.cap, IX - 0.3 + k * 0.18, IY0 + 0.25, 0.0, "y", 8);
  span(iv, [IX - 0.45, IY0 + 0.5, -0.24], [IX + 0.1, IY0 + 0.95, -0.12], M.sink);
  for (let k = 0; k < 4; k++) span(iv, [IX - 0.4 + k * 0.13, IY0 + 0.62, -0.12], [IX - 0.32 + k * 0.13, IY0 + 0.72, -0.08], M.chip);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 6, 10), M.copper);
  coil.position.set(IX + 0.3, IY0 + 0.7, 0.0);
  iv.add(coil);
  span(iv, [IX - 0.45, IY0 + 1.05, -0.24], [IX + 0.45, IY0 + 1.12, 0.05], M.pcb);
  span(iv, [IX - 0.35, IY0 + 1.15, -0.24], [IX + 0.35, IY0 + 1.42, -0.2], M.screen);
  box(iv, 0.05, 0.05, 0.02, M.led, IX + 0.4, IY0 + 1.3, -0.2);
  pipe(iv, [[IX - 0.3, IY0 + 0.1, 0.1], [IX - 0.3, IY0 + 0.45, 0.05], [IX - 0.2, IY0 + 0.6, -0.1]], 0.02, M.plus, 4);
  pipe(iv, [[IX + 0.05, IY0 + 0.7, -0.1], [IX + 0.2, IY0 + 0.7, 0.0]], 0.02, M.copper, 4);
  pipe(iv, [[IX + 0.42, IY0 + 0.7, 0.0], [IX + 0.45, IY0 + 0.2, 0.0], [IX + 0.65, IY0 + 0.2, 0.0]], 0.03, M.minus, 4);
  merge(iv);

  // 6. METER: an isolator switch to make it safe for work, a breaker that trips if something goes
  // wrong, and a meter that counts the energy sold to the grid, then a cable up a pole to the line.
  const mt = node("meter", root);
  const MX = IX + 1.25;
  span(mt, [MX - 0.3, IY0 - 0.1, -0.2], [MX + 0.3, IY1 - 0.25, 0.15], M.cab);
  span(mt, [MX - 0.2, IY1 - 0.6, 0.15], [MX + 0.2, IY1 - 0.35, 0.17], M.screen);
  cyl(mt, 0.09, 0.03, M.alu, MX, IY0 + 0.5, 0.17, "z", 10);
  span(mt, [MX - 0.12, IY0 + 0.1, 0.15], [MX + 0.12, IY0 + 0.25, 0.2], M.plus); // isolator handle
  pipe(mt, [[IX + 0.65, IY0 + 0.2, 0.0], [MX - 0.3, IY0 + 0.2, 0.0]], 0.035, M.minus, 4);
  cyl(mt, 0.08, 3.6, M.wood, MX + 0.9, 1.8, -0.2, "y", 6);
  box(mt, 0.7, 0.08, 0.08, M.wood, MX + 0.9, 3.4, -0.2);
  pipe(mt, [[MX + 0.3, IY1 - 0.4, 0.0], [MX + 0.85, IY1 - 0.3, -0.1], [MX + 0.85, 3.35, -0.15], [MX + 1.2, 3.45, -0.2], [MX + 1.9, 3.2, -0.2]], 0.03, M.minus, 4);
  merge(mt);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // The sun on its arc across the sky in front, and a cloud drifting across.
  const sunPos = (t) => { const a = Math.PI * clamp01((t - 0.5) / 23); return [-6 * Math.cos(a), 1.5 + 5.5 * Math.sin(a), 6]; };
  const sn = node("sun", life);
  box(sn, 0.9, 0.9, 0.9, M.sun);
  box(sn, 1.3, 0.25, 0.25, M.sun);
  box(sn, 0.25, 1.3, 0.25, M.sun);
  tracks.push(track("sun", "position", DUR, sunPos, 20));
  tracks.push(track("sun", "scale", DUR, (t) => 0.3 + 0.7 * sunUp(t), 20));
  const cl = node("cloud", life);
  for (const [x, y, s] of [[0, 0, 1.2], [0.9, 0.2, 0.9], [-0.9, 0.1, 0.8]]) box(cl, s * 1.4, s * 0.7, s, M.cloud, x, y, 0);
  tracks.push(track("cloud", "position", DUR, (t) => [-8 + 16 * clamp01((t - 7.5) / 7), 4.6, 4], 20));
  tracks.push(track("cloud", "scale", DUR, (t) => onBetween(t, 7.5, 14.5, 0.6), 20));
  // Rays onto the panels while the sun is up and not behind the cloud.
  const rays = node("rays", life);
  for (const u of [-1.2, 0, 1.2]) tracks.push(...arrowStream(`ray${u}`.replace(/[.-]/g, "n"), rays, [[u * 0.6, 6.0, 4.8], onPanel(u, PH, 0.15)], 2, 2, DUR, M.ray, 0.4));
  tracks.push(track("rays", "scale", DUR, (t) => (output(t) > 0.45 ? 1 : 0), 20));
  // DC down the strings to the inverter; AC out through the meter and up the pole.
  const dc = node("dc_flow", life);
  tracks.push(...arrowStream("dc", dc, DCP.map((p) => [p[0], p[1] + 0.06, p[2]]), 4, 2, DUR, M.dc, 0.3));
  tracks.push(track("dc_flow", "scale", DUR, (t) => (output(t) > 0.3 ? 1 : 0), 20));
  const ac = node("ac_flow", life);
  tracks.push(...arrowStream("ac", ac, [[IX + 0.65, IY0 + 0.28, 0.05], [MX - 0.3, IY0 + 0.28, 0.05], [MX + 0.3, IY1 - 0.35, 0.05], [MX + 0.85, IY1 - 0.25, -0.05], [MX + 0.85, 3.4, -0.1], [MX + 1.9, 3.28, -0.15]], 4, 2, DUR, M.ac, 0.3));
  tracks.push(track("ac_flow", "scale", DUR, (t) => (output(t) > 0.3 ? 1 : 0), 20));
  // The switches flicker, and the screen draws the AC wave they make, scaled by the power.
  const sw = node("switching", life);
  for (let k = 0; k < 4; k++) {
    const s = node(`switch_${k}`, sw, IX - 0.36 + k * 0.13, IY0 + 0.67, -0.06);
    box(s, 0.08, 0.1, 0.02, M.ac);
    tracks.push(track(`switch_${k}`, "scale", DUR, (t) => (output(t) > 0.3 && Math.sin(t * 37 + k * 1.7) > 0 ? 1 : 0), 30));
  }
  const wave = node("wave", life, IX, IY0 + 1.285, -0.19);
  for (let i = 0; i < 9; i++) {
    const b = node(`wave_${i}`, wave, -0.3 + i * 0.075, 0, 0);
    box(b, 0.05, 0.035, 0.01, M.ac);
    tracks.push(track(`wave_${i}`, "position", DUR, (t) => [-0.3 + i * 0.075, 0.1 * output(t) * Math.sin(i * 0.8 - t * 6), 0], 30));
  }
  // The meter's disc turns as energy goes out.
  const md = node("meter_disc", life, MX, IY0 + 0.5, 0.19);
  box(md, 0.16, 0.03, 0.01, M.led);
  let acc = 0;
  const steps = [];
  for (let i = 0; i <= 480; i++) { steps.push(acc); acc += output((i / 480) * DUR) / 480; }
  const discTurns = Math.max(1, Math.round(acc * 8));
  tracks.push(track("meter_disc", "rotation", DUR, (t) => [0, 0, -(steps[Math.min(480, Math.round((t / DUR) * 480))] / acc) * discTurns * TAU], 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const SOLAR = {
  id: "solar",
  world: "power",
  build: buildSolar,
  clip: "how_it_works",
  available: true,
  display: 6.4,
  views: { explore: [1.6, 2.8, 5.4], how: [0.6, 3.2, 6.8], build: [7.5, 9.5, 11.5] },
  parts: ["footings", "frame", "panels", "strings", "inverter", "meter"],
  steps: [["footings"], ["frame"], ["panels"], ["strings"], ["inverter"], ["meter"]],
  tutorial: { parts: 7, tools: 6, steps: 6 },
};
