// SPACE STATION: a small station in orbit, built in the order stations are really assembled, one
// node per layer: the first core module (shown on a display stand), a node with docking ports, a
// habitat lab (its front is cut away so the crew can be seen), the long truss, four solar wings,
// the radiators, and a visiting crew capsule. Units are metres; +z is the front.
// How It Works (24 s loop): two astronauts float inside the habitat while lime arrows show the air
// being cleaned and circulated. Sunlight hits the wings, which turn a full circle each orbit to keep
// facing the sun; in Earth's shadow the sun goes out. Red heat arrows run from the habitat out to
// the radiators, which glow as they shed the heat into space. A crew capsule flies in and docks at
// the node's front port, then leaves again.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, person, pipe, span, track } from "../structures/sk.js";

const DUR = 24;
const YC = 2.3; // station centre height
const RM = 0.62; // module radius
const CORE = [-2.6, -0.4]; // module ends along x
const NODE = [-0.4, 0.6];
const HAB = [0.6, 3.3];
const TY = YC + 1.45; // truss height
const TX = 5.0; // truss half-length
const WING = [0.35, 2.7]; // solar wing extent along z (each side)
const SUN = [-6.5, 5.2, 2.5];
const NIGHT = [13, 19];
const PORT_Z = RM + 0.3; // the node's front docking port
const CUT = [40, 140];
const WTILT = 0.7; // the wings' resting tilt, so they face the viewer // habitat cutaway, degrees round x (0 = +y, 90 = +z)

const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
const TAU = Math.PI * 2;
const day = (t) => 1 - onBetween(t, NIGHT[0], NIGHT[1], 0.8);

// A module along x, from x0 to x1, with an optional cutaway; rings at both ends.
function module(parent, x0, x1, m, ring, cut = false) {
  const n = 16;
  const pw = ((TAU * RM) / n) * 1.06;
  for (let i = 0; i < n; i++) {
    const deg = (i + 0.5) * (360 / n);
    if (cut && deg > CUT[0] && deg < CUT[1]) continue;
    const a = (deg * Math.PI) / 180;
    box(parent, x1 - x0, pw, 0.06, m, (x0 + x1) / 2, YC + Math.cos(a) * RM, Math.sin(a) * RM, -a + Math.PI / 2, 0, 0);
  }
  for (const x of [x0, x1]) cyl(parent, RM + 0.05, 0.12, ring, x, YC, 0, "x", 16);
}

