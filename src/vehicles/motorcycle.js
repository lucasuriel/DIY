// MOTORCYCLE: engine, chain drive, suspension and wheels, with a 12 s How It Works loop. Units are metres.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { movingFloor } from "../robots/kit.js";
import { arrowStream, box, cyl, hose, mat, merge, node, pipe, prism, span, track } from "../structures/sk.js";
import { TAU, ring, spinTrack, wheel } from "./kit.js";
const DUR = 12;
const WHEEL_R = 0.32;
const FRONT_X = 1.42 / 2;
const REAR_X = -1.42 / 2;
const CRANK_TURNS = 3;
const crankAngle = (e) => e * CRANK_TURNS * TAU;
function buildMotorcycle() {
  const scene = new THREE.Group();
  const root = node("motorcycle", scene);
  const M = {
    frame: mat("#2b2b35", {
      noise: 3,
    }),
    paint: mat("#c8402e", {
      noise: 3,
    }),
    paint2: mat("#E6E0D2", {
      noise: 2,
    }),
    tyre: mat("#1c1c22", {
      noise: 2,
    }),
    rim: mat("#b3b8bd", {
      noise: 2,
    }),
    hub: mat("#9aa3a8", {
      noise: 2,
    }),
    dark: mat("#3a3834", {
      noise: 2,
    }),
    alu: mat("#c8ccd0", {
      noise: 2,
    }),
    engine: mat("#6a6f74", {
      noise: 3,
    }),
    fin: mat("#8a8f94", {
      noise: 2,
    }),
    chrome: mat("#d8dce0", {
      noise: 1,
    }),
    brass: mat("#c8a050", {
      noise: 2,
    }),
    seat: mat("#24242c", {
      noise: 2,
    }),
    chain: mat("#5a5f64", {
      noise: 2,
    }),
    red: mat("#c8402e", {
      plain: true,
      glow: "#801a10",
    }),
    lamp: mat("#fff2c8", {
      plain: true,
      glow: "#ffe9a8",
    }),
    battery: mat("#3a60c0", {
      noise: 2,
    }),
    wire: mat("#d04040", {
      noise: 2,
    }),
    cut: mat("#e0b040", {
      noise: 2,
    }),
    glass: mat("#cfe0e8", {
      plain: true,
      glass: 0.3,
    }),
    fuel: mat("#ffb34a", {
      plain: true,
      glow: "#d07a10",
    }),
    gas: mat("#8a8f94", {
      plain: true,
      glow: "#3a3f44",
      glass: 0.75,
    }),
    power: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    amps: mat("#ffe94a", {
      plain: true,
      glow: "#ffd400",
    }),
    spark: mat("#bfe8ff", {
      plain: true,
      glow: "#7fd8ff",
    }),
  };
  const r = [-0.02, 0.42];
  const i = node("frame", root);
  const a = [0.5, 0.86];
  const o = [-0.24, 0.42];
  pipe(
    i,
    [
      [a[0], a[1], 0],
      [0.05, 0.9, 0],
      [-0.2, 0.78, 0],
      [o[0], o[1], 0],
    ],
    0.026,
    M.frame,
    10,
  );
  for (const e of [-0.09, 0.09])
    pipe(
      i,
      [
        [a[0] - 0.02, a[1] - 0.06, 0],
        [0.32, 0.3, e],
        [0.05, 0.22, e],
        [-0.18, 0.26, e],
        [o[0], o[1], e],
      ],
      0.02,
      M.frame,
      10,
    );
  for (const e of [-0.08, 0.08])
    pipe(
      i,
      [
        [-0.2, 0.78, e],
        [-0.62, 0.8, e],
        [-0.62, 0.74, e],
        [-0.24, 0.56, e],
      ],
      0.014,
      M.frame,
      8,
    );
  cyl(i, 0.035, 0.16, M.frame, a[0], a[1], 0, "y", 12).rotation.z = 0.42;
  cyl(i, 0.03, 0.22, M.dark, o[0], o[1], 0, "z", 12);
  merge(i);
  const s = node("engine", root);
  const c = node("engine_case", s);
  span(c, [-0.16, 0.26, -0.12], [0.14, 0.52, 0.06], M.engine);
  span(c, [-0.16, 0.26, 0.06], [0.14, 0.29, 0.1], M.cut);
  span(c, [-0.16, 0.49, 0.06], [0.14, 0.52, 0.1], M.cut);
  const l = node("engine_cylinder", s);
  l.position.set(r[0] + 0.02, r[1] + 0.1, 0);
  l.rotation.z = -0.3;
  span(l, [-0.08, 0, -0.08], [-0.06, 0.28, 0.06], M.fin);
  span(l, [0.06, 0, -0.08], [0.08, 0.28, 0.06], M.fin);
  span(l, [-0.08, 0, -0.08], [0.08, 0.28, -0.06], M.fin);
  for (let e = 0; e < 6; e++) span(l, [-0.11, 0.04 + e * 0.04, -0.1], [0.11, 0.055 + e * 0.04, 0.02], M.fin);
  span(l, [-0.1, 0.28, -0.1], [0.1, 0.36, 0.06], M.engine);
  cyl(l, 0.012, 0.06, M.chrome, 0, 0.38, -0.01, "y", 8);
  cyl(l, 0.03, 0.06, M.dark, -0.12, 0.31, -0.02, "x", 10);
  merge(l);
  const u = node("engine_crank", s, r[0], r[1], 0.04);
  cyl(u, 0.07, 0.03, M.chrome, 0, 0, 0, "z", 20);
  cyl(u, 0.015, 0.05, M.dark, 0.045, 0, 0, "z", 8);
  const d = node("engine_piston", s);
  cyl(d, 0.065, 0.07, M.alu, 0, 0, 0, "y", 16);
  for (const e of [0.02, 0]) cyl(d, 0.066, 0.008, M.dark, 0, e, 0, "y", 16);
  const f = node("engine_rod", s);
  box(f, 0.022, 0.16, 0.02, M.chrome, 0, 0.08, 0);
  merge(c);
  const p = node("drive", root);
  span(p, [-0.22, 0.28, -0.1], [-0.12, 0.44, 0.05], M.engine);
  const m = [-0.18, 0.33];
  cyl(node("drive_front", p, m[0], m[1], 0.09), 0.045, 0.015, M.chain, 0, 0, 0, "z", 12);
  const h = node("drive_rear", p, REAR_X, WHEEL_R, 0.09);
  cyl(h, 0.1, 0.012, M.chain, 0, 0, 0, "z", 24);
  for (let e = 0; e < 5; e++) box(h, 0.16, 0.02, 0.014, M.dark, 0, 0, 0, 0, 0, (e / 5) * Math.PI);
  const g = [
    [m[0], m[1] + 0.045, 0.09],
    [REAR_X, 0.42000000000000004, 0.09],
    [-0.8099999999999999, WHEEL_R, 0.09],
    [REAR_X, 0.22, 0.09],
    [m[0], m[1] - 0.045, 0.09],
    [m[0] + 0.045, m[1], 0.09],
    [m[0], m[1] + 0.045, 0.09],
  ];
  pipe(p, g, 0.008, M.chain, 6);
  const _ = node("rear_suspension", root);
  const v = node("rear_suspension_arm", _, o[0], o[1], 0);
  for (const e of [-0.07, 0.07])
    pipe(
      v,
      [
        [0, 0, e],
        [REAR_X - o[0], WHEEL_R - o[1], e],
      ],
      0.02,
      M.frame,
      8,
    );
  const y = node("rear_suspension_shock", _);
  pipe(
    y,
    [
      [-0.5, 0.42, 0],
      [-0.4, 0.7, 0],
    ],
    0.016,
    M.chrome,
    8,
  );
  for (let e = 0; e < 7; e++) ring(y, 0.03, 0.006, M.paint, -0.49 + e * 0.014, 0.45 + e * 0.035, 0, "y", 12);
  const b = node("fork", root);
  const x = node("fork_legs", b, FRONT_X, WHEEL_R, 0);
  for (const e of [-0.07, 0.07]) {
    const t = new THREE.Group();
    t.position.set(0, 0, e);
    t.rotation.z = 0.42;
    x.add(t);
    cyl(t, 0.022, 0.42, M.chrome, 0, 0.42, 0, "y", 10);
    cyl(t, 0.03, 0.3, M.dark, 0, 0.12, 0, "y", 10);
  }
  const S = node("fork_bars", b);
  box(S, 0.07, 0.04, 0.24, M.dark, a[0] - 0.04, a[1] + 0.1, 0);
  pipe(
    S,
    [
      [a[0] - 0.04, a[1] + 0.12, -0.3],
      [a[0] - 0.06, a[1] + 0.14, 0],
      [a[0] - 0.04, a[1] + 0.12, 0.3],
    ],
    0.012,
    M.chrome,
    8,
  );
  for (const e of [-0.32, 0.32]) cyl(S, 0.018, 0.1, M.seat, a[0] - 0.04, a[1] + 0.12, e, "z", 8);
  cyl(S, 0.05, 0.03, M.dark, a[0] + 0, a[1] + 0.14, 0.08, "z", 12);
  cyl(S, 0.042, 0.032, M.glass, a[0] + 0, a[1] + 0.14, 0.08, "z", 12);
  const C = node("fork_brake", b, FRONT_X, WHEEL_R, 0.08);
  cyl(C, 0.13, 0.008, M.chrome, 0, 0, 0, "z", 24);
  span(C, [0.06, 0.06, -0.015], [0.12, 0.12, 0.02], M.paint);
  merge(S);
  const w = node("wheels", root);
  wheel(w, "wheel_front", WHEEL_R, 0.1, M, FRONT_X, WHEEL_R, 0, {
    spokes: 5,
  });
  wheel(w, "wheel_rear", WHEEL_R, 0.14, M, REAR_X, WHEEL_R, 0, {
    spokes: 5,
  });
  ring(w, 0.36, 0.02, M.paint, FRONT_X, WHEEL_R, 0, "z", 16, Math.PI * 0.55).rotation.z = 0.5;
  ring(w, 0.37, 0.03, M.paint, REAR_X, WHEEL_R, 0, "z", 16, Math.PI * 0.45).rotation.z = 1.4;
  const T = node("tank", root);
  prism(
    T,
    [
      [0.4, 0.86],
      [0.36, 0.97],
      [0.22, 1.04],
      [0.02, 1.02],
      [-0.07, 0.94],
      [-0.06, 0.86],
    ],
    0.26,
    M.paint,
  );
  prism(
    T,
    [
      [0.38, 0.9],
      [0.34, 0.98],
      [0.22, 1.03],
      [0.04, 1.01],
      [-0.03, 0.95],
    ],
    0.3,
    M.paint,
  ).scale.set(1, 1, 0.8);
  cyl(T, 0.03, 0.02, M.chrome, 0.2, 1.04, 0, "y", 12);
  box(T, 0.42, 0.1, 0.26, M.seat, -0.27, 0.9, 0);
  box(T, 0.25, 0.08, 0.22, M.seat, -0.52, 0.87, 0);
  box(T, 0.3, 0.025, 0.272, M.paint2, 0.17, 0.93, 0);
  pipe(
    T,
    [
      [0.1, 0.82, 0.04],
      [0.02, 0.72, 0.05],
      [-0.06, 0.62, 0.06],
    ],
    0.006,
    M.dark,
    6,
  );
  merge(T);
  const E = node("exhaust", root);
  const D = hose(
    E,
    [
      [0.14, 0.6, 0.05],
      [0.22, 0.42, 0.08],
      [0.16, 0.2, 0.1],
      [-0.1, 0.18, 0.12],
      [-0.4, 0.28, 0.14],
      [-0.62, 0.4, 0.14],
    ],
    0.025,
    M.chrome,
    10,
  );
  cyl(E, 0.055, 0.34, M.chrome, -0.7, 0.43, 0.14, "x", 16).rotation.z = Math.PI / 2 - 0.25;
  cyl(E, 0.03, 0.03, M.dark, -0.87, 0.47, 0.14, "x", 12).rotation.z = Math.PI / 2 - 0.25;
  const ee = node("electrics", root);
  span(ee, [-0.34, 0.6, -0.07], [-0.2, 0.74, 0.07], M.battery);
  box(ee, 0.02, 0.02, 0.02, M.wire, -0.24, 0.75, 0.03);
  cyl(ee, 0.08, 0.1, M.chrome, a[0] + 0.13, a[1] + 0.02, 0, "x", 16).rotation.z = Math.PI / 2;
  cyl(ee, 0.07, 0.02, M.lamp, a[0] + 0.19, a[1] + 0.02, 0, "x", 16).rotation.z = Math.PI / 2;
  box(ee, 0.03, 0.05, 0.12, M.red, -0.76, 0.86, 0);
  const O = [0.13, 0.79, -0.01];
  const k = [
    ["w_plug", [[-0.22, 0.75, 0.03], [-0.05, 0.84, 0.05], [0.08, 0.84, 0], O]],
    [
      "w_head",
      [
        [-0.22, 0.75, 0],
        [0.1, 0.84, -0.06],
        [a[0], a[1] - 0.04, -0.05],
        [a[0] + 0.12, a[1] + 0.02, -0.04],
      ],
    ],
    [
      "w_tail",
      [
        [-0.3, 0.74, -0.03],
        [-0.6, 0.82, -0.04],
        [-0.75, 0.86, -0.03],
      ],
    ],
  ];
  const A = {};
  for (const [e, t] of k) A[e] = hose(ee, t, 0.006, M.wire, 6);
  merge(ee);
  const te = node("life", root);
  te.scale.setScalar(0);
  const ne = [track("life", "scale", DUR, () => 1)];
  const re = node("ground_r", te);
  re.rotation.y = Math.PI / 2;
  ne.push(
    movingFloor(
      re,
      "ground",
      {
        floor: mat("#3a3d42", {
          noise: 5,
        }),
        floor2: mat("#34373c", {
          noise: 5,
        }),
      },
      (e) => 2 * Math.PI * WHEEL_R * 1.5 * e,
      DUR,
      {
        w: 1.6,
        z0: -4,
        z1: 4,
        p: 1,
      },
    ),
  );
  const ie = 1.5;
  ne.push(
    spinTrack("wheel_front", DUR, ie),
    spinTrack("wheel_rear", DUR, ie),
    spinTrack("drive_rear", DUR, ie),
    spinTrack("drive_front", DUR, ie * 2.2),
  );
  ne.push(spinTrack("engine_crank", DUR, CRANK_TURNS));
  const ae = new THREE.Vector2(Math.sin(0.3), Math.cos(0.3));
  const oe = 0.045;
  const se = 0.16;
  const ce = (e) => [r[0] + oe * Math.cos(-crankAngle(e) + 1.2), r[1] + oe * Math.sin(-crankAngle(e) + 1.2)];
  const le = (e) => {
    const [t, n] = ce(e);
    const i = t - r[0];
    const a = n - r[1];
    const o = i * ae.x + a * ae.y;
    const s = -i * ae.y + a * ae.x;
    const c = o + Math.sqrt(se * se - s * s);
    return [r[0] + ae.x * c, r[1] + ae.y * c];
  };
  {
    const [e, t] = le(0);
    d.position.set(e + ae.x * 0.035, t + ae.y * 0.035, 0.04);
    d.rotation.z = -0.3;
  }
  {
    const [e, t] = ce(0);
    const [n, r] = le(0);
    f.position.set(e, t, 0.065);
    f.rotation.z = Math.atan2(r - t, n - e) - Math.PI / 2;
  }
  ne.push(
    track(
      "engine_piston",
      "position",
      DUR,
      (e) => {
        const [t, n] = le(e);
        return [t + ae.x * 0.035, n + ae.y * 0.035, 0.04];
      },
      30,
    ),
  );
  ne.push(track("engine_piston", "rotation", DUR, () => [0, 0, -0.3]));
  ne.push(track("engine_rod", "position", DUR, (e) => [...ce(e), 0.065], 30));
  ne.push(
    track(
      "engine_rod",
      "rotation",
      DUR,
      (e) => {
        const [t, n] = ce(e);
        const [r, i] = le(e);
        return [0, 0, Math.atan2(i - n, r - t) - Math.PI / 2];
      },
      30,
    ),
  );
  cyl(node("spark", te, O[0] - 0.02, O[1] - 0.07, 0.04), 0.03, 0.01, M.spark, 0, 0, 0, "z", 8);
  ne.push(track("spark", "scale", DUR, (e) => +(((e * CRANK_TURNS) / 2) % 1 < 0.06), 30));
  const ue = (e) => Math.max(0, Math.sin(((e - 6) / 0.6) * Math.PI)) * +(e > 6 && e < 6.6);
  ne.push(track("fork_legs", "position", DUR, (e) => [FRONT_X, WHEEL_R + 0.03 * ue(e), 0], 30));
  ne.push(track("rear_suspension_arm", "rotation", DUR, (e) => [0, 0, -0.06 * ue(e - 0.4)], 30));
  ne.push(
    ...arrowStream(
      "fuel",
      node("fuel_g", te),
      [
        [0.1, 0.82, 0.06],
        [0.02, 0.72, 0.07],
        [-0.06, 0.62, 0.08],
        [-0.12, 0.7, 0.08],
      ],
      3,
      3,
      DUR,
      M.fuel,
      0.05,
    ),
  );
  ne.push(
    ...arrowStream(
      "exh",
      node("exh_g", te),
      [...D, [-0.9, 0.48, 0.14], [-1.05, 0.52, 0.14]],
      6,
      2,
      DUR,
      M.gas,
      0.08,
    ),
  );
  ne.push(
    ...arrowStream(
      "chain",
      node("chain_g", te),
      g.map(([e, t]) => [e, t, 0.11]),
      8,
      2,
      DUR,
      M.power,
      0.05,
    ),
  );
  for (const [e] of k)
    ne.push(
      ...arrowStream(
        `amp_${e}`,
        node(`amp_${e}_g`, te),
        A[e].map(([e, t, n]) => [e, t, n + 0.02]),
        3,
        2,
        DUR,
        M.amps,
        0.035,
      ),
    );
  const de = new THREE.AnimationClip("how_it_works", DUR, ne);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [de],
  };
}
export const MOTORCYCLE = {
  id: "motorcycle",
  build: buildMotorcycle,
  clip: "how_it_works",
  available: true,
  display: 4.2,
  views: {
    explore: [1, 2.2, 5],
    how: [0.6, 2, 4.4],
    build: [7.5, 8.5, 10.5],
  },
  parts: ["frame", "engine", "drive", "rear_suspension", "fork", "wheels", "tank", "exhaust", "electrics"],
  steps: [
    ["frame"],
    ["engine"],
    ["drive"],
    ["rear_suspension"],
    ["fork"],
    ["wheels"],
    ["tank"],
    ["exhaust"],
    ["electrics"],
  ],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
