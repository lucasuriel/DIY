// PYLON: a lattice transmission tower carrying two circuits of power lines, built in its real
// order, one node per layer: the foundations, the four legs, the cross-bracing, the arms, the
// insulator strings, the conductors (a short span each way) and the earth wire on the peak.
// Units are metres; the lines run along z (towards you and away); +z is the front.
// How It Works (24 s loop): lime arrows race along the six conductors: power on its way from the
// transformer to a city far away. The wires swing gently in the wind, held clear of the steel by
// the insulators. Then a storm: lightning strikes the earth wire on top, and yellow arrows carry
// it down through the steel tower into the ground, so the power lines below are never hit.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, span, track } from "../structures/sk.js";
import { TAU } from "./pk.js";

const DUR = 24;
const H = 10.4; // top of the body
const PEAK = 11.4;
const SPAN = 5.2; // the conductors run this far each way
const SAG = 1.4;
const ARMS = [[9.4, 2.2], [8.0, 2.9], [6.6, 2.4]]; // [height, reach] of each pair of arms
const INS = 0.95; // insulator string length
const STRIKE = 12; // lightning
// Half-width of the tower at height y: wide at the foot, narrowing to the waist, then straight.
const half = (y) => (y < 6 ? 1.5 - (1.05 * y) / 6 : 0.45 - (0.1 * (y - 6)) / (H - 6));
const sway = (t, k) => 0.05 * Math.sin((TAU * 3 * t) / DUR + k);

/** A square beam between two points. */
function bar(parent, a, b, w, m) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, A.distanceTo(B), w), m);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  parent.add(mesh);
  return mesh;
}
// A sagging line along z from -SPAN to SPAN, highest at z = 0 (the tower), at height y and side x.
const linePts = (x, y, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const z = -SPAN + (2 * SPAN * i) / n; return [x, y - SAG * (z / SPAN) ** 2, z]; });