export function buildStation() {
  const scene = new THREE.Group();
  const root = node("station", scene);
  const M = {
    hull: mat("#d8d4ca", { noise: 5, line: "#c3bfb4", every: 8 }),
    ring: mat("#9aa3a8", { noise: 4 }),
    foil: mat("#c9a227", { noise: 8 }),
    dark: mat("#2b2b35", { noise: 3 }),
    stand: mat("#5a6068", { noise: 4 }),
    inner: mat("#B3AA9D", { noise: 6 }),
    rack: mat("#7E766C", { noise: 5, line: "#5a6068", every: 4 }),
    screen: mat("#7fd8ff", { plain: true, glow: "#1f4a6e" }),
    truss: mat("#9aa3a8", { noise: 4 }),
    cell: mat("#9a6a2a", { noise: 4, line: "#b8843a", every: 8 }),
    power: mat("#a8402e", { noise: 2 }),
    coolant: mat("#E6E0D2", { noise: 2 }),
    batt: mat("#5a6068", { noise: 3, line: "#7f8f9a", every: 4 }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    cellEdge: mat("#5a6068", { noise: 3 }),
    radiator: mat("#E6E0D2", { noise: 4, line: "#c3bfb4", every: 4 }),
    capsule: mat("#E6E0D2", { noise: 4 }),
    shield: mat("#7a5a40", { noise: 5 }),
    window: mat("#7fd8ff", { plain: true, glow: "#2a6090" }),
    sun: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    sunRay: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    air: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    heat: mat("#ff6a3a", { plain: true, glow: "#c8301a" }),
    glow: mat("#ff8a5a", { plain: true, glow: "#a83a1a", glass: 0.55 }),
    puff: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.7 }),
  };

  // 1. CORE MODULE: the first piece launched. It gave the young station power, steering and fuel
  // while everything else was added. (Shown on a display stand; in space nothing holds it up.)
  const co = node("core", root);
  cyl(co, 0.9, 0.12, M.stand, -1.5, 0.06, 0, "y", 10);
  cyl(co, 0.1, YC - RM - 0.06, M.stand, -1.5, (YC - RM) / 2 + 0.06, 0, "y", 6);
  module(co, CORE[0], CORE[1], M.hull, M.ring);
  cyl(co, RM * 0.7, 0.4, M.foil, CORE[0] - 0.2, YC, 0, "x", 12, RM * 0.5);
  // Its own small solar panels on short booms: the young station's first power.
  for (const s of [-1, 1]) {
    cyl(co, 0.04, 0.35, M.truss, CORE[0] + 0.9, YC, s * (RM + 0.15), "z", 5);
    span(co, [CORE[0] + 0.4, YC - 0.03, s * (RM + 0.3)], [CORE[0] + 1.4, YC + 0.03, s * (RM + 1.3)], M.cellEdge);
    span(co, [CORE[0] + 0.45, YC + 0.0, s * (RM + 0.35)], [CORE[0] + 1.35, YC + 0.05, s * (RM + 1.25)], M.cell);
  }
  merge(co);

  // 2. NODE: a short hub with hatches on every side, where modules and visiting ships connect.
  const nd = node("node", root);
  module(nd, NODE[0], NODE[1], M.hull, M.ring);
  for (const [y, z] of [[RM + 0.15, 0], [0, RM + 0.15]]) {
    cyl(nd, 0.36, 0.3, M.ring, 0.1, YC + y, z, y ? "y" : "z", 10);
    cyl(nd, 0.3, 0.32, M.dark, 0.1, YC + y, z, y ? "y" : "z", 10);
  }
  merge(nd);

  // 3. HABITAT: the lab where the crew live and work: racks of experiments, screens, sleeping bags.
  // Inside, the air is kept at the same pressure as on Earth.
  const hb = node("habitat", root);
  module(hb, HAB[0], HAB[1], M.hull, M.ring, true);
  span(hb, [HAB[0] + 0.1, YC - RM + 0.06, -RM + 0.15], [HAB[1] - 0.1, YC - RM + 0.12, RM - 0.15], M.inner); // floor
  for (let i = 0; i < 3; i++) {
    const x = HAB[0] + 0.45 + i * 0.85;
    span(hb, [x - 0.3, YC - RM + 0.12, -RM + 0.1], [x + 0.3, YC + RM - 0.15, -RM + 0.3], M.rack);
    span(hb, [x - 0.18, YC + 0.05, -RM + 0.31], [x + 0.18, YC + 0.3, -RM + 0.32], M.screen);
  }
  merge(hb);

  // 4. TRUSS: the station's backbone, a long beam that carries the solar wings and radiators far
  // out from the modules, with power cables and cooling pipes running along it.
  const tr = node("truss", root);
  span(tr, [-0.15, YC + RM, -0.15], [0.15, TY, 0.15], M.truss);
  for (const y of [TY - 0.18, TY + 0.18]) for (const z of [-0.18, 0.18]) span(tr, [-TX, y - 0.04, z - 0.04], [TX, y + 0.04, z + 0.04], M.truss);
  for (let x = -TX; x < TX; x += 0.5) {
    span(tr, [x - 0.02, TY - 0.18, -0.2], [x + 0.02, TY + 0.18, 0.2], M.truss);
  }
  for (const s of [-1, 1]) cyl(tr, 0.3, 0.3, M.dark, s * (TX - 0.4), TY, 0, "x", 10); // rotary joints
  // More struts down to the core and the habitat, so the truss is held at three points.
  for (const x of [-1.5, 1.9]) {
    span(tr, [x - 0.08, YC + RM, -0.08], [x + 0.08, TY - 0.2, 0.08], M.truss);
    span(tr, [x - 0.2, YC + RM - 0.02, -0.2], [x + 0.2, YC + RM + 0.06, 0.2], M.ring);
  }
  // Battery boxes by each wing: charged in sunlight, they power the station through the night.
  for (const s of [-1, 1]) for (const dz of [-1, 1]) {
    span(tr, [s * (TX - 1.6) - 0.3, TY - 0.15, dz * 0.24 - 0.12], [s * (TX - 1.6) + 0.3, TY + 0.2, dz * 0.24 + 0.12], M.batt);
    box(tr, 0.06, 0.05, 0.02, M.led, s * (TX - 1.6), TY + 0.1, dz * 0.37);
  }
  // The power cable: from both wings' joints, along the top of the truss, down into the node.
  pipe(tr, [[-(TX - 0.55), TY + 0.24, 0.1], [-0.12, TY + 0.24, 0.1], [-0.12, YC + RM + 0.02, 0.1]], 0.04, M.power, 4);
  pipe(tr, [[TX - 0.55, TY + 0.24, 0.1], [0.12, TY + 0.24, 0.1], [0.12, YC + RM + 0.02, 0.1]], 0.04, M.power, 4);
  merge(tr);

  // 5. SOLAR WINGS: four huge wings of solar cells at the truss ends. They turn a full circle every
  // orbit to keep facing the sun, and charge batteries for the part of each orbit in Earth's shadow.
  const so = node("solar", root);
  for (const s of [-1, 1]) {
    const w = node(`solar_${s < 0 ? "L" : "R"}`, so, s * (TX - 0.1), TY, 0);
    w.rotation.x = WTILT;
    cyl(w, 0.05, 2 * WING[1], M.truss, 0, 0, 0, "z", 6);
    for (const zs of [-1, 1]) {
      span(w, [-0.55, -0.03, zs * WING[0]], [0.55, 0.03, zs * WING[1]], M.cellEdge);
      span(w, [-0.5, 0.0, zs * (WING[0] + 0.05)], [0.5, 0.05, zs * (WING[1] - 0.05)], M.cell);
      for (let k = 1; k < 5; k++) span(w, [-0.52, 0.05, zs * (WING[0] + k * 0.47) - 0.02], [0.52, 0.06, zs * (WING[0] + k * 0.47) + 0.02], M.cellEdge);
    }
    merge(w);
  }
  merge(so);

  // 6. RADIATORS: white panels that hang off the truss. Fluid carries the heat from people and
  // machines out to them, and they glow it away into space. Without them the station would overheat.
  const ra = node("radiators", root);
  for (const s of [-1, 1]) {
    const x = s * 2.4;
    span(ra, [x - 0.05, TY - 0.2, -0.05], [x + 0.05, TY - 0.05, 0.05], M.truss);
    span(ra, [x - 0.7, TY - 0.15, -1.6], [x + 0.7, TY - 0.09, -0.3], M.radiator);
    // Coolant manifold along the radiator's edge.
    pipe(ra, [[x - 0.7, TY - 0.2, -0.32], [x + 0.7, TY - 0.2, -0.32]], 0.035, M.coolant, 4);
  }
  // The cooling loop: from the habitat up the strut, along under the truss to both radiators.
  pipe(ra, [[1.9, YC + RM + 0.06, -0.25], [1.9, TY - 0.28, -0.25], [-2.4, TY - 0.28, -0.25], [-2.4, TY - 0.2, -0.32]], 0.04, M.coolant, 4);
  pipe(ra, [[1.9, TY - 0.28, -0.25], [2.4, TY - 0.28, -0.25], [2.4, TY - 0.2, -0.32]], 0.04, M.coolant, 4);
  merge(ra);

  // 7. CREW CAPSULE: a visiting spacecraft docked at the node's front port. It brings crew and
  // supplies up, and carries the crew safely home through the atmosphere behind its heat shield.
  const cp = node("capsule", root, 0.1, YC, PORT_Z);
  cyl(cp, 0.3, 0.3, M.ring, 0, 0, 0.15, "z", 10);
  cyl(cp, 0.45, 0.9, M.capsule, 0, 0, 0.75, "z", 10, 0.3).rotation.x = -Math.PI / 2;
  cyl(cp, 0.48, 0.1, M.shield, 0, 0, 1.24, "z", 10);
  for (const s of [-1, 1]) box(cp, 0.12, 0.1, 0.05, M.window, s * 0.2, 0.18, 0.55, -0.6, 0, 0);
  merge(cp);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  const gate = (name, fn) => track(name, "scale", DUR, fn, 20);

  // Two astronauts floating in the habitat, slowly drifting and turning.
  [[HAB[0] + 0.8, "#3d5a80", 0], [HAB[0] + 1.9, "#c8693a", 2]].forEach(([x, shirt, skin], i) => {
    const a = person(`crew_${i}`, life, { shirt, skin, h: 0.62 });
    a.position.set(x, YC - 0.3, 0.1);
    tracks.push(track(`crew_${i}`, "position", DUR, (t) => [x + 0.15 * Math.sin((TAU * (t + i * 5)) / 12), YC - 0.3 + 0.1 * Math.sin((TAU * (t + i * 3)) / 8), 0.1], 20));
    tracks.push(track(`crew_${i}`, "rotation", DUR, (t) => [0.25 * Math.sin((TAU * t) / 12 + i), (TAU * (i ? -1 : 1) * t) / DUR, 0.3 * Math.sin((TAU * t) / 8)], 20));
    tracks.push(track(`crew_${i}_armL`, "rotation", DUR, (t) => [-1.2 + 0.3 * Math.sin(t * 1.3 + i), 0, -0.4], 20));
    tracks.push(track(`crew_${i}_armR`, "rotation", DUR, (t) => [-1.0 + 0.3 * Math.sin(t * 1.1 + i), 0, 0.4], 20));
    tracks.push(track(`crew_${i}_legL`, "rotation", DUR, (t) => [0.3 * Math.sin(t * 0.9 + i), 0, 0], 20));
    tracks.push(track(`crew_${i}_legR`, "rotation", DUR, (t) => [-0.3 * Math.sin(t * 0.9 + i), 0, 0], 20));
  });

  // Life support: lime arrows circulate the cleaned air round the habitat.
  tracks.push(...arrowStream("air", life, [[HAB[0] + 0.25, YC + 0.35, 0.3], [HAB[1] - 0.25, YC + 0.35, 0.3], [HAB[1] - 0.25, YC - 0.35, 0.3], [HAB[0] + 0.25, YC - 0.35, 0.3], [HAB[0] + 0.25, YC + 0.3, 0.3]], 5, 4, DUR, M.air, 0.22));

  // The solar wings turn a full circle per orbit, following the sun.
  for (const s of [-1, 1]) tracks.push(track(`solar_${s < 0 ? "L" : "R"}`, "rotation", DUR, (t) => [WTILT + (TAU * t) / DUR, 0, 0], 20));

  // The sun, and its light on the wings, in daylight only.
  const sn = node("sun", life, ...SUN);
  box(sn, 1.0, 1.0, 1.0, M.sun);
  box(sn, 1.4, 0.3, 0.3, M.sun);
  box(sn, 0.3, 1.4, 0.3, M.sun);
  tracks.push(gate("sun", (t) => 0.15 + 0.85 * day(t)));
  const sl = node("sunlight", life);
  for (const s of [-1, 1]) tracks.push(...arrowStream(`ray${s < 0 ? "L" : "R"}`, sl, [[SUN[0] + 0.6, SUN[1] - 0.4, SUN[2]], [s * (TX - 0.1), TY + 0.3, 1.4]], 3, 2, DUR, M.sunRay, 0.4));
  tracks.push(gate("sunlight", day));

  // Heat out: red arrows from the habitat along the truss to the radiators, which glow.
  for (const s of [-1, 1]) {
    tracks.push(...arrowStream(`heat${s < 0 ? "L" : "R"}`, life, [[1.9, YC + RM + 0.1, -0.25], [1.9, TY - 0.28, -0.25], [s * 2.4, TY - 0.28, -0.25], [s * 2.4, TY - 0.2, -0.32], [s * 2.4, TY - 0.2, -0.9]], 3, 3, DUR, M.heat, 0.26));
    const g = node(`rglow_${s < 0 ? "L" : "R"}`, life);
    span(g, [s * 2.4 - 0.72, TY - 0.17, -1.62], [s * 2.4 + 0.72, TY - 0.07, -0.28], M.glow);
    tracks.push(gate(`rglow_${s < 0 ? "L" : "R"}`, (t) => [1, 0.6 + 0.4 * Math.sin(t * 1.5) ** 2, 1]));
  }

  // A visit: the capsule flies in, docks at the front port, stays, then leaves again.
  const far = 5.5;
  const capZ = (t) => {
    if (t < 2) return far;
    if (t < 9) return far - (far - PORT_Z) * smooth((t - 2) / 7);
    if (t < 18) return PORT_Z;
    if (t < 23) return PORT_Z + (far - PORT_Z) * smooth((t - 18) / 5);
    return far;
  };
  tracks.push(track("capsule", "position", DUR, (t) => [0.1, YC, capZ(t)], 20));
  tracks.push(track("capsule", "scale", DUR, (t) => (t < 0.8 ? t / 0.8 : t > 23.2 ? (24 - t) / 0.8 : 1), 20));
  // Small thruster puffs while it lines up and pulls away.
  const pf = node("cap_puff", life);
  for (const s of [-1, 1]) box(pf, 0.12, 0.12, 0.25, M.puff, s * 0.5, 0.2, 0.9);
  tracks.push(track("cap_puff", "position", DUR, (t) => [0.1, YC, capZ(t)], 20));
  tracks.push(gate("cap_puff", (t) => Math.max(onBetween(t, 6, 8.8, 0.2) * (0.6 + 0.4 * Math.sin(t * 20) ** 2), onBetween(t, 18.2, 20, 0.2))));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const STATION = {
  id: "station",
  world: "space",
  build: buildStation,
  clip: "how_it_works",
  available: true,
  display: 6.4,
  views: { explore: [2.4, 3.3, 6.0], how: [1.2, 3.9, 7.6], build: [6.5, 8.5, 10.5] },
  parts: ["core", "node", "habitat", "truss", "solar", "radiators", "capsule"],
  steps: [["core"], ["node"], ["habitat"], ["truss"], ["solar"], ["radiators"], ["capsule"]],
  tutorial: { parts: 9, tools: 6, steps: 6 },
};
