// AIRPLANE: a small single-propeller plane. How It Works (12 s loop) shows the elevator (pitch), then
// the ailerons (roll), then the rudder (yaw), each with its own arrows. Units are metres.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { movingFloor } from "../robots/kit.js";
import {
  arrowStream,
  box,
  breathe,
  cyl,
  lathe,
  mat,
  merge,
  node,
  onBetween,
  pipe,
  prism,
  span,
  track,
  worker,
} from "../structures/sk.js";
import { spinTrack, wheel } from "./kit.js";
const DUR = 12;
const BODY_Y = 1.35;
const WING_Y = 2.05;
const HALF_SPAN = 5.4;
const pitch = (e) => 0.35 * onBetween(e, 2.6, 4.4, 0.5);
const roll = (e) => 0.4 * onBetween(e, 5.6, 7.4, 0.5);
const yaw = (e) => 0.45 * onBetween(e, 8.6, 10.4, 0.5);
function buildAirplane() {
  const scene = new THREE.Group();
  const root = node("airplane", scene);
  const M = {
    skin: mat("#E6E0D2", {
      noise: 3,
      line: "#d2ccbe",
      every: 8,
    }),
    inside: mat("#8f8a80", {
      noise: 4,
    }),
    white: mat("#f2f0e6", {
      noise: 2,
    }),
    stripe: mat("#3a60c0", {
      noise: 2,
    }),
    red: mat("#c8402e", {
      noise: 2,
    }),
    frame: mat("#9aa3a8", {
      noise: 2,
    }),
    dark: mat("#2b2b35", {
      noise: 2,
    }),
    tyre: mat("#1c1c22", {
      noise: 2,
    }),
    rim: mat("#d8dce0", {
      noise: 1,
    }),
    engine: mat("#6a6f74", {
      noise: 3,
    }),
    prop: mat("#3a3834", {
      noise: 2,
    }),
    tip: mat("#e0b040", {
      noise: 2,
    }),
    seat: mat("#5a4a3a", {
      noise: 3,
    }),
    panel: mat("#24242c", {
      noise: 2,
    }),
    screen: mat("#1f4a6e", {
      plain: true,
      glow: "#123a5e",
    }),
    cable: mat("#e0b040", {
      noise: 2,
    }),
    tank: mat("#d07a30", {
      plain: true,
      glass: 0.55,
    }),
    battery: mat("#3a60c0", {
      noise: 2,
    }),
    navR: mat("#ff3a2a", {
      plain: true,
      glow: "#c01a0a",
    }),
    navG: mat("#3aff6a", {
      plain: true,
      glow: "#10a030",
    }),
    glass: mat("#9ac8d8", {
      plain: true,
      glass: 0.3,
    }),
    air: mat("#8ad8ff", {
      plain: true,
      glow: "#4ab8ff",
      glass: 0.75,
    }),
    lift: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    fuel: mat("#ffb34a", {
      plain: true,
      glow: "#d07a10",
    }),
    amps: mat("#ffe94a", {
      plain: true,
      glow: "#ffd400",
    }),
  };
  const r = node("fuselage", root);
  const i = node("fuselage_skin", r, 0, BODY_Y, 0);
  i.rotation.z = -Math.PI / 2;
  const a = [
    [0.05, -4.6],
    [0.22, -4.2],
    [0.36, -3],
    [0.5, -1.6],
    [0.62, -0.4],
    [0.64, 0.8],
    [0.6, 1.9],
    [0.55, 2.5],
  ];
  lathe(i, a, M.skin, Math.PI / 2, Math.PI, 20, M.inside);
  for (const [e, t] of a.slice(1, -1)) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(e, 0.02, 4, 20), M.frame);
    r.position.y = t;
    r.rotation.x = Math.PI / 2;
    i.add(r);
  }
  for (const e of [0.6, 2.5, 3.8, 5.6])
    pipe(
      r,
      a.map(([t, n]) => [n, BODY_Y + Math.sin(e) * t * 0.97, Math.cos(e) * t * 0.97]),
      0.015,
      M.frame,
      4,
    );
  span(r, [-2.6, 0.9300000000000002, -0.4], [2.3, 0.9700000000000001, 0.4], M.frame);
  span(r, [2.48, 0.8500000000000001, -0.5], [2.52, 1.85, 0.5], M.engine);
  const o = box(r, 0.05, 0.6, 1.1, M.glass, 1.75, 1.9500000000000002, 0, 0, 0, 0.75);
  o.renderOrder = 2;
  span(r, [-4, 1.27, 0.32], [2.4, 1.37, 0.36], M.stripe);
  merge(r);
  const s = node("wings", root);
  prism(
    s,
    [
      [1.7, 0],
      [1.6, 0.07],
      [1.35, 0.12],
      [0.9, 0.13],
      [0.4, 0.09],
      [0.1, 0.03],
      [0, 0],
      [0.4, -0.02],
      [1.2, -0.02],
    ].map(([e, t]) => [e - 0.2, t]),
    HALF_SPAN * 2,
    M.white,
    0,
    WING_Y,
    0,
  );
  for (const e of [-1, 1]) {
    span(
      s,
      [0.05, 2.1799999999999997, e * 5.3500000000000005],
      [0.55, 2.1849999999999996, e * 0.8],
      M.stripe,
    );
    pipe(
      s,
      [
        [0.9, 0.9000000000000001, e * 0.55],
        [0.75, 2.03, e * 2.6],
      ],
      0.035,
      M.frame,
      8,
    );
    pipe(
      s,
      [
        [0.6, 0.9000000000000001, e * 0.55],
        [0.25, 2.03, e * 2.6],
      ],
      0.03,
      M.frame,
      8,
    );
    span(s, [0.4, 2.07, e * 0.9], [1.2, 2.15, e * 2.2], M.tank);
    box(s, 0.08, 0.06, 0.12, e > 0 ? M.navG : M.navR, 0.9, 2.0799999999999996, e * 5.430000000000001);
  }
  cyl(s, 0.035, HALF_SPAN * 2 - 0.2, M.frame, 1, 2.11, 0, "z", 8);
  for (const [e, t] of [
    [1, "wings_aileron_l"],
    [-1, "wings_aileron_r"],
  ])
    span(node(t, s, -0.2, 2.0599999999999996, e * 3.9), [-0.35, -0.025, -1.3], [0, 0.025, 1.3], M.white);
  for (const e of [-1, 1]) span(s, [-0.5, 2.04, e * 0.8], [-0.2, 2.0799999999999996, e * 2.6], M.white);
  const c = node("tail", root);
  prism(
    c,
    [
      [-4.6, BODY_Y],
      [-3.4, 1.55],
      [-3.9, 1.85],
      [-4.3, 2.7],
      [-4.6, 2.7],
    ],
    0.08,
    M.white,
  );
  prism(
    c,
    [
      [-4.3, 2.55],
      [-4.6, 2.7],
      [-4.6, 2.55],
    ],
    0.1,
    M.red,
  );
  prism(
    c,
    [
      [-4.55, 0],
      [-3.7, 0],
      [-3.9, 0.04],
      [-4.55, 0.04],
    ],
    3.2,
    M.white,
    0,
    1.4500000000000002,
    0,
  );
  span(node("tail_rudder", c, -4.6, 1.9500000000000002, 0), [-0.4, -0.6, -0.03], [0, 0.75, 0.03], M.red);
  span(node("tail_elevator", c, -4.55, 1.4700000000000002, 0), [-0.35, -0.02, -1.6], [0, 0.02, 1.6], M.white);
  merge(c);
  const l = node("landing_gear", root);
  for (const e of [-1, 1]) {
    pipe(
      l,
      [
        [0.7, 0.8500000000000001, e * 0.4],
        [0.55, 0.3, e * 1.25],
      ],
      0.04,
      M.frame,
      8,
    );
    wheel(l, `landing_gear_w${e > 0 ? "l" : "r"}`, 0.3, 0.16, M, 0.55, 0.3, e * 1.3, {
      spokes: 4,
    });
  }
  pipe(
    l,
    [
      [2.6, 0.8500000000000001, 0],
      [2.75, 0.28, 0],
    ],
    0.04,
    M.frame,
    8,
  );
  wheel(l, "landing_gear_wn", 0.26, 0.12, M, 2.75, 0.26, 0, {
    spokes: 4,
  });
  const u = node("engine", root);
  span(u, [2.55, 1.1, -0.18], [3.2, 1.5, 0.18], M.engine);
  for (const e of [-1, 1])
    for (const t of [2.7, 3]) {
      cyl(u, 0.1, 0.28, M.engine, t, BODY_Y, e * 0.3, "z", 12);
      for (let r = 0; r < 4; r++) cyl(u, 0.13, 0.02, M.frame, t, BODY_Y, e * (0.2 + r * 0.06), "z", 12);
    }
  const d = node("engine_cowl", u);
  lathe(
    d,
    [
      [0.55, 0],
      [0.55, 0.3],
      [0.48, 0.7],
      [0.3, 1.05],
    ],
    M.skin,
    Math.PI / 2,
    Math.PI,
    20,
    M.inside,
  );
  d.position.set(2.5, BODY_Y, 0);
  d.rotation.z = -Math.PI / 2;
  pipe(
    u,
    [
      [3, 1.05, 0.2],
      [2.8, 0.8, 0.25],
      [2.4, 0.7500000000000001, 0.25],
    ],
    0.035,
    M.frame,
    8,
  );
  merge(u);
  const f = node("propeller_blades", node("propeller", root), 3.62, BODY_Y, 0);
  for (const e of [-1, 1]) {
    const t = box(f, 0.04, 0.85, 0.14, M.prop, 0, e * 0.45, 0, e * 0.3, 0, 0);
    box(f, 0.045, 0.12, 0.14, M.tip, 0, e * 0.82, 0, e * 0.3, 0, 0);
    t.userData.blade = true;
  }
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 16), M.red);
  p.rotation.z = -Math.PI / 2;
  p.position.x = 0.14;
  f.add(p);
  const m = node("cockpit", root);
  for (const e of [-0.25, 0.25]) {
    span(m, [0.4, 0.9700000000000001, e - 0.2], [0.9, 1.1, e + 0.2], M.seat);
    span(m, [0.35, 0.9700000000000001, e - 0.2], [0.45, 1.7000000000000002, e + 0.2], M.seat);
  }
  span(m, [1.55, 1.3, -0.5], [1.62, 1.7000000000000002, 0.5], M.panel);
  for (const e of [-0.3, 0, 0.3]) cyl(m, 0.07, 0.02, M.screen, 1.54, 1.52, e, "x", 12);
  const h = node("cockpit_stick", m, 1.15, 0.9700000000000001, 0.25);
  cyl(h, 0.02, 0.5, M.dark, 0, 0.25, 0, "y", 8);
  cyl(h, 0.03, 0.1, M.panel, 0, 0.52, 0, "y", 8);
  for (const e of [-0.12, 0.12])
    span(m, [1.6, 0.9500000000000001, 0.25 + e - 0.04], [1.7, 1.1, 0.25 + e + 0.04], M.dark);
  const g = node("controls", root);
  const _ = [
    [1.15, 0.9900000000000001, 0.15],
    [-1, 0.9900000000000001, 0.15],
    [-3.5, 1.25, 0.06],
    [-4.5, 1.4700000000000002, 0],
  ];
  const v = [
    [1.65, 0.9900000000000001, 0.35],
    [-1, 1.01, 0.3],
    [-3.5, 1.55, 0.05],
    [-4.55, 1.9500000000000002, 0],
  ];
  const y = [
    [1.15, 1.05, 0.2],
    [0.9, 1.85, 0.45],
    [-0.1, WING_Y, 1.2],
    [-0.2, WING_Y, 3.6],
  ];
  for (const e of [_, v, y]) pipe(g, e, 0.008, M.cable, 4);
  merge(g);
  const b = node("electrics", root);
  span(b, [-0.4, 0.9700000000000001, -0.15], [-0.1, 1.2000000000000002, 0.15], M.battery);
  span(b, [1.5, 1.4000000000000001, -0.12], [1.56, 1.4700000000000002, 0.12], M.screen);
  box(b, 0.1, 0.06, 0.06, M.navR, -4.3, 2.75, 0);
  pipe(
    b,
    [
      [-0.25, 1.2000000000000002, 0],
      [0.5, 1.85, -0.4],
      [1.45, 1.4500000000000002, 0],
    ],
    0.01,
    M.navR,
    4,
  );
  const x = node("life", root);
  x.scale.setScalar(0);
  const S = [track("life", "scale", DUR, () => 1)];
  const C = node("ground_r", x);
  C.rotation.y = Math.PI / 2;
  S.push(
    movingFloor(
      C,
      "ground",
      {
        floor: mat("#4a4f56", {
          noise: 5,
        }),
        floor2: mat("#3f444a", {
          noise: 5,
        }),
      },
      (e) => 2 * Math.PI * 0.3 * 1 * e,
      DUR,
      {
        w: 6.5,
        z0: -6,
        z1: 6,
        p: 1.2,
      },
    ),
  );
  worker("pilot", x, 0.78, 0.25, Math.PI / 2, {
    y: 0.7300000000000001,
    sit: true,
    vest: null,
    hat: null,
    shirt: "#3a60c0",
    h: 1.75,
  }).scale.setScalar(0.85);
  S.push(
    ...breathe("pilot", DUR, {
      look: 0.3,
    }),
  );
  S.push(track("pilot_armR", "rotation", DUR, (e) => [-1.1 - pitch(e) * 0.6, 0, -roll(e) * 0.5]));
  S.push(spinTrack("propeller_blades", DUR, 4, "x"));
  for (const e of ["landing_gear_wl", "landing_gear_wr", "landing_gear_wn"]) S.push(spinTrack(e, DUR, 1));
  S.push(track("tail_elevator", "rotation", DUR, (e) => [0, 0, pitch(e)], 30));
  S.push(track("wings_aileron_l", "rotation", DUR, (e) => [0, 0, roll(e)], 30));
  S.push(track("wings_aileron_r", "rotation", DUR, (e) => [0, 0, -roll(e)], 30));
  S.push(track("tail_rudder", "rotation", DUR, (e) => [0, yaw(e), 0], 30));
  S.push(track("cockpit_stick", "rotation", DUR, (e) => [roll(e) * 0.6, 0, pitch(e) * 0.8], 30));
  const w = node("air_g", x);
  for (const e of [-3.6, -1.8, 1.8, 3.6]) {
    S.push(
      ...arrowStream(
        `airT${e + 4}`,
        w,
        [
          [2.6, 2.1999999999999997, e],
          [1.6, 2.3699999999999997, e],
          [0.6, 2.3699999999999997, e],
          [-0.6, 2.17, e],
          [-1.6, 2.0999999999999996, e],
        ],
        3,
        1.5,
        DUR,
        M.air,
        0.16,
      ),
    );
    S.push(
      ...arrowStream(
        `airB${e + 4}`,
        w,
        [
          [2.6, 1.9, e],
          [0.6, 1.8499999999999999, e],
          [-1.6, 1.9499999999999997, e],
        ],
        2,
        2,
        DUR,
        M.air,
        0.16,
      ),
    );
  }
  const T = node("lift_g", x);
  for (const e of [-3.2, -1.6, 1.6, 3.2])
    S.push(
      ...arrowStream(
        `lift${e + 4}`,
        T,
        [
          [0.7, 2.3499999999999996, e],
          [0.7, 3.4499999999999997, e],
        ],
        2,
        2,
        DUR,
        M.lift,
        0.26,
      ),
    );
  S.push(
    ...arrowStream(
      "thrust",
      node("thrust_g", x),
      [
        [3.9, BODY_Y, 0],
        [5, BODY_Y, 0],
      ],
      2,
      1,
      DUR,
      M.lift,
      0.3,
    ),
  );
  for (const e of [-1, 1])
    S.push(
      ...arrowStream(
        `fuel${e > 0 ? "l" : "r"}`,
        node(`fuel${e > 0 ? "l" : "r"}_g`, x),
        [
          [0.8, WING_Y, e * 1.5],
          [1.4, 1.85, e * 0.5],
          [2.4, 1.55, e * 0.2],
          [2.7, BODY_Y, 0],
        ],
        2,
        3,
        DUR,
        M.fuel,
        0.08,
      ),
    );
  const E = node("cable_g", x);
  for (const [e, t, r] of [
    ["ce", _, (e) => onBetween(e, 2.6, 4.4, 0.3)],
    ["cr", v, (e) => onBetween(e, 8.6, 10.4, 0.3)],
    ["ca", y, (e) => onBetween(e, 5.6, 7.4, 0.3)],
  ]) {
    const i = node(e, E);
    S.push(...arrowStream(`${e}a`, i, t, 4, 1, DUR, M.amps, 0.07));
    S.push(track(e, "scale", DUR, (e) => +(r(e) > 0.05), 30));
  }
  const D = new THREE.AnimationClip("how_it_works", DUR, S);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [D],
  };
}
export const AIRPLANE = {
  id: "airplane",
  build: buildAirplane,
  clip: "how_it_works",
  available: true,
  display: 6,
  views: {
    explore: [2.6, 3, 5.6],
    how: [2.2, 3.4, 5.4],
    build: [7.5, 9.5, 11.5],
  },
  parts: [
    "fuselage",
    "wings",
    "tail",
    "landing_gear",
    "engine",
    "propeller",
    "cockpit",
    "controls",
    "electrics",
  ],
  steps: [
    ["fuselage"],
    ["wings"],
    ["tail"],
    ["landing_gear"],
    ["engine"],
    ["propeller"],
    ["cockpit"],
    ["controls"],
    ["electrics"],
  ],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
