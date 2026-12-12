// BRIDGE: a three-span steel girder road bridge over a small river, built in its real order, one
// node per layer: foundations, abutments, piers, bearings, girders, deck, railings and lights.
// Units are metres; +x runs along the bridge, +z is the front (the ground is cut away at the front
// so the buried footings show). How It Works (24 s loop): cars and a bus cross both ways and people
// walk the sidewalk; lime arrows carry the weight from the deck into the girders, down the piers
// and abutments and into the ground; in each span the girder bottoms glow (tension) and the tops
// glow (compression), more strongly while traffic is on that span.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, person, pipe, prism, route, span, track, vehicle, walker } from "./sk.js";

const SUP = [-17, -6, 6, 17]; // support lines: abutment, pier, pier, abutment
const SPANS = [[-17, -6], [-6, 6], [6, 17]];
const GZ = [-4.4, -2.2, 0, 2.2, 4.4]; // girder lines
const GEND = 17.6; // girder ends
const DECK = 0; // deck slab top
const ROAD = 0.08; // road surface (asphalt top)
const WALK = 0.22; // sidewalk top
const BED = -5.5; // river bed
const SEAT = -1.75; // top of pier caps and abutment seats
const GB = -1.45; // girder bottom
const GT = -0.25; // girder top (under the slab)
const EDGE = 5.6; // deck edge
const XE = 23; // ends of the ground
const ZF = 6.0; // front face of the ground (the cutaway)
const AZ = 6.9; // plane of the load arrows, in front of everything
const DUR = 24;

