// DRONE: a delivery quadcopter. It takes off, flies to the drop zone, lowers a parcel on its winch
// and flies home (24 s loop), tilting the way a real one does to speed up and slow down.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { arrowStream, box, cyl, node, span, track } from "../structures/sk.js";
import { ring, spinTrack } from "../vehicles/kit.js";
import { bakePoses, cable, during, motorCan, robotMats, smooth, strut } from "./kit.js";
const DUR = 24;
const ARM_LEN = 0.34;
const REST_Y = 0.27;
const DROP = [1.15, 0, 0.55];
const HOVER_Y = 0.95;
const PATH = [
  [0, [0, REST_Y, 0]],
  [2, [0, REST_Y, 0]],
  [3.8, [0, HOVER_Y, 0]],
  [7.6, [DROP[0], 1.0999999999999999, DROP[2]]],
  [13.8, [DROP[0], 1.0999999999999999, DROP[2]]],
  [17.8, [0, HOVER_Y, 0]],
  [20.6, [0, REST_Y, 0]],
  [24, [0, REST_Y, 0]],
];
function droneAt(e) {
  for (let t = 0; t < PATH.length - 1; t++) {
    const [n, r] = PATH[t];
    const [i, a] = PATH[t + 1];
    if (e <= i) {
      const t = smooth((e - n) / (i - n));
      return r.map((e, n) => e + (a[n] - e) * t);
    }
  }
  return PATH[PATH.length - 1][1];
}
const lineLength = (e) => 0.78 * (smooth((e - 8.4) / 2.2) - smooth((e - 12) / 1.6));
const released = (e) => e >= 10.75 && e < 23.5;
function buildDrone() {
  const scene = new THREE.Group();
  const root = node("drone", scene);
  const M = robotMats();
  const r = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([e, t]) => [(e * ARM_LEN) / Math.SQRT2, (t * ARM_LEN) / Math.SQRT2]);
  const i = node("frame_pad", root);
  cyl(i, 0.62, 0.03, M.floor2, 0, 0.015, 0, "y", 8);
  ring(i, 0.48, 0.018, M.stripe, 0, 0.032, 0, "y", 8);
  span(i, [-0.14, 0.03, -0.025], [0.14, 0.036, 0.025], M.stripe);
  for (const e of [-1, 1])
    span(i, [e * 0.12 - 0.025, 0.03, -0.14], [e * 0.12 + 0.025, 0.036, 0.14], M.stripe);
  const a = [];
  const o = (e) => {
    const n = node(e, root, 0, REST_Y, 0);
    a.push(e);
    return node(`${e}_in`, n, 0, -0.27, 0);
  };
  const s = o("frame");
  for (const [e, t] of r) strut(s, [0, REST_Y, 0], [e, REST_Y, t], 0.035, M.joint, 0.022);
  for (const e of [0.24000000000000002, 0.30500000000000005])
    span(s, [-0.1, e, -0.08], [0.1, e + 0.01, 0.08], M.joint);
  span(s, [-0.11, 0.315, -0.09], [0.11, 0.35500000000000004, 0.09], M.cover);
  span(s, [-0.11, 0.24000000000000002, -0.09], [-0.09, 0.35500000000000004, 0.09], M.cover);
  for (const e of [-1, 1])
    span(
      s,
      [-0.11, 0.24000000000000002, e * 0.09 - 0.01],
      [0.11, 0.35500000000000004, e * 0.09 + 0.01],
      M.cover,
    );
  for (const [e, t] of [
    [-0.08, -0.06],
    [0.08, -0.06],
    [-0.08, 0.06],
    [0.08, 0.06],
  ])
    cyl(s, 0.006, 0.065, M.steel, e, 0.275, t, "y", 6);
  const c = o("motors");
  for (const [e, [t, i]] of r.entries()) {
    motorCan(c, M, t, 0.30000000000000004, i, 0.034, 0.04, "y");
    box(c, 0.012, 0.012, 0.012, e < 2 ? M.led : M.amps, t * 1.13, REST_Y, i * 1.13);
  }
  const l = o("escs");
  const u = [];
  for (const [e, t] of r) {
    const r = box(l, 0.07, 0.014, 0.03, M.batt, e * 0.55, 0.29100000000000004, t * 0.55);
    r.rotation.y = -Math.atan2(t, e);
    u.push(
      cable(
        l,
        [
          [e * 0.15, 0.30000000000000004, t * 0.15],
          [e * 0.45, 0.29500000000000004, t * 0.45],
          [e * 0.68, 0.29500000000000004, t * 0.68],
          [e * 0.95, 0.30000000000000004, t * 0.95],
        ],
        0.005,
        M.cable,
      ),
    );
  }
  const d = o("flight_controller");
  span(d, [-0.04, 0.275, -0.04], [0.04, 0.28500000000000003, 0.04], M.pcb);
  span(d, [-0.014, 0.28500000000000003, -0.014], [0.014, 0.29200000000000004, 0.014], M.joint);
  for (let e = 0; e < 3; e++) box(d, 0.008, 0.006, 0.006, M.led, 0.03, 0.28700000000000003, -0.02 + e * 0.02);
  const f = o("battery");
  span(f, [-0.09, 0.185, -0.045], [0.09, 0.23500000000000001, 0.045], M.stripe);
  span(f, [-0.095, 0.20500000000000002, -0.05], [0.095, 0.21500000000000002, 0.05], M.joint);
  cable(
    f,
    [
      [0.09, 0.21000000000000002, 0.03],
      [0.11, 0.24000000000000002, 0.03],
      [0.06, 0.28, 0.03],
    ],
    0.006,
    M.cable,
  );
  const p = o("gps");
  cyl(p, 0.006, 0.11, M.steel, -0.06, 0.41000000000000003, 0, "y", 6);
  cyl(p, 0.035, 0.018, M.cover, -0.06, 0.47000000000000003, 0, "y", 8);
  cable(
    p,
    [
      [-0.055, 0.36, 0.008],
      [-0.05, 0.29000000000000004, 0.01],
    ],
    0.004,
    M.cable,
  );
  const m = o("legs");
  for (const e of [-1, 1]) {
    for (const t of [-0.07, 0.07])
      strut(m, [t, 0.24000000000000002, e * 0.07], [t, 0.012, e * 0.12], 0.012, M.steel);
    strut(m, [-0.12, 0.012, e * 0.12], [0.12, 0.012, e * 0.12], 0.016, M.rubber);
  }
  const h = node("camera_gimbal", o("camera"), 0.1, 0.22000000000000003, 0);
  span(h, [-0.008, -0.02, -0.03], [0.008, 0.035, 0.03], M.joint);
  span(h, [-0.028, -0.065, -0.028], [0.028, -0.02, 0.028], M.joint);
  cyl(h, 0.013, 0.012, M.lens, 0.03, -0.043, 0, "x", 8);
  const g = o("winch");
  span(g, [-0.04, 0.16000000000000003, -0.03], [0.04, 0.185, 0.03], M.frame);
  cyl(g, 0.022, 0.05, M.motor, 0, 0.15000000000000002, 0, "z", 8);
  node("winch_hook", g, 0, 0.12000000000000002, 0);
  const _ = node("parcel", root);
  span(_, [-0.09, -0.07, -0.07], [0.09, 0.07, 0.07], M.card);
  span(_, [-0.091, 0.05, -0.02], [0.091, 0.071, 0.02], M.stripe);
  _.position.set(0, 0.05000000000000002, 0);
  _.scale.setScalar(0);
  const v = o("props");
  for (const [e, [t, i]] of r.entries()) {
    const r = node(`props_${e}`, v, t, 0.335, i);
    for (const t of [-1, 1]) {
      const i = box(r, 0.22, 0.006, 0.035, M.joint, t * 0.11, 0, 0);
      i.rotation.x = t * 0.2;
      box(r, 0.035, 0.007, 0.035, e % 2 ? M.motor : M.cover, t * 0.205, 0, 0);
    }
    cyl(r, 0.014, 0.02, M.steel, 0, 0, 0, "y", 6);
  }
  const y = node("life", root);
  y.scale.setScalar(0);
  const b = [track("life", "scale", DUR, () => 1)];
  for (let e = 0; e < 4; e++) b.push(spinTrack(`props_${e}`, DUR, 12 * (e % 2 ? 1 : -1), "y"));
  const x = node("dropzone", y, DROP[0], 0, DROP[2]);
  cyl(x, 0.4, 0.012, M.floor2, 0, 0.006, 0, "y", 8);
  ring(x, 0.32, 0.015, M.motor, 0, 0.014, 0, "y", 8);
  ring(x, 0.16, 0.015, M.motor, 0, 0.014, 0, "y", 8);
  span(node("line", y), [-0.003, -1, -0.003], [0.003, 0, 0.003], M.cable);
  const S = node("air_in", node("air_g", y, 0, REST_Y, 0), 0, -0.27, 0);
  for (const [e, [t, i]] of r.entries())
    b.push(
      ...arrowStream(
        `air${e}`,
        S,
        [
          [t, 0.29000000000000004, i],
          [t, -0.07999999999999996, i],
        ],
        3,
        0.6,
        DUR,
        M.look,
        0.05,
      ),
    );
  for (const [e, t] of u.entries())
    b.push(
      ...arrowStream(
        `amp${e}`,
        S,
        t.map(([e, t, n]) => [e, t + 0.012, n]),
        2,
        0.5,
        DUR,
        M.amps,
        0.022,
      ),
    );
  const C = node("gps_g", y);
  b.push(
    ...arrowStream(
      "gpsfix",
      C,
      [
        [0, 1.6, 0],
        [0, 0.25, 0],
      ],
      2,
      1,
      DUR,
      M.sig,
      0.05,
    ),
  );
  const w = (e) => root.getObjectByName(e);
  const T = (e) => {
    const t = droneAt(Math.max(0, e - 0.05));
    const n = droneAt(Math.min(DUR, e + 0.05));
    return [(n[0] - t[0]) / 0.1, (n[1] - t[1]) / 0.1, (n[2] - t[2]) / 0.1];
  };
  const E = new THREE.Vector3();
  const D = (e) => {
    const n = droneAt(e);
    const r = T(e);
    const i = 0.18 * r[2];
    const o = -0.18 * r[0];
    for (const e of [...a, "air_g"]) {
      const t = w(e);
      t.position.set(n[0], n[1], n[2]);
      t.rotation.set(i, 0, o);
    }
    w("camera_gimbal").rotation.set(-i, 0, -o);
    w("gps_g").position.set(n[0], n[1] - REST_Y, n[2]);
    root.updateMatrixWorld(true);
    w("winch_hook").getWorldPosition(E);
    const s = lineLength(e);
    const c = w("line");
    c.position.copy(E);
    c.scale.set(1, Math.max(0.001, s), 1);
    const l = w("parcel");
    if (e < 1 || e > 23.5) l.scale.setScalar(e < 0.6 || e > 23.7 ? 0 : 1);
    else l.scale.setScalar(1);
    if (released(e)) l.position.set(DROP[0], 0.07, DROP[2]);
    else l.position.set(E.x, E.y - s - 0.07, E.z);
    if (e >= 0.6 && e < 1) l.position.set(0, 0.05000000000000002, 0);
    l.rotation.set(released(e) ? 0 : i, 0, released(e) ? 0 : o);
    if (e > 23.5) l.scale.setScalar(0);
  };
  b.push(...bakePoses(root, [...a, "air_g", "camera_gimbal", "gps_g", "line", "parcel"], DUR, D));
  b.push(track("air_g", "scale", DUR, (e) => +(e > 1.6 && e < 21.2), 30));
  b.push(track("gps_g", "scale", DUR, (e) => +(during(e, 8, 13.8, 0.2) > 0.5), 30));
  b.push(track("line", "visible", DUR, (e) => lineLength(e) > 0.02, 30));
  const ee = new THREE.AnimationClip("how_it_works", DUR, b);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [ee],
  };
}
export const DRONE = {
  id: "drone",
  world: "forge",
  build: buildDrone,
  clip: "how_it_works",
  available: true,
  display: 2.4,
  views: {
    explore: [1, 1.8, 3.2],
    how: [2.6, 2.4, 5.6],
    build: [6, 7, 8.5],
  },
  parts: [
    "frame",
    "motors",
    "escs",
    "flight_controller",
    "battery",
    "gps",
    "legs",
    "camera",
    "winch",
    "props",
  ],
  steps: [
    ["frame"],
    ["motors"],
    ["escs"],
    ["flight_controller"],
    ["battery"],
    ["gps"],
    ["legs"],
    ["camera"],
    ["winch"],
    ["props"],
  ],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
