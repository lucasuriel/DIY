// QUADRUPED ROBOT: it trots up to a can, then its arm picks the can up and puts it on its back (24 s
// loop). Feet stay planted: the floor slides by exactly the distance walked.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { arrowStream, box, cyl, node, span, track } from "../structures/sk.js";
import {
  TAU,
  bakePoses,
  cable,
  distanceOf,
  during,
  legAngles,
  motorCan,
  movingFloor,
  robotMats,
  smooth,
  strut,
} from "./kit.js";
const DUR = 24;
const BODY_Y = 0.55;
const THIGH = 0.33;
const SHIN = 0.33;
const FOOT_R = 0.03;
const LEG_X = 0.4;
const LEG_Z = 0.16;
const STRIDE_T = 0.7;
const STRIDE = 0.3;
const STANCE = 0.55;
const BODY_H = 0.13;
const ARM_BASE = [0.18, 0.18, 0];
const ARM_UPPER = 0.34;
const CAN = [0.74, 0, 0];
const CAN_H = 0.18;
const TRAY = [-0.12, 0];
const trotting = (e) => during(e, 0, 9.6, 0.8);
const trotted = distanceOf((e) => (STRIDE * trotting(e)) / (STANCE * STRIDE_T), DUR);
const reaching = (e) => during(e, 10.4, 20.8, 0.9);
function buildQuadruped() {
  const scene = new THREE.Group();
  const root = node("quadruped", scene);
  const M = robotMats();
  const r = BODY_Y;
  const i = node("body", root);
  for (const e of [0.48000000000000004, 0.66])
    for (const t of [-0.12, 0.12]) strut(i, [-0.5, e, t], [0.5, e, t], 0.03, M.frame);
  for (const e of [-0.5, -0.2, 0.2, 0.5])
    for (const t of [-0.12, 0.12]) strut(i, [e, 0.48000000000000004, t], [e, 0.66, t], 0.03, M.frame);
  span(i, [-0.52, 0.67, -0.14], [0.52, 0.68 + 0.02, 0.14], M.stripe);
  span(i, [-0.52, 0.47000000000000003, -0.15], [0.52, 0.68, -0.13], M.stripe);
  span(i, [-0.52, 0.4600000000000001, -0.14], [0.52, 0.48000000000000004, 0.14], M.joint);
  for (const e of [-1, 1])
    span(i, [e * 0.52 - 0.04, 0.47000000000000003, -0.14], [e * 0.52 + 0.04, 0.68, 0.14], M.joint);
  span(i, [TRAY[0] - 0.12, 0.68 + 0.02, -0.1], [TRAY[0] + 0.12, 0.68 + 0.03, 0.1], M.frame);
  for (const [e, t] of [
    [
      [-0.24, 0.03, -0.1],
      [0, 0.07, -0.09],
    ],
    [
      [-0.24, 0.03, 0.09],
      [0, 0.07, 0.1],
    ],
  ])
    span(i, [e[0], 0.68 + e[1], e[2]], [t[0], 0.68 + t[1], t[2]], M.frame);
  const a = node("battery", root);
  span(a, [-0.32, 0.49000000000000005, -0.1], [0.08, 0.6100000000000001, 0.08], M.batt);
  for (let e = 0; e < 6; e++) cyl(a, 0.022, 0.02, M.cell, -0.28 + e * 0.065, r, 0.09, "z", 6);
  const o = node("computer", root);
  span(o, [0.12, 0.51, -0.09], [0.44, 0.55, 0.08], M.pcb);
  span(o, [0.2, 0.55, -0.05], [0.3, 0.5700000000000001, 0.05], M.joint);
  for (let e = 0; e < 4; e++)
    box(o, 0.02, 0.015, 0.01, e === 0 ? M.lens : M.led, 0.16 + e * 0.07, 0.53, 0.085);
  const s = node("legs", root);
  const c = [];
  for (const [e, t] of [
    [1, "F"],
    [-1, "B"],
  ])
    for (const [i, a] of [
      [1, "L"],
      [-1, "R"],
    ]) {
      const o = `${t}${a}`;
      const l = e * LEG_X;
      const u = i * LEG_Z;
      motorCan(s, M, l, r, i * 0.11, 0.045, 0.06, "x");
      const d = node(`legs_hip${o}`, s, l, r, u);
      motorCan(d, M, 0, 0, 0, 0.055, 0.07, "z");
      motorCan(d, M, 0, 0, i * 0.065, 0.04, 0.05, "z");
      strut(d, [0, -0.03, 0], [0, -0.31, 0], 0.05, M.joint, 0.045);
      span(d, [-0.035, -0.26, i > 0 ? 0.022 : -0.034], [0.035, -0.05, i > 0 ? 0.034 : -0.022], M.stripe);
      strut(d, [0, -0.01, i * 0.065], [0, -0.31, i * 0.03], 0.012, M.copper, 0.008);
      cable(
        d,
        [
          [0.03, 0, -i * 0.03],
          [0.03, -0.165, -i * 0.03],
          [0.02, -0.33 + 0.04, -i * 0.02],
        ],
        0.007,
        M.cable,
      );
      const f = node(`legs_knee${o}`, d, 0, -0.33, 0);
      cyl(f, 0.034, 0.07, M.joint, 0, 0, 0, "z", 8);
      strut(f, [0, -0.02, 0], [0, -0.30000000000000004, 0], 0.032, M.joint, 0.028);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), M.rubber);
      p.position.y = -0.33;
      f.add(p);
      const [m, h] = legAngles(THIGH, SHIN, 0, 0.52);
      d.rotation.z = -m;
      f.rotation.z = h;
      c.push({
        id: o,
        x: l,
        phase: e > 0 == i > 0 ? 0 : 0.5,
      });
    }
  const l = node("cameras", root);
  for (const [e, t, r] of [
    [0.57, 0, Math.PI / 2],
    [0, 0.155, 0],
    [0, -0.155, Math.PI],
    [-0.57, 0, -Math.PI / 2],
  ]) {
    const i = node(`cameras_${Math.round(e * 10)}_${Math.round(t * 10)}`, l, e, 0.5800000000000001, t);
    i.rotation.y = r;
    span(i, [-0.07, -0.03, -0.012], [0.07, 0.03, 0.012], M.joint);
    for (const e of [-0.035, 0.035]) cyl(i, 0.013, 0.012, M.lens, e, 0, 0.014, "z", 8);
  }
  const u = node("arm_base", node("arm", root), ARM_BASE[0], r + ARM_BASE[1], 0);
  motorCan(u, M, 0, -0.02, 0, 0.05, 0.05, "y");
  const d = node("arm_upper", u, 0, 0.03, 0);
  motorCan(d, M, 0, 0, 0, 0.045, 0.08, "z");
  strut(d, [0, -0.02, 0], [0, -0.32, 0], 0.045, M.joint, 0.04);
  span(d, [-0.025, -0.28, 0.02], [0.025, -0.06, 0.03], M.stripe);
  cable(
    d,
    [
      [0.03, 0, -0.02],
      [0.03, -0.34 + 0.03, -0.02],
    ],
    0.007,
    M.cable,
  );
  const f = node("arm_fore", d, 0, -0.34, 0);
  motorCan(f, M, 0, 0, 0, 0.038, 0.07, "z");
  strut(f, [0, -0.02, 0], [0, -0.3 + 0.02, 0], 0.04, M.joint, 0.035);
  cable(
    f,
    [
      [0.025, 0, -0.02],
      [0.025, -0.27, -0.02],
    ],
    0.006,
    M.cable,
  );
  const p = node("arm_wrist", f, 0, -0.3, 0);
  motorCan(p, M, 0, 0, 0, 0.03, 0.05, "z");
  span(p, [-0.035, -0.07, -0.04], [0.035, -0.02, 0.04], M.joint);
  cyl(p, 0.012, 0.01, M.lens, 0.036, -0.045, 0, "x", 6);
  node("arm_tip", p, 0, -0.12, 0);
  d.rotation.z = -1.55;
  f.rotation.z = 3.05;
  p.rotation.z = -1.5;
  box(node("arm_jawA", p, 0, -0.07, 0.03), 0.03, 0.08, 0.012, M.frame, 0, -0.04, 0);
  box(node("arm_jawB", p, 0, -0.07, -0.03), 0.03, 0.08, 0.012, M.frame, 0, -0.04, 0);
  const m = node("wiring", root);
  const h = {};
  for (const { id: e, x: t } of c) {
    const r = e.endsWith("L") ? 1 : -1;
    h[e] = cable(
      m,
      [
        [t * 0.4, 0.6200000000000001, r * 0.05],
        [t * 0.85, 0.63, r * 0.09],
        [t, 0.5800000000000001, r * 0.11],
      ],
      0.009,
      M.cable,
    );
  }
  h.arm = cable(
    m,
    [
      [0.1, 0.6200000000000001, 0.04],
      [ARM_BASE[0] - 0.03, 0.68 + 0.03, 0.05],
      [ARM_BASE[0], r + ARM_BASE[1] - 0.02, 0.04],
    ],
    0.009,
    M.cable,
  );
  const g = node("life", root);
  g.scale.setScalar(0);
  const _ = [track("life", "scale", DUR, () => 1)];
  const v = node("floor_r", g);
  v.rotation.y = Math.PI / 2;
  _.push(
    movingFloor(v, "floor", M, trotted, DUR, {
      w: 1,
      z0: -2.4,
      z1: 3,
      p: 0.4,
    }),
  );
  const y = node("can", g);
  cyl(y, 0.05, CAN_H, M.motor, 0, 0, 0, "y", 8);
  cyl(y, 0.051, 0.03, M.cover, 0, CAN_H * 0.15, 0, "y", 8);
  const b = trotted(DUR);
  const x = (e) => b - trotted(e);
  const S = (e) => root.getObjectByName(e);
  const C = ["body", "battery", "computer", "cameras", "arm", "wiring"];
  const w = (e) => {
    const n = trotting(e);
    const r = reaching(e);
    const i = BODY_Y - 0.03 * n - 0.08 * r + 0.01 * n * Math.cos((e / STRIDE_T) * TAU * 2);
    const a = i - BODY_Y;
    const o = 0.03 * n * Math.sin((e / STRIDE_T) * TAU * 2) - 0.06 * r;
    for (const { id: t, x: r, phase: a } of c) {
      const s = (((e / STRIDE_T + a) % 1) + 1) % 1;
      let c;
      let l = 0;
      if (s < STANCE) c = STRIDE * n * (0.5 - s / STANCE);
      else {
        const e = (s - STANCE) / 0.44999999999999996;
        c = STRIDE * n * (-0.5 + smooth(e));
        l = 0.08 * n * Math.sin(Math.PI * e);
      }
      const u = i + Math.sin(o) * r;
      const [d, f] = legAngles(THIGH, SHIN, c, u - FOOT_R - l);
      const p = Math.atan2(c, u - FOOT_R - l);
      const m = p - (d - p);
      const h = S(`legs_hip${t}`);
      h.position.y = u;
      h.rotation.set(0, 0, m);
      S(`legs_knee${t}`).rotation.set(0, 0, f);
    }
    for (const e of C) {
      const t = S(e);
      t.position.y = a;
      t.rotation.set(0, 0, o);
    }
    S("legs").position.y = 0;
    const s = BODY_Y + ARM_BASE[1] + a;
    const l = [CAN[0] - ARM_BASE[0], s - CAN_H * 0.55];
    const u = [TRAY[0] - ARM_BASE[0], s - (BODY_Y + a + BODY_H + 0.03 + CAN_H * 0.55)];
    const d = smooth((e - 12) / 1.6);
    const f = smooth((e - 14.6) / 1.4);
    const p = smooth((e - 17.2) / 1.6);
    let m = [l[0], l[1] + 0.25 * (1 - smooth((e - 13) / 0.6))];
    if (f > 0) {
      const e = [0.2, -0.25];
      const t = m;
      const n = f;
      m =
        n < 0.5
          ? [t[0] + (e[0] - t[0]) * n * 2, t[1] + (e[1] - t[1]) * n * 2]
          : [e[0] + (u[0] - e[0]) * (n - 0.5) * 2, e[1] + (u[1] - e[1]) * (n - 0.5) * 2];
    }
    const [h, g] = legAngles(ARM_UPPER, 0.42, m[0], m[1]);
    const _ = h;
    const v = [-1.55, 3.05];
    const y = d * (1 - p);
    const b = v[0] * (1 - y) + _ * y;
    const w = v[1] * (1 - y) + -g * y;
    S("arm_upper").rotation.set(0, 0, b);
    S("arm_fore").rotation.set(0, 0, w);
    S("arm_wrist").rotation.set(0, 0, -(b + w) * y + (1 - y) * -1.5);
    const T = smooth((e - 13.7) / 0.3) * (1 - smooth((e - 16.4) / 0.3));
    S("arm_jawA").position.z = 0.055 - 0.022 * T;
    S("arm_jawB").position.z = -0.055 + 0.022 * T;
    const E = S("can");
    if (e < 13.9) E.position.set(CAN[0] + x(e), CAN_H / 2, CAN[2]);
    else {
      if (e < 16.45) {
        root.updateMatrixWorld(true);
        S("arm_tip").getWorldPosition(E.position);
        E.position.y -= 0.02;
      } else E.position.set(TRAY[0], BODY_Y + a + BODY_H + 0.03 + CAN_H / 2, TRAY[1]);
    }
    E.scale.setScalar(e > 23.5 || x(e) > 2.6 ? 0 : 1);
  };
  const T = [
    ...C,
    ...c.flatMap(({ id: e }) => [`legs_hip${e}`, `legs_knee${e}`]),
    "arm_upper",
    "arm_fore",
    "arm_wrist",
    "arm_jawA",
    "arm_jawB",
    "can",
  ];
  _.push(...bakePoses(root, T, DUR, w));
  const E = node("look_g", g);
  for (const e of [-0.035, 0.035])
    _.push(
      ...arrowStream(
        `look${e > 0 ? "L" : "R"}`,
        E,
        [
          [0.6, 0.55, e],
          [CAN[0], CAN_H, 0],
        ],
        2,
        1,
        DUR,
        M.look,
        0.04,
      ),
    );
  _.push(track("look_g", "scale", DUR, (e) => +(during(e, 10.6, 13.8, 0.2) > 0.5), 30));
  const D = node("amps_g", g);
  for (const [e, t] of Object.entries(h))
    _.push(
      ...arrowStream(
        `amp_${e}`,
        D,
        t.map(([e, t, n]) => [e, t + 0.015, n]),
        2,
        1,
        DUR,
        M.amps,
        0.03,
      ),
    );
  _.push(track("amps_g", "position", DUR, (e) => [0, -0.03 * trotting(e) - 0.08 * reaching(e), 0], 30));
  const ee = new THREE.AnimationClip("how_it_works", DUR, _);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [ee],
  };
}
export const QUADRUPED = {
  id: "quadruped",
  world: "forge",
  build: buildQuadruped,
  clip: "how_it_works",
  available: true,
  display: 3.4,
  views: {
    explore: [1.6, 2.2, 4.4],
    how: [1.2, 2.2, 4],
    build: [7, 8, 10],
  },
  parts: ["body", "battery", "computer", "legs", "cameras", "arm", "wiring"],
  steps: [["body"], ["battery"], ["computer"], ["legs"], ["cameras"], ["arm"], ["wiring"]],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