export function buildBridge() {
  const scene = new THREE.Group();
  const root = node("bridge", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    grass: mat("#34402a", { noise: 10 }),
    rock: mat("#5a554e", { noise: 12 }),
    water: mat("#2a5a7a", { noise: 4, glass: 0.7 }),
    concrete: mat("#9a958c", { noise: 7 }),
    capConc: mat("#a8a398", { noise: 6 }),
    slab: mat("#b5afa4", { noise: 6 }),
    steel: mat("#5f7a8a", { noise: 4 }),
    brace: mat("#4f6774", { noise: 4 }),
    plate: mat("#B3AA9D", { noise: 4 }),
    rubber: mat("#24242c", { noise: 3 }),
    asphalt: mat("#3A3834", { noise: 8 }),
    walk: mat("#c2bcb0", { noise: 5, line: "#a8a296", every: 4 }),
    paint: mat("#E6E0D2", { plain: true }),
    rail: mat("#7E766C", { noise: 4 }),
    pole: mat("#5a5a62", { noise: 3 }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    comp: mat("#3fd0ff", { plain: true, glow: "#2fb8ff" }),
  };

  // 1. FOUNDATIONS: the valley (banks, river bed and river) and the concrete footings dug into
  // firm ground under each abutment and pier. The ground stops at the front (ZF) and the footings
  // run a little past it, so they can be seen in section.
  const fd = node("foundations", root);
  const valley = [
    [-XE, -9], [XE, -9], [XE, -0.25], [18.65, -0.25], [18.65, -3.0], [16.55, -3.0], [14, BED], [3.8, BED], [3.8, -6.2],
    [-3.8, -6.2], [-3.8, BED], [-14, BED], [-16.55, -3.0], [-18.65, -3.0], [-18.65, -0.25], [-XE, -0.25],
  ];
  prism(fd, valley, ZF + 10, M.dirt, 0, 0, (ZF - 10) / 2);
  for (const s of [1, -1]) {
    span(fd, [s * 18.65, -0.25, -10], [s * XE, -0.2, ZF + 0.01], M.grass);
    span(fd, [s * 3.8, BED, -10], [s * 14, BED + 0.05, ZF + 0.01], M.grass);
    // A few rocks along the river edges.
    for (const [x, z] of [[4.6, -6], [5.4, 3.4], [10.5, -1.5], [12.5, 4.5]]) box(fd, 0.9, 0.5, 0.8, M.rock, s * x, BED + 0.25, z, 0, s * 0.6, 0);
  }
  span(fd, [-3.8, -6.2, -10], [3.8, -5.75, ZF - 0.02], M.water);
  // Footings: wide concrete pads that spread each support's load over the ground.
  for (const x of [-6, 6]) span(fd, [x - 2.0, -7.0, -6.6], [x + 2.0, BED - 0.01, 6.6], M.concrete);
  for (const s of [1, -1]) span(fd, [s * 15.9, -7.0, -6.6], [s * 19.4, BED - 0.01, 6.6], M.concrete);
  merge(fd);

  // 2. ABUTMENTS: the end supports. A wall with a seat for the girders, a back wall holding the
  // earth behind, and wing walls along the sides.
  const ab = node("abutments", root);
  for (const s of [1, -1]) {
    span(ab, [s * 16.6, BED, -5.9], [s * 17.8, SEAT, 5.9], M.concrete);
    span(ab, [s * 17.8, BED, -5.9], [s * 18.6, DECK, 5.9], M.concrete);
    for (const z of [-1, 1]) span(ab, [s * 17.8, -3.0, z * 5.6], [s * 21.5, 0.3, z * 6.1], M.concrete);
  }
  merge(ab);

  // 3. PIERS: two round columns on each footing, joined at the top by a pier cap.
  const pr = node("piers", root);
  for (const x of [-6, 6]) {
    for (const z of [-3, 3]) cyl(pr, 0.6, SEAT - 0.8 - BED, M.concrete, x, (BED + SEAT - 0.8) / 2, z, "y", 8);
    span(pr, [x - 0.9, SEAT - 0.8, -5.4], [x + 0.9, SEAT, 5.4], M.capConc);
  }
  merge(pr);

  // 4. BEARINGS: a rubber pad between steel plates under each girder on each support. They pass
  // the weight down and let the girders grow and shrink with heat.
  const br = node("bearings", root);
  for (const x of SUP) {
    for (const z of GZ) {
      span(br, [x - 0.3, SEAT, z - 0.3], [x + 0.3, SEAT + 0.05, z + 0.3], M.plate);
      span(br, [x - 0.22, SEAT + 0.05, z - 0.22], [x + 0.22, GB - 0.05, z + 0.22], M.rubber);
      span(br, [x - 0.26, GB - 0.05, z - 0.28], [x + 0.26, GB, z + 0.28], M.plate);
    }
  }
  merge(br);

  // 5. STEEL GIRDERS: five I-beams running the whole length (continuous over the piers), with
  // cross-frames between them at the supports and mid-spans.
  const gd = node("girders", root);
  for (const z of GZ) {
    span(gd, [-GEND, GB, z - 0.25], [GEND, GB + 0.08, z + 0.25], M.steel);
    span(gd, [-GEND, GB + 0.08, z - 0.04], [GEND, GT - 0.08, z + 0.04], M.steel);
    span(gd, [-GEND, GT - 0.08, z - 0.2], [GEND, GT, z + 0.2], M.steel);
    // Stiffeners over each bearing.
    for (const x of SUP) for (const d of [-1, 1]) span(gd, [x - 0.04, GB + 0.08, z + d * 0.04], [x + 0.04, GT - 0.08, z + d * 0.2], M.steel);
  }
  const cross = [...SUP, ...SPANS.map(([a, b]) => (a + b) / 2)];
  for (const x of cross) for (let i = 0; i < GZ.length - 1; i++) span(gd, [x - 0.06, GB + 0.25, GZ[i] + 0.04], [x + 0.06, GT - 0.3, GZ[i + 1] - 0.04], M.brace);
  merge(gd);

  // 6. CONCRETE DECK: the slab on the girders, then the road (asphalt and lane lines), kerbs and
  // sidewalks, carried on over the abutments onto the approach roads.
  const dk = node("deck", root);
  span(dk, [-17.75, GT, -EDGE], [17.75, DECK, EDGE], M.slab);
  for (const s of [1, -1]) span(dk, [s * 18.6, -0.25, -EDGE], [s * XE, DECK, EDGE], M.slab);
  span(dk, [-XE, DECK, -3.5], [XE, ROAD, 3.5], M.asphalt);
  for (const z of [-1, 1]) span(dk, [-XE, DECK, z * 3.5], [XE, WALK, z * EDGE], M.walk);
  for (let x = -XE + 1; x < XE - 1; x += 4) span(dk, [x, ROAD, -0.08], [x + 2, ROAD + 0.01, 0.08], M.paint);
  for (const z of [-3.25, 3.25]) span(dk, [-XE, ROAD, z - 0.07], [XE, ROAD + 0.01, z + 0.07], M.paint);
  merge(dk);

  // 7. RAILINGS AND LIGHTS: posts and rails along both edges, and lamp posts that light the road.
  const rl = node("railings_lights", root);
  const RX = 18.4;
  for (const z of [-5.5, 5.5]) {
    for (let x = -RX; x <= RX + 0.01; x += (2 * RX) / 23) span(rl, [x - 0.06, WALK, z - 0.06], [x + 0.06, WALK + 1.1, z + 0.06], M.rail);
    span(rl, [-RX, WALK + 1.02, z - 0.07], [RX, WALK + 1.14, z + 0.07], M.rail);
    span(rl, [-RX, WALK + 0.55, z - 0.04], [RX, WALK + 0.62, z + 0.04], M.rail);
  }
  const lamps = [[-12, 5.45], [0, 5.45], [12, 5.45], [-6, -5.45], [6, -5.45]];
  for (const [x, z] of lamps) {
    const s = Math.sign(z);
    cyl(rl, 0.1, 6.0, M.pole, x, WALK + 3.0, z, "y", 6);
    pipe(rl, [[x, WALK + 5.9, z], [x, WALK + 6.2, z - s * 0.4], [x, WALK + 6.2, z - s * 1.4]], 0.07, M.pole);
    span(rl, [x - 0.35, WALK + 5.95, z - s * 1.2 - 0.2], [x + 0.35, WALK + 6.15, z - s * 1.8 + 0.2], M.pole);
    span(rl, [x - 0.28, WALK + 5.9, z - s * 1.25 - 0.12], [x + 0.28, WALK + 5.95, z - s * 1.75 + 0.12], M.lit);
  }
  merge(rl);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, 1.5, 0);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Traffic: each lane loops at one steady speed, so vehicles in a lane keep their gaps and never
  // touch; the two lanes are side by side. A vehicle shrinks away at the ends of the road and
  // comes back at the other end.
  const LAP = 48; // x from -24 to 24
  const V = (2 * LAP) / DUR; // two laps per loop
  const traffic = node("traffic", life, 0, -1.5, 0);
  const fleet = [
    { id: "car_a", kind: "car", color: "#c8693a", dir: 1, off: 0 },
    { id: "bus", kind: "bus", color: "#d8a23a", dir: 1, off: 16 },
    { id: "car_b", kind: "car", color: "#3d5a80", dir: 1, off: 32 },
    { id: "car_c", kind: "car", color: "#8a2a2a", dir: -1, off: 6 },
    { id: "car_d", kind: "car", color: "#e6e0d2", dir: -1, off: 30 },
  ];
  const xOf = (f, t) => {
    const d = (V * t + f.off) % LAP;
    return f.dir > 0 ? -LAP / 2 + d : LAP / 2 - d;
  };
  for (const f of fleet) {
    const veh = vehicle(f.id, traffic, f.kind, f.color);
    f.len = veh.userData.length;
    f.w = f.kind === "bus" ? 2.5 : 1;
    const z = f.dir > 0 ? 1.75 : -1.75;
    const fade = (t) => Math.min(1, Math.max(0, (XE - f.len / 4 - Math.abs(xOf(f, t))) / 1.5 + 1));
    tracks.push(track(f.id, "position", DUR, (t) => [xOf(f, t), ROAD, z], 20));
    tracks.push(track(f.id, "rotation", DUR, () => [0, (f.dir * Math.PI) / 2, 0], 5));
    tracks.push(track(f.id, "scale", DUR, fade, 20));
    // Wheels roll with the distance driven, a whole number of turns per loop so the loop is seamless.
    const r = veh.userData.wheel;
    const turns = Math.round((V * DUR) / (2 * Math.PI * r));
    const n = veh.children.filter((c) => c.name.startsWith(`${f.id}_w`)).length;
    for (let k = 0; k < n; k++) tracks.push(track(`${f.id}_w${k}`, "rotation", DUR, (t) => [((t / DUR) * turns * 2 * Math.PI) % (2 * Math.PI), 0, 0], 20));
  }

  // How much traffic is on each span (a bus counts more than a car), from 0 to 1.
  const loadOn = ([a, b], t) => {
    let w = 0;
    for (const f of fleet) {
      const x = xOf(f, t);
      const lo = Math.max(a, x - f.len / 2);
      const hi = Math.min(b, x + f.len / 2);
      if (hi > lo) w += (f.w * (hi - lo)) / f.len;
    }
    return Math.min(1, w / 2.5);
  };

  // Bending in each span: the bottom flanges (lime) are stretched, the top flanges (blue) squeezed.
  // The glow covers the middle of the span and grows with the traffic on it.
  SPANS.forEach(([a, b], i) => {
    const c = (a + b) / 2;
    const half = (b - a) * 0.28;
    for (const [id, y0, y1, m] of [[`tension_${i}`, GB - 0.08, GB + 0.14, M.load], [`compression_${i}`, GT - 0.18, GT - 0.01, M.comp]]) {
      const g = node(id, life, c, -1.5, 0);
      for (const z of GZ) span(g, [-half, y0, z - 0.32], [half, y1, z + 0.32], m);
      merge(g);
      tracks.push(track(id, "scale", DUR, (t) => [0.3 + 0.7 * loadOn([a, b], t), 1, 1]));
    }
  });

  // The load path: deck -> girders -> along to each support -> down the piers and abutments -> ground.
  const paths = [];
  SPANS.forEach(([a, b]) => {
    const m = (a + b) / 2;
    for (const s of [a, b]) {
      const isPier = Math.abs(s) < 10;
      const xs = isPier ? s + Math.sign(m - s) * 0.45 : s;
      paths.push([[m + Math.sign(s - m) * 0.6, 1.8, AZ], [m + Math.sign(s - m) * 0.6, -0.85, AZ], [xs, -0.85, AZ], [xs, SEAT - 0.3, AZ], [xs, BED, AZ], [xs, -8.6, AZ]]);
    }
  });
  paths.forEach((pts, i) => {
    const g = node(`load_${i}`, life, 0, -1.5, 0);
    tracks.push(...arrowStream(`load_${i}_a`, g, pts, 6, 8, DUR, M.load, 1.0));
  });

  // People on the sidewalks: two on the front one, each on its own line so they pass without
  // touching, stopping to look over the railing; one on the back sidewalk.
  const folk = node("folk", life, 0, -1.5, 0);
  person("walker_a", folk, { shirt: "#5a8a5a", pants: "#2b2b35", skin: 0, hair: "#1c1410" });
  tracks.push(...walker("walker_a", route([
    [0, -10, WALK, 4.85], [10.5, 4, WALK, 4.85], [10.6, 4, WALK, 4.85, 0], [13.5, 4, WALK, 4.85], [24, -10, WALK, 4.85],
  ], Math.PI / 2), DUR));
  person("walker_b", folk, { shirt: "#ffcc22", pants: "#3d5a80", skin: 3, hair: "#2b2118", h: 1.2 });
  tracks.push(...walker("walker_b", route([
    [0, 9, WALK, 3.95], [3, 9, WALK, 3.95, 0], [3.1, 9, WALK, 3.95], [13, -3, WALK, 3.95], [13.1, -3, WALK, 3.95, 0], [16, -3, WALK, 3.95], [24, 9, WALK, 3.95],
  ], 0), DUR, { rate: 11 }));
  person("walker_c", folk, { shirt: "#c8693a", pants: "#3d5a80", skin: 1, hair: "#6b4428" });
  tracks.push(...walker("walker_c", route([
    [0, -8, WALK, -4.5], [11, 6, WALK, -4.5], [12, 6, WALK, -4.5], [23, -8, WALK, -4.5], [DUR, -8, WALK, -4.5],
  ], Math.PI / 2), DUR));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const BRIDGE = {
  id: "bridge",
  world: "yard",
  build: buildBridge,
  clip: "how_it_works",
  available: true,
  display: 6,
  views: { explore: [2.8, 2.6, 5.0], how: [0.4, 1.4, 4.4], build: [7.0, 8.5, 10.5] },
  parts: ["foundations", "abutments", "piers", "bearings", "girders", "deck", "railings_lights"],
  steps: [["foundations"], ["abutments"], ["piers"], ["bearings"], ["girders"], ["deck"], ["railings_lights"]],
  tutorial: { parts: 8, tools: 4, steps: 6 },
};
