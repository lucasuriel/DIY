// ROAD: a two-lane road on compacted soil, built in its real order, one node per layer. The block
// is a slice of road; its right end (+x) is a clean cut, a cutaway through every layer, the hump,
// the curbs, a drain and the pipes. Units are metres; the road runs along x, +z is the front.
// How It Works (24 s loop): tiny cars drive both ways; as each one rolls over the cut end, lime fans
// show its weight spreading wider through every layer down to the soil. Then rain falls: it runs
// off the hump to the curbs, along the channels and down the drains into the pipes.
import * as THREE from "three";
import { arrowStream, beam, box, cyl, mat, merge, node, onBetween, prism, span, track, vehicle } from "./sk.js";

const L = 5.5; // half the length (the block runs from -L to L along x)
const WV = 4.8; // half the width, out to the far edge of the verges
const ZC = 3.5; // half the carriageway (curb face)
const ZK = 3.65; // back of the curb
const ZB = 3.9; // edge of the sub-base and base, under the curb backing
const TOP = 0.1; // road surface at the crown
const FALL = 0.03; // the hump: the surface falls gently from the crown to each curb
const D_ASP = 0.15; // bottom of the asphalt, below the surface
const D_BASE = 0.35; // bottom of the base layer
const D_SUB = 0.65; // bottom of the sub-base (top of the compacted soil)
const D_SOIL = 0.95; // bottom of the compacted band
const VERGE = 0.08; // verge soil top (grass on it)
const CURB = 0.115; // curb top
const LANE = 1.75; // lane centre, either side of the crown
const GX = [-2.0, 5.275]; // drains along each channel (the second is cut by the end face)
const PZ = 4.35; // carrier pipes under each verge
const PY = -1.1;
const DUR = 24;

const yS = (z) => TOP - FALL * Math.abs(z); // road surface height across the road
// A band between two depths below the road surface, across z in [-zw, zw], as a profile [z, y].
const band = (d0, d1, zw) => [[-zw, yS(zw) - d0], [0, TOP - d0], [zw, yS(zw) - d0], [zw, yS(zw) - d1], [0, TOP - d1], [-zw, yS(zw) - d1]];

// Cars: 4 per lane, one every 6 s, at 1 m/s from end to end (centre spacing 6 m, cars 4.2 m long).
const V = 1.0;
const X_END = L - 2.1; // car centre when its bumper reaches an end
const RUN = (2 * X_END) / V; // seconds on the road
const RAMP = 0.4;
function carAt(c, t) {
  const u = (((t - c.te) % DUR) + DUR) % DUR;
  const on = u <= RUN;
  const d = on ? V * u : 0;
  const x = c.dir > 0 ? -X_END + d : X_END - d;
  // Hidden a moment before and after each end, so the jump back to the start is never seen.
  const sc = on ? Math.max(0, Math.min(1, (u - 0.1) / RAMP, (RUN - 0.1 - u) / RAMP)) : 0;
  return { x, d, sc };
}

