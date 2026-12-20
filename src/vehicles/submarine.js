// SUBMARINE: the ballast tanks flood so it dives, then are blown empty so it rises (12 s loop).
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import {
  arrowStream,
  box,
  breathe,
  cyl,
  lathe,
  mat,
  merge,
  node,
  pipe,
  span,
  track,
  worker,
} from "../structures/sk.js";
import { TAU, ring, spinTrack } from "./kit.js";
const DUR = 12;
const HULL_Y = 1;
const flood = (e) => Math.min(1, Math.max(0, e / 4)) * (e < 6 ? 1 : 1 - Math.min(1, (e - 6) / 4));
function buildSubmarine() {
  const scene = new THREE.Group();
  const root = node("submarine", scene);
  const M = {
    outer: mat("#3a4550", {
      noise: 3,
      line: "#34404a",
      every: 8,
    }),
    inside: mat("#5a6068", {
      noise: 3,
    }),
    hull: mat("#6a6f74", {
      noise: 3,
    }),
    frame: mat("#8a8f94", {
      noise: 2,
    }),
    yellow: mat("#e0b040", {
      noise: 2,
    }),
    tank: mat("#b3b8bd", {
      plain: true,
      glass: 0.35,
    }),
    water: mat("#3a90d0", {
      plain: true,
      glass: 0.55,
    }),
    dark: mat("#2b2b35", {
      noise: 2,
    }),
    sail: mat("#e07a20", {
      noise: 2,
    }),
    glass: mat("#9ac8d8", {
      plain: true,
      glass: 0.3,
    }),
    panel: mat("#24242c", {
      noise: 2,
    }),
    screen: mat("#1f4a6e", {
      plain: true,
      glow: "#123a5e",
    }),
    lamp: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    battery: mat("#3a60c0", {
      noise: 2,
    }),
    motor: mat("#5a5f64", {
      noise: 3,
    }),
    copper: mat("#b0703a", {
      noise: 2,
    }),
    prop: mat("#c8a050", {
      noise: 2,
    }),
    bottle: mat("#d8d4ca", {
      noise: 2,
    }),
    seat: mat("#5a4a3a", {
      noise: 3,
    }),
    stand: mat("#3a3834", {
      noise: 2,
    }),
    sea: mat("#8ad8ff", {
      plain: true,
      glow: "#3a90d0",
      glass: 0.7,
    }),
    air: mat("#f2f8ff", {
      plain: true,
      glow: "#a0c8e8",
      glass: 0.7,
    }),
    amps: mat("#ffe94a", {
      plain: true,
      glow: "#ffd400",
    }),
  };
  const r = (e) => {
    e.rotation.z = -Math.PI / 2;
    return e;
  };
  const i = node("pressure_hull", root);
  const a = r(node("pressure_hull_shell", i, 0, HULL_Y, 0));
  lathe(
    a,
    [
      [0.05, -2.2],
      [0.32, -2.1],
      [0.5, -1.8],
      [0.5, 1.6],
      [0.32, 1.95],
      [0.05, 2.05],
    ],
    M.hull,
    0,
    TAU * 0.75,
    20,
    M.frame,
  );
  a.rotation.y = Math.PI;
  for (let e = 0; e < 8; e++) ring(i, 0.5, 0.025, M.frame, -1.6 + e * 0.45, HULL_Y, 0, "x", 20, TAU);
  merge(i);
  const o = node("ballast", root);
  const s = [
    ["ballast_fore", 2.35, 0.75],
    ["ballast_aft", -2.65, 0.7],
  ];
  for (const [e, t, r] of s) {
    const i = node(e, o, t, HULL_Y, 0);
    cyl(i, 0.62, r, M.tank, 0, 0, 0, "x", 20);
    for (const e of [-0.2, 0.2]) {
      cyl(i, 0.05, 0.08, M.dark, e, -0.62, 0, "y", 8);
      cyl(i, 0.05, 0.12, M.yellow, e, 0.64, 0, "y", 8);
    }
    const a = node(`${e}_water`, i, 0, -0.6, 0);
    span(a, [-r / 2 + 0.03, 0, -0.5], [r / 2 - 0.03, 1.2, 0.5], M.water);
    a.scale.set(1, 0.08, 1);
  }
  const c = node("outer_hull", root);
  lathe(
    r(node("outer_hull_skin", c, 0, HULL_Y, 0)),
    [
      [0.02, -3.6],
      [0.25, -3.35],
      [0.55, -2.6],
      [0.7, -1.6],
      [0.72, 0],
      [0.72, 1.8],
      [0.62, 2.6],
      [0.35, 3],
      [0.02, 3.15],
    ],
    M.outer,
    Math.PI / 2,
    Math.PI,
    24,
    M.inside,
  );
  for (let e = 0; e < 6; e++) cyl(c, 0.045, 0.02, M.dark, -1.5 + e * 0.6, 0.28, 0, "y", 8);
  merge(c);
  const l = node("sail", root);
  span(l, [0.3, 1.6, -0.16], [1.3, 2.4, 0.16], M.sail);
  cyl(l, 0.16, 0.08, M.sail, 1.3, 2, 0, "y", 16).scale.set(1, 10, 1);
  cyl(l, 0.2, 0.04, M.dark, 0.6, 2.42, 0, "y", 16);
  const u = node("sail_periscope", l, 1, 2.4, 0);
  cyl(u, 0.04, 0.6, M.dark, 0, 0.3, 0, "y", 10);
  span(u, [0, 0.55, -0.04], [0.12, 0.65, 0.04], M.dark);
  for (const e of [-1, 1]) span(l, [0.75, 2.08, e * 0.16], [1.05, 2.12, e * 0.55], M.sail);
  cyl(l, 0.25, 0.1, M.glass, 3, HULL_Y, 0, "x", 16);
  const d = node("control_room", root);
  span(d, [-0.6, 0.5800000000000001, -0.4], [1.6, 0.62, 0.4], M.frame);
  span(d, [1.3, 0.62, -0.3], [1.45, 1.3, 0.3], M.panel);
  for (const e of [-0.18, 0, 0.18]) cyl(d, 0.05, 0.02, M.screen, 1.29, 1.12, e, "x", 12);
  for (const e of [-0.2, -0.1, 0.1, 0.2]) box(d, 0.02, 0.03, 0.03, M.lamp, 1.29, 0.9, e);
  for (const e of [-0.2, 0.2]) {
    span(d, [0.7, 0.62, e - 0.12], [0.95, 0.75, e + 0.12], M.seat);
    span(d, [0.65, 0.62, e - 0.12], [0.72, 1.05, e + 0.12], M.seat);
  }
  cyl(d, 0.05, 0.5, M.dark, 1, 1.15, 0, "y", 10);
  merge(d);
  const f = node("battery", root);
  for (let e = 0; e < 6; e++)
    for (const t of [-0.18, 0, 0.18])
      span(f, [-1.4 + e * 0.3, 0.6, t - 0.07], [-1.18 + e * 0.3, 0.8200000000000001, t + 0.07], M.battery);
  merge(f);
  const p = node("motor", root);
  cyl(p, 0.3, 0.6, M.motor, -1.75, HULL_Y, 0, "x", 18);
  for (let e = 0; e < 5; e++) ring(p, 0.3, 0.02, M.copper, -1.97 + e * 0.11, HULL_Y, 0, "x", 18);
  cyl(node("motor_shaft", p, -2.6, HULL_Y, 0), 0.05, 1.4, M.frame, 0, 0, 0, "x", 10);
  pipe(
    p,
    [
      [-1.2, 0.8, 0.1],
      [-1.5, 0.9, 0.2],
    ],
    0.025,
    M.copper,
    6,
  );
  const m = node("propeller", root);
  const h = node("propeller_blades", m, -3.5, HULL_Y, 0);
  for (let e = 0; e < 5; e++) {
    const t = (e / 5) * TAU;
    const r = box(h, 0.04, 0.34, 0.14, M.prop, 0, 0.2 * Math.cos(t), 0.2 * Math.sin(t), t, 0, 0);
    r.rotation.y = 0.5;
  }
  cyl(h, 0.07, 0.14, M.prop, 0, 0, 0, "x", 12);
  span(m, [-3.35, 0.25, -0.03], [-3, 1.75, 0.03], M.sail);
  span(m, [-3.35, 0.97, -0.75], [-3, 1.03, 0.75], M.sail);
  span(node("propeller_rudder", m, -3.35, HULL_Y, 0), [-0.15, 0.1, -0.03], [0, 0.72, 0.03], M.yellow);
  const g = node("propeller_planes", m, -3.35, HULL_Y, 0);
  span(g, [-0.15, -0.02, 0.1], [0, 0.02, 0.72], M.yellow);
  span(g, [-0.15, -0.02, -0.72], [0, 0.02, -0.1], M.yellow);
  const _ = node("air", root);
  for (const e of [-0.3, 0.3]) cyl(_, 0.09, 0.9, M.bottle, 1.8, 1.2, e * 0.7, "x", 12);
  const v = [
    [2.2, 1.25, 0.2],
    [2.35, 1.4, 0.2],
  ];
  const y = [
    [1.4, 1.25, 0.2],
    [0, 1.42, 0.25],
    [-2, 1.42, 0.25],
    [-2.65, 1.4, 0.2],
  ];
  pipe(_, v, 0.02, M.yellow, 6);
  pipe(_, y, 0.02, M.yellow, 6);
  merge(_);
  const b = node("life", root);
  b.scale.setScalar(0);
  const x = [track("life", "scale", DUR, () => 1)];
  span(
    b,
    [-4.2, -0.06, -1.6],
    [3.8, 0, 1.6],
    mat("#6a6650", {
      noise: 8,
    }),
  );
  for (const [e, t, n] of [
    [-2.6, -0.9, 0.4],
    [1.8, 1, 0.3],
    [2.9, -1.1, 0.5],
    [-1.2, 1.2, 0.25],
  ])
    span(
      b,
      [e - n / 2, 0, t - n / 2],
      [e + n / 2, n * 0.5, t + n / 2],
      mat("#4a4838", {
        noise: 6,
      }),
    );
  worker("sub_pilot", b, 0.82, 0.2, Math.PI / 2, {
    y: 0.38,
    sit: true,
    vest: null,
    hat: null,
    shirt: "#e07a20",
  }).scale.setScalar(0.8);
  worker("sub_eng", b, 0.82, -0.2, Math.PI / 2, {
    y: 0.38,
    sit: true,
    vest: null,
    hat: null,
    shirt: "#3a60c0",
    tablet: true,
  }).scale.setScalar(0.8);
  x.push(
    ...breathe("sub_pilot", DUR, {
      look: 0.3,
    }),
    ...breathe("sub_eng", DUR, {
      look: 0.2,
      t0: 1.5,
    }),
  );
  x.push(track("sub_pilot_armR", "rotation", DUR, (e) => [-1.3 + 0.1 * Math.sin(e * 2), 0, 0]));
  for (const [e] of s) x.push(track(`${e}_water`, "scale", DUR, (e) => [1, 0.08 + 0.9 * flood(e), 1], 30));
  x.push(spinTrack("propeller_blades", DUR, 2, "x"), spinTrack("motor_shaft", DUR, 2, "x"));
  x.push(track("propeller_planes", "rotation", DUR, (e) => [0, 0, 0.25 * Math.sin((e / DUR) * TAU * 2)], 30));
  x.push(track("propeller_rudder", "rotation", DUR, (e) => [0, 0.2 * Math.sin((e / DUR) * TAU), 0], 30));
  x.push(track("sail_periscope", "rotation", DUR, (e) => [0, (e / DUR) * TAU, 0], 30));
  const S = node("dive_g", b);
  for (const [e, t] of s) {
    x.push(
      ...arrowStream(
        `${e}_in`,
        S,
        [
          [t, -0.10000000000000009, 0.3],
          [t, 0.44999999999999996, 0.3],
        ],
        2,
        1,
        DUR,
        M.sea,
        0.12,
      ),
    );
    x.push(
      ...arrowStream(
        `${e}_out`,
        S,
        [
          [t, 1.6, 0],
          [t, 2.4, 0],
        ],
        2,
        1,
        DUR,
        M.air,
        0.12,
      ),
    );
  }
  x.push(track("dive_g", "scale", DUR, (e) => +(e > 0.2 && e < 4.2), 30));
  const C = node("surf_g", b);
  x.push(
    ...arrowStream(
      "airF",
      C,
      v.map(([e, t, n]) => [e, t + 0.04, n + 0.04]),
      2,
      1,
      DUR,
      M.air,
      0.07,
    ),
  );
  x.push(
    ...arrowStream(
      "airA",
      C,
      y.map(([e, t, n]) => [e, t + 0.04, n + 0.04]),
      5,
      1,
      DUR,
      M.air,
      0.07,
    ),
  );
  for (const [e, t] of s)
    x.push(
      ...arrowStream(
        `${e}_blow`,
        C,
        [
          [t, 0.44999999999999996, -0.3],
          [t, -0.19999999999999996, -0.3],
        ],
        2,
        1,
        DUR,
        M.sea,
        0.12,
      ),
    );
  x.push(track("surf_g", "scale", DUR, (e) => +(e > 6.2 && e < 10.2), 30));
  x.push(
    ...arrowStream(
      "amps",
      node("amps_g", b),
      [
        [-1, 0.85, 0.15],
        [-1.2, 0.85, 0.15],
        [-1.5, 0.95, 0.25],
      ],
      2,
      1,
      DUR,
      M.amps,
      0.06,
    ),
  );
  const w = new THREE.AnimationClip("how_it_works", DUR, x);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [w],
  };
}
export const SUBMARINE = {
  id: "submarine",
  build: buildSubmarine,
  clip: "how_it_works",
  available: true,
  display: 5,
  views: {
    explore: [1.6, 2.4, 5.2],
    how: [1, 2.4, 4.8],
    build: [7.5, 9.5, 11.5],
  },
  parts: [
    "pressure_hull",
    "ballast",
    "outer_hull",
    "sail",
    "control_room",
    "battery",
    "motor",
    "propeller",
    "air",
  ],
  steps: [
    ["pressure_hull"],
    ["ballast"],
    ["control_room"],
    ["battery"],
    ["motor"],
    ["air"],
    ["outer_hull"],
    ["sail"],
    ["propeller"],
  ],
  tutorial: {
    parts: 6,
    tools: 5,
    steps: 6,
  },
};
