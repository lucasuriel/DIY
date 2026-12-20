// TRACTOR: engine, gearbox, power take-off and the hydraulic arms that lift the plough (12 s loop).
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { movingFloor } from "../robots/kit.js";
import {
  arrowStream,
  box,
  cyl,
  hose,
  mat,
  merge,
  node,
  onBetween,
  pipe,
  span,
  track,
} from "../structures/sk.js";
import { ring, spinTrack, wheel } from "./kit.js";
const DUR = 12;
const REAR_R = 0.8;
const FRONT_R = 0.46;
const REAR_X = -0.75;
const FRONT_X = 1.55;
const lift = (e) => onBetween(e, 2, 8, 1);
function buildTractor() {
  const scene = new THREE.Group();
  const root = node("tractor", scene);
  const M = {
    paint: mat("#3a8a5a", {
      noise: 3,
    }),
    yellow: mat("#e0b040", {
      noise: 3,
    }),
    hood: mat("#3a8a5a", {
      plain: true,
      glass: 0.32,
    }),
    dark: mat("#2b2b35", {
      noise: 2,
    }),
    tyre: mat("#1c1c22", {
      noise: 3,
    }),
    rim: mat("#e0b040", {
      noise: 2,
    }),
    engine: mat("#5a5f64", {
      noise: 3,
    }),
    steel: mat("#9aa3a8", {
      noise: 2,
    }),
    seat: mat("#24242c", {
      noise: 2,
    }),
    glass: mat("#9ac8d8", {
      plain: true,
      glass: 0.25,
    }),
    oil: mat("#d07a30", {
      noise: 2,
    }),
    red: mat("#c8402e", {
      noise: 2,
    }),
    soil: mat("#6b4a2a", {
      noise: 6,
    }),
    lamp: mat("#fff2c8", {
      plain: true,
      glow: "#ffe9a8",
    }),
    hyd: mat("#ffa040", {
      plain: true,
      glow: "#ff8a20",
    }),
    power: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    smoke: mat("#6a6f74", {
      plain: true,
      glass: 0.6,
    }),
  };
  const r = node("chassis", root);
  span(r, [1.1, 0.42, -0.25], [2.2, 0.62, 0.25], M.dark);
  span(r, [2.15, 0.35, -0.35], [2.3, 0.95, 0.35], M.yellow);
  for (let e = 0; e < 5; e++) span(r, [2.3, 0.4 + e * 0.11, -0.3], [2.42, 0.49 + e * 0.11, 0.3], M.dark);
  merge(r);
  const i = node("engine", root);
  span(i, [0.3, 0.6, -0.22], [1.4, 1.05, 0.22], M.engine);
  span(i, [0.35, 1.05, -0.18], [1.35, 1.2, 0.18], M.engine);
  for (let e = 0; e < 4; e++) cyl(i, 0.05, 0.08, M.dark, 0.5 + e * 0.25, 1.24, 0, "y", 10);
  span(i, [1.85, 0.62, -0.3], [1.95, 1.22, 0.3], M.dark);
  const a = node("engine_fan", i, 1.72, 0.9, 0);
  for (let e = 0; e < 6; e++)
    box(a, 0.02, 0.34, 0.08, M.steel, 0, 0.17, 0, (e / 6) * Math.PI * 2, 0, 0).position.set(
      0,
      0.17 * Math.cos((e / 6) * Math.PI * 2),
      0.17 * Math.sin((e / 6) * Math.PI * 2),
    );
  cyl(i, 0.12, 0.35, M.dark, 0.9, 1.45, -0.18, "y", 12);
  pipe(
    i,
    [
      [0.6, 1.1, 0.25],
      [0.6, 1.3, 0.3],
      [0.6, 2.1, 0.3],
    ],
    0.05,
    M.dark,
    10,
  );
  cyl(i, 0.07, 0.1, M.dark, 0.6, 2.12, 0.3, "y", 10);
  span(i, [0.2, 1.3, -0.4], [2, 1.36, 0.4], M.paint);
  span(i, [0.2, 0.6, -0.42], [2, 1.32, -0.38], M.paint);
  span(i, [1.98, 0.6, -0.4], [2.04, 1.32, 0.4], M.dark);
  for (let e = 0; e < 6; e++) span(i, [2.04, 0.66 + e * 0.11, -0.36], [2.05, 0.7 + e * 0.11, 0.36], M.steel);
  for (const e of [-1, 1]) box(i, 0.04, 0.12, 0.16, M.lamp, 2.02, 1.15, e * 0.25);
  merge(i);
  const o = node("transmission", root);
  span(o, [-0.5, 0.55, -0.3], [0.32, 1, 0.3], M.paint);
  cyl(o, 0.35, 0.7, M.paint, REAR_X, REAR_R, 0, "z", 16);
  cyl(o, 0.12, 1.9, M.dark, REAR_X, REAR_R, 0, "z", 12);
  for (const e of [-1, 1]) cyl(o, 0.2, 0.2, M.paint, REAR_X, REAR_R, e * 0.55, "z", 14);
  merge(o);
  const s = node("front_axle_beam", node("front_axle", root), FRONT_X, FRONT_R, 0);
  cyl(s, 0.07, 1.4, M.dark, 0, 0, 0, "z", 10);
  cyl(s, 0.08, 0.2, M.steel, 0, 0.08, 0, "x", 10);
  pipe(
    s,
    [
      [-0.2, -0.05, -0.6],
      [-0.2, -0.05, 0.6],
    ],
    0.02,
    M.steel,
    6,
  );
  for (const e of [-1, 1])
    wheel(s, `front_axle_w${e > 0 ? "l" : "r"}`, FRONT_R, 0.26, M, 0, 0, e * 0.75, {
      spokes: 5,
    });
  const c = node("wheels", root);
  for (const e of [-1, 1]) {
    const t = wheel(c, `wheels_${e > 0 ? "l" : "r"}`, REAR_R, 0.42, M, REAR_X, REAR_R, e * 0.82, {
      spokes: 6,
      rim: 0.62,
    });
    for (let e = 0; e < 16; e++) {
      const r = (e / 16) * Math.PI * 2;
      const i = box(t, 0.12, 0.08, 0.42, M.tyre, Math.cos(r) * 0.78, Math.sin(r) * 0.78, 0);
      i.rotation.z = r;
    }
    ring(c, 0.88, 0.05, M.paint, REAR_X, REAR_R, e * 0.82, "z", 16, Math.PI * 0.6).rotation.z = 0.3;
  }
  const l = node("cab", root);
  for (const [e, t] of [
    [-1.25, -0.6],
    [-1.25, 0.6],
    [0.15, -0.6],
    [0.15, 0.6],
  ])
    pipe(
      l,
      [
        [e, 1, t],
        [e, 2.55, t],
      ],
      0.04,
      M.dark,
      8,
    );
  span(l, [-1.35, 2.55, -0.7], [0.25, 2.65, 0.7], M.paint);
  for (const e of [-1, 1]) span(l, [-1.25, 1.1, e * 0.6 - 0.01], [0.15, 2.5, e * 0.6 + 0.01], M.glass);
  span(l, [0.14, 1.3, -0.6], [0.16, 2.5, 0.6], M.glass);
  span(l, [-1.3, 0.98, -0.6], [0.2, 1.05, 0.6], M.dark);
  span(l, [-0.95, 1.4, -0.25], [-0.5, 1.5, 0.25], M.seat);
  span(l, [-1, 1.4, -0.25], [-0.9, 2, 0.25], M.seat);
  pipe(
    l,
    [
      [-0.1, 1.05, 0],
      [-0.25, 1.75, 0],
    ],
    0.03,
    M.dark,
    8,
  );
  ring(l, 0.18, 0.02, M.dark, -0.27, 1.8, 0, "y", 16).rotation.z = 0.5;
  for (const e of [0.3, 0.38])
    pipe(
      l,
      [
        [-0.6, 1.3, e],
        [-0.5, 1.6, e],
      ],
      0.012,
      M.red,
      4,
    );
  merge(l);
  const u = node("hydraulics", root);
  span(u, [0.25, 0.55, 0.22], [0.45, 0.75, 0.32], M.oil);
  const d = hose(
    u,
    [
      [0.35, 0.75, 0.3],
      [0, 1.1, 0.33],
      [-0.6, 1.12, 0.3],
      [-1.05, 1.15, 0.2],
    ],
    0.02,
    M.oil,
    6,
  );
  cyl(node("hydraulics_cyl", u, -1.05, 1.1, 0.2), 0.06, 0.4, M.yellow, 0, -0.2, 0, "y", 10);
  const f = node("hydraulics_arms", u, -1.05, 1.15, 0);
  for (const e of [-1, 1])
    pipe(
      f,
      [
        [0, 0, e * 0.32],
        [-0.7, -0.1, e * 0.32],
      ],
      0.035,
      M.dark,
      8,
    );
  for (const e of [-1, 1])
    pipe(
      u,
      [
        [-1, 0.55, e * 0.32],
        [-1.75, 0.5, e * 0.36],
      ],
      0.04,
      M.dark,
      8,
    );
  merge(f);
  const p = node("pto", root);
  cyl(p, 0.12, 0.12, M.yellow, -1.22, 0.62, 0, "x", 12);
  const m = node("pto_shaft", p, -1.3, 0.62, 0);
  cyl(m, 0.035, 0.22, M.steel, 0, 0, 0, "x", 6);
  for (let e = 0; e < 6; e++)
    box(m, 0.22, 0.012, 0.012, M.steel, 0, 0.03 * Math.cos(e), 0.03 * Math.sin(e), e, 0, 0);
  const h = node("plough", root);
  const g = node("plough_frame", h, -1.8, 0.45, 0);
  span(g, [-1.4, 0.1, -0.08], [0, 0.22, 0.08], M.red);
  span(g, [-0.1, -0.05, -0.36], [0.05, 0.4, 0.36], M.red);
  for (let e = 0; e < 3; e++) {
    const t = -0.3 - e * 0.45;
    pipe(
      g,
      [
        [t, 0.12, 0],
        [t - 0.1, -0.25, -0.15 + e * 0.1],
      ],
      0.03,
      M.red,
      6,
    );
    const r = box(g, 0.35, 0.18, 0.05, M.steel, t - 0.12, -0.3, -0.15 + e * 0.1, 0.4, 0.5, -0.2);
    r.userData.board = true;
  }
  span(h, [-3.4, -0.02, -0.6], [-1.5, 0.04, 0.6], M.soil);
  merge(g);
  const _ = node("life", root);
  _.scale.setScalar(0);
  const v = [track("life", "scale", DUR, () => 1)];
  const y = node("ground_r", _);
  y.rotation.y = Math.PI / 2;
  v.push(
    movingFloor(
      y,
      "ground",
      {
        floor: mat("#6b4a2a", {
          noise: 5,
        }),
        floor2: mat("#5e4024", {
          noise: 5,
        }),
      },
      (e) => 2 * Math.PI * REAR_R * 0.25 * e,
      DUR,
      {
        w: 2,
        z0: -4.5,
        z1: 4.5,
        p: 0.6,
      },
    ),
  );
  v.push(spinTrack("engine_fan", DUR, 5, "x"));
  v.push(
    spinTrack("wheels_l", DUR, 0.25),
    spinTrack("wheels_r", DUR, 0.25),
    spinTrack("front_axle_wl", DUR, 0.43),
    spinTrack("front_axle_wr", DUR, 0.43),
  );
  v.push(spinTrack("pto_shaft", DUR, 6, "x"));
  v.push(
    track(
      "front_axle_beam",
      "rotation",
      DUR,
      (e) => [0.08 * Math.sin(Math.max(0, Math.min(1, (e - 5) / 2)) * Math.PI * 2), 0, 0],
      30,
    ),
  );
  v.push(track("hydraulics_arms", "rotation", DUR, (e) => [0, 0, -0.35 * lift(e)], 30));
  v.push(track("plough_frame", "position", DUR, (e) => [-1.8, 0.45 + 0.4 * lift(e), 0], 30));
  v.push(track("hydraulics_cyl", "scale", DUR, (e) => [1, 1 - 0.3 * lift(e), 1], 30));
  const b = node("oil_g", _);
  v.push(
    ...arrowStream(
      "oil",
      b,
      d.map(([e, t, n]) => [e, t + 0.04, n + 0.04]),
      4,
      1,
      DUR,
      M.hyd,
      0.07,
    ),
  );
  v.push(
    track(
      "oil_g",
      "scale",
      DUR,
      (e) => +(onBetween(e, 1.6, 3.2, 0.2) + onBetween(e, 7.6, 9.2, 0.2) > 0.05),
      30,
    ),
  );
  v.push(
    ...arrowStream(
      "pwr",
      node("pwr_g", _),
      [
        [1.2, 0.8, 0.3],
        [0.3, 0.8, 0.35],
        [-0.4, 0.8, 0.35],
        [REAR_X, REAR_R, 0.4],
        [REAR_X, REAR_R, 0.62],
      ],
      5,
      2,
      DUR,
      M.power,
      0.1,
    ),
  );
  const x = node("smoke_g", _);
  v.push(
    ...arrowStream(
      "smoke",
      x,
      [
        [0.6, 2.2, 0.3],
        [0.55, 2.8, 0.3],
        [0.3, 3.3, 0.3],
      ],
      4,
      2,
      DUR,
      M.smoke,
      0.16,
    ),
  );
  const S = new THREE.AnimationClip("how_it_works", DUR, v);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [S],
  };
}
export const TRACTOR = {
  id: "tractor",
  build: buildTractor,
  clip: "how_it_works",
  available: true,
  display: 4.6,
  views: {
    explore: [1.4, 2.6, 5.4],
    how: [0.8, 2.6, 5],
    build: [7.5, 9.5, 11.5],
  },
  parts: ["chassis", "engine", "transmission", "front_axle", "wheels", "cab", "hydraulics", "pto", "plough"],
  steps: [
    ["chassis"],
    ["engine"],
    ["transmission"],
    ["front_axle"],
    ["wheels"],
    ["cab"],
    ["hydraulics"],
    ["pto"],
    ["plough"],
  ],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