export function buildRoad() {
  const scene = new THREE.Group();
  const root = node("road", scene);
  const M = {
    soil: mat("#4a3a2a", { noise: 10 }),
    compact: mat("#9a7a52", { noise: 8, line: "#866a46", every: 4 }),
    grass: mat("#3f5a2a", { noise: 12 }),
    stone: mat("#c4bcae", { noise: 22 }),
    base: mat("#8a8276", { noise: 6 }),
    asphalt: mat("#2e2e33", { noise: 8 }),
    curb: mat("#b5afa4", { noise: 6 }),
    concrete: mat("#9a958c", { noise: 7 }),
    iron: mat("#24242c", { noise: 3, line: "#4a4a52", every: 4 }),
    pipe: mat("#8c8f94", { noise: 4 }),
    bore: mat("#121216", { plain: true }),
    paint: mat("#E6E0D2", { noise: 3 }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    fanA: mat("#39FF14", { plain: true, glow: "#39FF14", glass: 0.26 }),
    fanB: mat("#39FF14", { plain: true, glow: "#1f8a0a", glass: 0.14 }),
    water: mat("#5ab0d8", { plain: true, glow: "#2a6a8a" }),
    film: mat("#5ab0d8", { plain: true, glow: "#1a3a4a", glass: 0.45 }),
    sheen: mat("#4a6a8a", { plain: true, glass: 0.16 }),
    drop: mat("#bfe4f2", { plain: true, glow: "#5a8aa0", glass: 0.75 }),
  };
  // A profile [z, y] extruded along the whole road length (x from -L to L).
  const along = (parent, pts, m, x0 = -L, x1 = L) => prism(parent, pts.map(([z, y]) => [-z, y]), x1 - x0, m, (x0 + x1) / 2, 0, 0, Math.PI / 2);

  // 1. COMPACTED SOIL: the ground, dug out into a shallow box for the road and rolled firm. The
  // rolled top band is lighter; the verges either side keep their grass.
  const sg = node("subgrade", root);
  along(sg, [[-WV, -1.35], [WV, -1.35], [WV, VERGE], [ZB, VERGE], [ZB, yS(ZB) - D_SOIL], [0, TOP - D_SOIL], [-ZB, yS(ZB) - D_SOIL], [-ZB, VERGE], [-WV, VERGE]], M.soil);
  along(sg, band(D_SUB, D_SOIL, ZB), M.compact);
  for (const s of [1, -1]) span(sg, [-L, VERGE, s * ZB], [L, 0.12, s * WV], M.grass);
  merge(sg);

  // 2. CRUSHED-STONE SUB-BASE: the thickest layer, angular stones that lock together.
  const sb = node("sub_base", root);
  along(sb, band(D_BASE, D_SUB, ZB), M.stone);
  merge(sb);

  // 3. BASE LAYER: finer, tightly packed material that gives the asphalt an even, strong bed.
  const bs = node("base", root);
  along(bs, band(D_ASP, D_BASE, ZB), M.base);
  merge(bs);

  // 4. ASPHALT SURFACE: the dark top layer, shaped with the hump (high in the middle).
  const as = node("asphalt", root);
  along(as, band(0, D_ASP, ZC), M.asphalt);
  merge(as);

  // 5. CURBS AND DRAINS: curbs with concrete backing, drain grates in the channels, the drain pots
  // below them, and a carrier pipe under each verge. The pot at the cut end is shown in section.
  const cd = node("curbs_drains", root);
  for (const s of [1, -1]) {
    const z0 = s * ZC;
    const z1 = s * ZK;
    const zb = s * ZB;
    span(cd, [-L, yS(ZK) - D_ASP, Math.min(z0, z1)], [L, CURB, Math.max(z0, z1)], M.curb);
    span(cd, [-L, yS(ZB) - D_ASP, Math.min(z1, zb)], [L, VERGE + 0.02, Math.max(z1, zb)], M.concrete);
    const gz = s * 3.275;
    for (const gx of GX) {
      const cut = gx > L - 0.5;
      const x0 = gx - 0.225;
      const x1 = cut ? L + 0.006 : gx + 0.225;
      // Pot: a concrete box under the grate, down below the layers.
      span(cd, [x0, -0.95, gz - 0.22], [x1, yS(3.3) - 0.03, gz + 0.22], M.concrete);
      span(cd, [x0, yS(ZC) - 0.005, gz - 0.225], [Math.min(x1, L), yS(3.05) + 0.012, gz + 0.225], M.iron);
      if (cut) {
        // The hollow inside of the pot, and the short pipe from it to the carrier pipe, in section.
        span(cd, [L + 0.006, -0.85, gz - 0.15], [L + 0.01, yS(3.3) - 0.1, gz + 0.15], M.bore);
        const a = [L - 0.07, -0.8, s * 3.45];
        const b = [L - 0.07, PY + 0.05, s * (PZ - 0.1)];
        box(cd, 0.15, 0.15, Math.hypot(b[1] - a[1], b[2] - a[2]), M.pipe, a[0], (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(-(b[1] - a[1]), Math.abs(b[2] - a[2])) * s);
        box(cd, 0.012, 0.07, Math.hypot(b[1] - a[1], b[2] - a[2]), M.bore, L + 0.012, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(-(b[1] - a[1]), Math.abs(b[2] - a[2])) * s);
      } else {
        const a = [gx, -0.8, s * 3.45];
        const b = [gx, PY + 0.05, s * (PZ - 0.1)];
        box(cd, 0.15, 0.15, Math.hypot(b[1] - a[1], b[2] - a[2]), M.pipe, gx, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(-(b[1] - a[1]), Math.abs(b[2] - a[2])) * s);
      }
    }
    cyl(cd, 0.15, 2 * L + 0.012, M.pipe, 0, PY, s * PZ, "x", 8);
    for (const e of [-1, 1]) cyl(cd, 0.1, 0.01, M.bore, e * (L + 0.008), PY, s * PZ, "x", 8);
  }
  merge(cd);

  // 6. LANE MARKINGS: a dashed centre line and a solid line along each edge.
  const mk = node("markings", root);
  for (const x of [-3.5, 0, 3.5]) span(mk, [x - 0.9, TOP - 0.004, -0.06], [x + 0.9, TOP + 0.015, 0.06], M.paint);
  for (const s of [1, -1]) span(mk, [-L, yS(3.05) - 0.002, s * 2.95], [L, yS(2.95) + 0.015, s * 3.05], M.paint);
  merge(mk);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, 1.5, 0);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Traffic: the front lane drives to the right (+x), the back lane to the left. Each lane is tilted
  // with the hump so all four wheels sit on the road.
  const traffic = node("traffic", life, 0, -1.5, 0);
  const lanes = [
    { s: 1, dir: 1, colors: ["#c8693a", "#3d5a80", "#E6E0D2", "#ffcc22"], off: 0 },
    { s: -1, dir: -1, colors: ["#5a8a5a", "#8a2a1a", "#7a8aa0", "#b8733a"], off: 3 },
  ];
  const cars = [];
  for (const ln of lanes) {
    const g = node(`lane_${ln.s > 0 ? "f" : "b"}`, traffic, 0, yS(LANE), ln.s * LANE);
    g.rotation.x = ln.s * Math.atan(FALL);
    ln.colors.forEach((col, k) => {
      const name = `car_${ln.s > 0 ? "f" : "b"}${k}`;
      const veh = vehicle(name, g, "car", col);
      const c = { name, veh, dir: ln.dir, te: ln.off + k * 6, s: ln.s };
      cars.push(c);
      veh.scale.setScalar(0);
      tracks.push(track(name, "position", DUR, (t) => [carAt(c, t).x, 0, 0], 20));
      tracks.push(track(name, "rotation", DUR, () => [0, (ln.dir * Math.PI) / 2, 0], 4));
      tracks.push(track(name, "scale", DUR, (t) => carAt(c, t).sc, 20));
      for (let w = 0; w < 4; w++) tracks.push(track(`${name}_w${w}`, "rotation", DUR, (t) => [carAt(c, t).d / veh.userData.wheel, 0, 0], 20));
    });
  }

  // The weight: as a car's wheels roll over the cut end, a lime fan under each wheel shows the load
  // spreading wider through each layer (asphalt, base, sub-base) and into the soil.
  const LAYERS = [0, D_ASP, D_BASE, D_SUB, 1.05];
  const halfW = (d) => 0.1 + 0.75 * d;
  for (const ln of lanes) {
    const laneCars = cars.filter((c) => c.s === ln.s);
    const load = (t) => {
      let f = 0;
      for (const c of laneCars) {
        const { x, sc } = carAt(c, t);
        f = Math.max(f, sc * Math.min(1, Math.max(0, (x + 1.3 - (L - 2.2)) / 0.6)));
      }
      return f;
    };
    for (const side of [-1, 1]) {
      const zw = ln.s * LANE + side * 0.85;
      const id = `fan_${ln.s > 0 ? "f" : "b"}${side > 0 ? "r" : "l"}`;
      const g = node(id, traffic, L + 0.015, yS(zw), zw);
      for (let i = 0; i < LAYERS.length - 1; i++) {
        const d0 = LAYERS[i];
        const d1 = LAYERS[i + 1];
        prism(g, [[-halfW(d0), -d0], [halfW(d0), -d0], [halfW(d1), -d1], [-halfW(d1), -d1]], 0.01, i % 2 ? M.fanB : M.fanA, 0, 0, 0, Math.PI / 2);
        // Bright edges: the spread at each layer boundary, and the fan's sides.
        box(g, 0.02, 0.03, 2 * halfW(d1), M.load, 0.01, -d1, 0);
        for (const e of [-1, 1]) beam(g, [0.01, -d0, e * halfW(d0)], [0.01, -d1, e * halfW(d1)], 0.02, M.load, 0.03);
      }
      const deep = LAYERS[LAYERS.length - 1];
      [0, -halfW(deep) + 0.15, halfW(deep) - 0.15].forEach((dz, k) => {
        const sa = node(`${id}_s${k}`, g, 0.04, 0, 0);
        tracks.push(...arrowStream(`${id}_s${k}a`, sa, [[0, -0.02, 0], [0, -deep + 0.08, dz]], 3, 2, DUR, M.load, 0.22));
      });
      tracks.push(track(id, "scale", DUR, load, 20));
    }
  }

  // Rain, from 9 s to 20 s. Drops that would hit a car stop on its roof.
  const RAIN = (t) => onBetween(t, 9, 20, 0.8);
  const rain = node("rain", life, 0, -1.5, 0);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const P = 0.8;
  const TOPY = 6.0;
  for (let i = 0; i < 48; i++) {
    const x = -(L - 0.3) + rnd() * (2 * L - 0.6);
    const z = -4.6 + rnd() * 9.2;
    const ph = rnd();
    const ground = Math.abs(z) < ZC ? yS(z) : Math.abs(z) < ZK ? CURB : 0.12;
    const id = `drop_${i}`;
    const d = node(id, rain, x, TOPY, z);
    box(d, 0.03, 0.4, 0.03, M.drop, 0, 0, 0);
    d.scale.setScalar(0);
    const u = (t) => (t / P + ph) % 1;
    const y = (t) => TOPY - (TOPY - (ground + 0.2)) * u(t);
    const lane = cars.filter((c) => Math.abs(z - c.s * LANE) < 1.2);
    tracks.push(track(id, "position", DUR, (t) => [x, y(t), z], 30));
    tracks.push(track(id, "scale", DUR, (t) => {
      const k = u(t);
      if (k < 0.05 || k > 0.95) return 0;
      for (const c of lane) {
        const p = carAt(c, t);
        if (p.sc > 0.02 && Math.abs(x - p.x) < 2.7 && y(t) - 0.2 < yS(LANE) + 2.0) return 0;
      }
      return RAIN(t);
    }, 30));
  }

  // Runoff, a little behind the rain: the wet road, then water running off the hump into the
  // channels, along them to the drains and down into the pipes.
  const WET = (t) => onBetween(t, 10, 22, 0.6);
  const wet = node("wet", life, 0, -1.5, 0);
  along(wet, band(-0.01, -0.004, ZC), M.sheen);
  tracks.push(track("wet", "scale", DUR, WET, 20));
  for (const s of [1, -1]) {
    const tag = s > 0 ? "f" : "b";
    // Water lying in the channel against the curb.
    const ch = node(`channel_${tag}`, life, 0, yS(3.3) - 1.5, s * 3.3);
    span(ch, [-L, -0.004, -0.19], [L, 0.008, 0.19], M.film);
    tracks.push(track(`channel_${tag}`, "scale", DUR, (t) => onBetween(t, 11, 22, 1.2), 20));
    // Water standing in the cut drain pot and running in the pipe (seen in the end face).
    const pot = node(`potwater_${tag}`, life, L + 0.012, -0.85 - 1.5, s * 3.275);
    span(pot, [0, 0, -0.15], [0.004, 0.25, 0.15], M.water);
    tracks.push(track(`potwater_${tag}`, "scale", DUR, (t) => onBetween(t, 11.5, 22.5, 1.0), 20));
    const pw = node(`pipewater_${tag}`, life, L + 0.014, PY - 1.5, s * PZ);
    span(pw, [0, -0.1, -0.08], [0.004, -0.03, 0.08], M.water);
    tracks.push(track(`pipewater_${tag}`, "scale", DUR, (t) => onBetween(t, 12, 23, 0.6), 20));

    const flow = node(`runoff_${tag}`, life, 0, -1.5, 0);
    flow.scale.setScalar(0);
    tracks.push(track(`runoff_${tag}`, "scale", DUR, (t) => onBetween(t, 10.5, 22, 0.3), 20));
    const yc = yS(3.3) + 0.07;
    const paths = [
      [[-4.2, TOP + 0.07, s * 0.2], [-4.2, yc, s * 3.2], [GX[0] - 0.1, yc, s * 3.27], [GX[0], yc - 0.45, s * 3.27]],
      [[-0.2, TOP + 0.07, s * 0.2], [-0.2, yc, s * 3.2], [GX[0] + 0.1, yc, s * 3.27], [GX[0], yc - 0.45, s * 3.27]],
      [[1.8, TOP + 0.07, s * 0.2], [1.8, yc, s * 3.2], [GX[1], yc, s * 3.27], [L + 0.08, yc - 0.1, s * 3.275], [L + 0.08, -0.82, s * 3.275], [L + 0.08, PY + 0.02, s * (PZ - 0.12)]],
      [[4.0, TOP + 0.07, s * 0.2], [4.0, yc, s * 3.2], [GX[1], yc, s * 3.27], [L + 0.08, yc - 0.1, s * 3.275], [L + 0.08, -0.82, s * 3.275], [L + 0.08, PY + 0.02, s * (PZ - 0.12)]],
    ];
    paths.forEach((pts, i) => {
      const g = node(`flow_${tag}${i}`, flow);
      tracks.push(...arrowStream(`flow_${tag}${i}a`, g, pts, 5, 6, DUR, M.water, 0.3));
    });
  }

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const ROAD = {
  id: "road",
  world: "yard",
  build: buildRoad,
  clip: "how_it_works",
  available: true,
  display: 6.0,
  views: { explore: [4.6, 3.2, 5.4], how: [6.0, 2.0, 1.6], build: [6.5, 8.0, 9.5] },
  parts: ["subgrade", "sub_base", "base", "asphalt", "curbs_drains", "markings"],
  steps: [["subgrade"], ["sub_base"], ["base"], ["asphalt"], ["curbs_drains"], ["markings"]],
  tutorial: { parts: 8, tools: 5, steps: 6 },
};
