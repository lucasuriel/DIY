// MOTORCYCLE: engine, chain drive, suspension and wheels, with a 12 s How It Works loop. Units are metres.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { arrowStream, box, cyl, hose, lathe, mat, merge, node, pipe, prism, span, track } from "../structures/sk.js";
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
  // ENGINE: one cylinder, cut open on your side. Everything lines up on the cylinder's axis, which
  // leans 0.3 rad forward from the crank. The back half of the barrel stays, with its cooling fins.
  const s = node("engine", root);
  const AX = [Math.sin(0.3), Math.cos(0.3)];
  const half = (parent, profile, m, seg = 8) => lathe(parent, profile, m, Math.PI / 2, Math.PI, seg);
  const c = node("engine_case", s, r[0], r[1], 0);
  cyl(c, 0.15, 0.07, M.engine, 0, 0, -0.075, "z", 12); // crankcase: the back wall and a cut rim
  ring(c, 0.142, 0.016, M.cut, 0, 0, -0.03, "z", 14);
  ring(c, 0.15, 0.022, M.engine, 0, 0, -0.045, "z", 14);
  cyl(c, 0.045, 0.02, M.brass, 0, 0, -0.035, "z", 10); // main bearing
  for (let e = 0; e < 5; e++) { const a = 0.9 + e * 1.15; cyl(c, 0.012, 0.03, M.chrome, Math.cos(a) * 0.15, Math.sin(a) * 0.15, -0.03, "z", 6); }
  span(c, [-0.1, -0.175, -0.1], [0.1, -0.13, 0.03], M.dark); // sump
  const l = node("engine_cylinder", s, r[0] + AX[0] * 0.1, r[1] + AX[1] * 0.1, 0);
  l.rotation.z = -0.3;
  half(l, [[0.073, 0], [0.073, 0.2]], M.chrome);
  for (let e = 0; e < 7; e++) half(l, [[0.074, 0.012 + e * 0.027], [0.128 - (e === 0 ? 0.02 : 0), 0.012 + e * 0.027], [0.128 - (e === 0 ? 0.02 : 0), 0.024 + e * 0.027], [0.074, 0.024 + e * 0.027]], e % 2 ? M.fin : M.alu);
  for (const e of [-1, 1]) span(l, [e * 0.08 - 0.008, 0, -0.01], [e * 0.08 + 0.008, 0.2, 0.004], M.cut); // the cut edge
  half(l, [[0.001, 0.275], [0.1, 0.275], [0.12, 0.25], [0.12, 0.205], [0.001, 0.205]], M.engine); // cylinder head
  span(l, [-0.115, 0.205, -0.01], [0.115, 0.22, 0.004], M.cut);
  for (const e of [-1, 1]) {
    cyl(l, 0.009, 0.09, M.chrome, e * 0.04, 0.245, 0.008, "y", 6).rotation.z = -e * 0.3; // valves
    cyl(l, 0.022, 0.008, M.chrome, e * 0.032, 0.204, 0.008, "y", 8);
    cyl(l, 0.018, 0.03, M.brass, e * 0.055, 0.29, 0.008, "y", 8).rotation.z = -e * 0.3; // valve springs
  }
  cyl(l, 0.012, 0.05, M.paint2, 0, 0.295, 0.004, "y", 8); // spark plug: white insulator, steel thread
  cyl(l, 0.015, 0.03, M.chrome, 0, 0.26, 0.004, "y", 6);
  cyl(l, 0.005, 0.03, M.brass, 0, 0.212, 0.01, "y", 6);
  cyl(l, 0.032, 0.09, M.dark, -0.15, 0.24, -0.03, "x", 10); // carburettor
  merge(l);
  // Crank: a disc with its counterweight opposite the pin.
  const u = node("engine_crank", s, r[0], r[1], 0);
  cyl(u, 0.062, 0.016, M.chrome, 0, 0, -0.018, "z", 12);
  const PIN = [0.045 * Math.cos(1.2), 0.045 * Math.sin(1.2)];
  prism(u, [[-0.05, 0.035], [-0.105, 0.0], [-0.1, -0.06], [-0.06, -0.1], [0, -0.105], [0.035, -0.05]].map(([x, y]) => { const k = 1.2 - Math.PI / 4; return [x * Math.cos(k) - y * Math.sin(k), x * Math.sin(k) + y * Math.cos(k)]; }), 0.014, M.fin, 0, 0, -0.018);
  cyl(u, 0.016, 0.05, M.dark, PIN[0], PIN[1], 0.004, "z", 8);
  cyl(u, 0.02, 0.012, M.brass, 0, 0, -0.005, "z", 8);
  merge(u);
  // Piston: a crown, three ring grooves and a skirt, with the pin the rod swings on.
  const d = node("engine_piston", s);
  cyl(d, 0.07, 0.034, M.alu, 0, 0.012, 0, "y", 12);
  cyl(d, 0.06, 0.008, M.fin, 0, 0.033, 0, "y", 12);
  for (const e of [0.022, 0.01, -0.002]) cyl(d, 0.0715, 0.005, M.dark, 0, e, 0, "y", 12);
  half(d, [[0.069, -0.035], [0.069, -0.004]], M.alu, 8);
  cyl(d, 0.013, 0.1, M.brass, 0, -0.035, 0, "z", 8);
  merge(d);
  // Connecting rod: big end on the crank, small end on the piston's pin.
  const f = node("engine_rod", s);
  box(f, 0.026, 0.13, 0.014, M.chrome, 0, 0.08, 0);
  box(f, 0.01, 0.1, 0.018, M.fin, 0, 0.08, 0);
  cyl(f, 0.029, 0.018, M.chrome, 0, 0, 0, "z", 10);
  cyl(f, 0.021, 0.018, M.chrome, 0, 0.16, 0, "z", 10);
  cyl(f, 0.013, 0.022, M.dark, 0, 0.16, 0, "z", 8);
  merge(f);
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
    d.position.set(e + ae.x * 0.035, t + ae.y * 0.035, 0.012);
    d.rotation.z = -0.3;
  }
  {
    const [e, t] = ce(0);
    const [n, r] = le(0);
    f.position.set(e, t, 0.024);
    f.rotation.z = Math.atan2(r - t, n - e) - Math.PI / 2;
  }
  ne.push(
    track(
      "engine_piston",
      "position",
      DUR,
      (e) => {
        const [t, n] = le(e);
        return [t + ae.x * 0.035, n + ae.y * 0.035, 0.012];
      },
      30,
    ),
  );
  ne.push(track("engine_piston", "rotation", DUR, () => [0, 0, -0.3]));
  ne.push(track("engine_rod", "position", DUR, (e) => [...ce(e), 0.024], 30));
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
  // The burn: a flash at the plug, then fire filling the space above the piston as it is pushed down.
  const burn = node("burn", te, r[0] + AX[0] * 0.3, r[1] + AX[1] * 0.3, 0.005);
  burn.rotation.z = -0.3;
  cyl(burn, 0.064, 1, M.fuel, 0, -0.5, 0, "y", 10);
  const gap = (e) => { const [x, y] = le(e); return Math.max(0.004, 0.3 - ((x - r[0]) * AX[0] + (y - r[1]) * AX[1]) - 0.075); };
  const cycle = (e) => ((e * CRANK_TURNS) / 2) % 1;
  ne.push(track("burn", "scale", DUR, (e) => (cycle(e) < 0.2 ? [1, gap(e), 1] : [0, 0, 0]), 60));
  const flash = node("spark", te, r[0] + AX[0] * 0.298, r[1] + AX[1] * 0.298, 0.02);
  for (let e = 0; e < 4; e++) box(flash, 0.07, 0.008, 0.008, M.spark, 0, 0, 0, 0, 0, (e / 4) * Math.PI);
  ne.push(track("spark", "scale", DUR, (e) => (cycle(e) < 0.05 ? 1.3 : 0), 60));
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
  // How far it has travelled at time t, in metres: the world in the circle slides past by this much.
  travel: (t) => 2 * Math.PI * WHEEL_R * 1.5 * t,
  heading: "x",
  available: true,
  display: 4.2,
  views: {
    explore: [1, 2.2, 5],
    how: [0.5, 1.9, 3.7],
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