export function buildPylon() {
  const scene = new THREE.Group();
  const root = node("pylon", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    ground: mat("#8a6a3a", { noise: 10 }),
    galv: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#6f7a80", { noise: 4 }),
    glass: mat("#5a8a9a", { noise: 3 }),
    cap: mat("#7E766C", { noise: 3 }),
    wire: mat("#3a3a40", { noise: 2 }),
    spacer: mat("#B3AA9D", { noise: 2 }),
    sign: mat("#ffcc22", { noise: 2 }),
    red: mat("#c8402e", { noise: 2 }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    bolt: mat("#fff2a0", { plain: true, glow: "#ffe066" }),
    surge: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    rain: mat("#7fd8ff", { plain: true, glow: "#2a6090", glass: 0.6 }),
  };
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

  // 1. FOUNDATIONS: four concrete blocks deep in the ground, one under each leg. The wind and the
  // pull of the heavy wires try to tip the tower; the blocks hold it down.
  const fd = node("foundations", root);
  span(fd, [-3.4, -0.05, -SPAN - 0.4], [3.4, 0, SPAN + 0.4], M.ground);
  for (const [sx, sz] of corners) {
    span(fd, [sx * 1.5 - 0.35, 0, sz * 1.5 - 0.35], [sx * 1.5 + 0.35, 0.3, sz * 1.5 + 0.35], M.concrete);
    span(fd, [sx * 1.5 - 0.08, 0.3, sz * 1.5 - 0.08], [sx * 1.5 + 0.08, 0.5, sz * 1.5 + 0.08], M.dark); // stub
  }
  merge(fd);

  // 2. LEGS: four main legs of galvanised angle steel, wide apart at the bottom for a steady stance,
  // closing in to a narrow waist. A spiky anti-climb guard and a danger sign keep people off.
  const lg = node("legs", root);
  const lp = [0.3, 6, H];
  for (const [sx, sz] of corners) {
    for (let i = 0; i < lp.length - 1; i++) bar(lg, [sx * half(lp[i]), lp[i], sz * half(lp[i])], [sx * half(lp[i + 1]), lp[i + 1], sz * half(lp[i + 1])], 0.14, M.galv);
  }
  for (const [sx, sz] of corners) for (let k = -2; k <= 2; k++) box(lg, 0.03, 0.25, 0.03, M.dark, sx * half(2.6) + (sz ? k * 0.08 : 0), 2.75, sz * half(2.6));
  for (const sz of [-1, 1]) {
    bar(lg, [-half(2.6), 2.6, sz * half(2.6)], [half(2.6), 2.6, sz * half(2.6)], 0.06, M.dark);
  }
  box(lg, 0.4, 0.35, 0.02, M.sign, 0, 2.1, half(2.1) + 0.02);
  box(lg, 0.06, 0.2, 0.025, M.red, 0, 2.1, half(2.1) + 0.03);
  merge(lg);

  // 3. BRACING: diagonal struts in X shapes on every face. Triangles can't change shape, so a thin
  // lattice of them makes the tower stiff and light, and lets the wind blow through.
  const br = node("bracing", root);
  const levels = [0.3, 1.8, 3.4, 5.0, 6.0, 7.3, 8.7, H];
  for (let i = 0; i < levels.length - 1; i++) {
    const y0 = levels[i];
    const y1 = levels[i + 1];
    for (const s of [-1, 1]) {
      bar(br, [-half(y0), y0, s * half(y0)], [half(y1), y1, s * half(y1)], 0.06, M.galv);
      bar(br, [half(y0), y0, s * half(y0)], [-half(y1), y1, s * half(y1)], 0.06, M.galv);
      bar(br, [s * half(y0), y0, -half(y0)], [s * half(y1), y1, half(y1)], 0.06, M.galv);
      bar(br, [s * half(y0), y0, half(y0)], [s * half(y1), y1, -half(y1)], 0.06, M.galv);
    }
    for (const s of [-1, 1]) {
      bar(br, [-half(y1), y1, s * half(y1)], [half(y1), y1, s * half(y1)], 0.06, M.galv);
      bar(br, [s * half(y1), y1, -half(y1)], [s * half(y1), y1, half(y1)], 0.06, M.galv);
    }
  }
  merge(br);

  // 4. ARMS: three pairs of cross-arms, one for each phase of the two circuits, and the peak that
  // holds the earth wire highest of all.
  const ar = node("arms", root);
  for (const [y, w] of ARMS) {
    for (const s of [-1, 1]) {
      for (const dz of [-0.35, 0.35]) {
        bar(ar, [s * half(y), y, dz], [s * w, y, 0], 0.09, M.galv);
        bar(ar, [s * half(y), y - 0.55, dz], [s * w, y, 0], 0.06, M.galv);
      }
    }
  }
  for (const [sx, sz] of corners) bar(ar, [sx * half(H), H, sz * half(H)], [0, PEAK, 0], 0.08, M.galv);
  merge(ar);

  // 5. INSULATORS: strings of glass discs hanging from the arm tips. Glass doesn't conduct, so the
  // wires hang from the tower without any power leaking into the steel. More discs for higher voltage.
  const ins = node("insulators", root);
  for (const [y, w] of ARMS) {
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        cyl(ins, 0.13, 0.05, M.glass, s * w, y - 0.12 - k * 0.14, 0, "y", 8);
        cyl(ins, 0.03, 0.09, M.cap, s * w, y - 0.19 - k * 0.14, 0, "y", 5);
      }
    }
  }
  merge(ins);

  // 6. CONDUCTORS: the power lines themselves: aluminium wound round a steel core, strong and
  // light. Each phase is a pair of wires held apart by spacers; three phases a side, two circuits.
  const cd = node("conductors", root);
  ARMS.forEach(([y, w], k) => {
    for (const s of [-1, 1]) {
      const g = node(`conductors_${k}${s < 0 ? "L" : "R"}`, cd, s * w, y - INS, 0);
      for (const dx of [-0.12, 0.12]) {
        const pts = linePts(dx, 0, 12);
        for (let i = 0; i < pts.length - 1; i++) bar(g, pts[i], pts[i + 1], 0.04, M.wire);
      }
      for (const z of [-3.5, -1.5, 1.5, 3.5]) box(g, 0.3, 0.04, 0.04, M.spacer, 0, -SAG * (z / SPAN) ** 2, z);
      box(g, 0.32, 0.08, 0.12, M.cap, 0, 0.02, 0);
      merge(g);
    }
  });
  merge(cd);

  // 7. EARTH WIRE: a single wire along the very top. It's joined to the steel, which is joined to
  // the ground, so lightning hits it first and is led safely down into the earth.
  const ew = node("earthwire", root);
  const ep = linePts(0, PEAK, 12);
  for (let i = 0; i < ep.length - 1; i++) bar(ew, ep[i], ep[i + 1], 0.03, M.wire);
  box(ew, 0.18, 0.14, 0.18, M.dark, 0, PEAK, 0);
  for (const [sx, sz] of [[1, 1]]) bar(ew, [sx * 1.5, 0.3, sz * 1.5], [sx * 1.9, -0.02, sz * 1.9], 0.04, M.cap); // earthing strap
  merge(ew);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Power racing along all six conductors.
  const pw = node("power", life);
  ARMS.forEach(([y, w], k) => {
    for (const s of [-1, 1]) {
      tracks.push(...arrowStream(`p${k}${s < 0 ? "L" : "R"}`, pw, linePts(s * w, y - INS + 0.12, 6), 4, 1.5, DUR, M.power, 0.32));
    }
  });
  tracks.push(track("power", "scale", DUR, (t) => (t < 0.5 ? t / 0.5 : 1), 20));
  // The wires swing in the wind (the arrows ride with them closely enough).
  ARMS.forEach((_, k) => {
    for (const s of ["L", "R"]) tracks.push(track(`conductors_${k}${s}`, "rotation", DUR, (t) => [0, 0, sway(t, k + (s === "L" ? 0 : 1.3))], 20));
  });

  // The storm: rain, a lightning bolt onto the earth wire, and the surge down the tower to the ground.
  const rn = node("rain", life);
  for (let i = 0; i < 14; i++) {
    const x = ((i * 37) % 13) / 13 * 6 - 3;
    const z = ((i * 53) % 11) / 11 * 8 - 4;
    const d = node(`rain_${i}`, rn, x, 10, z);
    box(d, 0.04, 0.5, 0.04, M.rain);
    tracks.push(track(`rain_${i}`, "position", DUR, (t) => [x, 13 - ((t * 9 + i * 1.7) % 13), z], 20));
  }
  tracks.push(track("rain", "scale", DUR, (t) => onBetween(t, STRIKE - 3, STRIKE + 4, 0.8), 20));
  const bolt = node("bolt", life);
  const bz = 2.6;
  const by = PEAK - SAG * (bz / SPAN) ** 2;
  const zig = [[0.6, 16, bz + 0.4], [-0.3, 14.6, bz - 0.2], [0.4, 13.2, bz + 0.3], [-0.1, by + 0.6, bz], [0, by, bz]];
  for (let i = 0; i < zig.length - 1; i++) bar(bolt, zig[i], zig[i + 1], 0.16, M.bolt);
  tracks.push(track("bolt", "scale", DUR, (t) => (t >= STRIKE && t < STRIKE + 0.5 && Math.sin((t - STRIKE) * 60) > -0.3 ? 1 : 0), 30));
  const sg = node("surge", life);
  tracks.push(...arrowStream("surge", sg, [[0, by, bz], [0, PEAK, 0], [half(H), H, half(H)], [half(6), 6, half(6)], [1.5, 0.3, 1.5], [1.9, 0, 1.9]], 5, 2, DUR, M.surge, 0.4));
  tracks.push(track("surge", "scale", DUR, (t) => onBetween(t, STRIKE + 0.1, STRIKE + 2.6, 0.2), 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const PYLON = {
  id: "pylon",
  world: "power",
  build: buildPylon,
  clip: "how_it_works",
  available: true,
  display: 6.6,
  views: { explore: [3.4, 4.4, 6.6], how: [4.2, 4.8, 7.6], build: [9, 12, 14] },
  parts: ["foundations", "legs", "bracing", "arms", "insulators", "conductors", "earthwire"],
  steps: [["foundations"], ["legs"], ["bracing"], ["arms"], ["insulators"], ["conductors"], ["earthwire"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
