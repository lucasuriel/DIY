// HUMANOID ROBOT: it walks to a table, picks up a box with both arms, turns at the waist and puts it
// in a tote (24 s loop). Feet stay planted: the floor slides by exactly the distance walked.
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { arrowStream, ball, box, cyl, lathe, limb, mat, node, span, track } from "../structures/sk.js";
import {
  TAU,
  bakePoses,
  cable,
  distanceOf,
  during,
  legAngles,
  motorCan,
  robotMats,
  smooth,
  strut,
} from "./kit.js";
const DUR = 24;
const HIP_Y = 0.92;
const HIP_X = 0.1;
const WAIST_Y = 1;
const SHOULDER_Y = 1.43;
const SHOULDER_X = 0.265;
const THIGH = 0.42;
const SHIN = 0.42;
const FOOT_H = 0.075;
const UPPER_ARM = 0.3;
const FOREARM = 0.34;
const STRIDE_T = 1.1;
const STRIDE = 0.4;
const STANCE = 0.6;
const walking = (e) => during(e, 0, 9.4, 0.9);
const walked = distanceOf((e) => (STRIDE * walking(e)) / (STANCE * STRIDE_T), DUR);
const TABLE_Z = 0.44;
const TABLE_Y = 0.84;
const BOX = [0.34, 0.2, 0.26];
const TOTE = [0.52, 0, 0.02];
const waistTurn = (e) => (Math.PI / 2) * (smooth((e - 14.2) / 1.6) - smooth((e - 19.2) / 1.8));
const holding = (e) => smooth((e - 12.4) / 0.4) * (1 - smooth((e - 17) / 0.35));
function buildHumanoid() {
  const scene = new THREE.Group();
  const root = node("humanoid", scene);
  const M = robotMats({ window: mat("#9fd8e8", { plain: true, glass: 0.16 }), cover: mat("#f0ece0", { noise: 3 }) });
  const r = node("pelvis", root);
  span(r, [-0.16, 0.87, -0.08], [0.16, 0.99, 0.08], M.joint);
  limb(r, 0.1, 0.155, 0.1, M.cover, 0, 0.955, 0, 0.72);
  limb(r, 0.157, 0.157, 0.018, M.motor, 0, 1.0, 0, 0.72);
  for (const e of [-1, 1]) motorCan(r, M, e * HIP_X, HIP_Y, 0, 0.055, 0.07, "x");
  motorCan(r, M, 0, 1.01, 0, 0.065, 0.06, "y");
  for (const e of [-1, 1])
    cable(
      r,
      [
        [e * 0.03, 0.98, -0.07],
        [e * 0.08, 0.9600000000000001, -0.09],
        [e * HIP_X, 0.9400000000000001, -0.06],
      ],
      0.011,
      M.cable,
    );
  const i = node("legs", root);
  const a = (e, t, r) => {
    for (const r of [-0.035, 0.035]) strut(e, [r, -0.02, 0], [r, -t + 0.03, 0], 0.022, M.frame, 0.07);
    // A shaped cover on the front; the back stays open so the actuators can be seen working.
    lathe(e, [[0.05, -t + 0.06], [0.062, -t * 0.62], [0.079, -t * 0.3], [0.07, -0.05]], M.cover, -Math.PI / 2, Math.PI, 6);
    span(e, [r * 0.066 - 0.008, -t * 0.62, -0.02], [r * 0.066 + 0.008, -t * 0.26, 0.02], M.motor);
  };
  for (const [e, t] of [
    [-1, "R"],
    [1, "L"],
  ]) {
    const r = node(`legs_hip${t}`, i, e * HIP_X, HIP_Y, 0);
    a(r, THIGH, e);
    cyl(r, 0.028, 0.12, M.motor, 0, -0.1, -0.04, "y", 8);
    cyl(r, 0.012, 0.22, M.rod, 0, -0.27, -0.04, "y", 6);
    cable(
      r,
      [
        [0, -0.02, -0.07],
        [0, -0.2, -0.075],
        [0, -0.38, -0.07],
      ],
      0.009,
      M.cable,
    );
    const o = node(`legs_knee${t}`, r, 0, -0.42, 0);
    cyl(o, 0.05, 0.13, M.joint, 0, 0, 0, "x", 8);
    ball(o, 0.058, M.motor, 0, 0.005, 0.022); // knee cap
    a(o, SHIN, e);
    cyl(o, 0.026, 0.11, M.motor, 0, -0.1, -0.06, "y", 8);
    cyl(o, 0.011, 0.2, M.rod, 0, -0.26, -0.06, "y", 6);
    cable(
      o,
      [
        [0, 0, -0.07],
        [0, -0.2, -0.08],
        [0, -0.38, -0.06],
      ],
      0.009,
      M.cable,
    );
    const s = node(`legs_ankle${t}`, o, 0, -0.42, 0);
    motorCan(s, M, 0, 0, 0, 0.035, 0.08, "x");
    span(s, [-0.055, -0.075, -0.075], [0.055, -0.045, 0.19], M.rubber);
    span(s, [-0.05, -0.045, -0.06], [0.05, -0.03, 0.15], M.cover);
    for (const e of [-0.05, 0.15]) span(s, [-0.04, -0.079, e - 0.02], [0.04, -0.073, e + 0.02], M.stripe);
  }
  const o = [];
  const s = (e) => {
    const n = node(e, root, 0, WAIST_Y, 0);
    o.push(e);
    return node(`${e}_in`, n, 0, -1, 0);
  };
  const c = s("torso");
  strut(c, [0, 1.02, -0.07], [0, 1.45, -0.07], 0.05, M.frame);
  for (const e of [1.1, 1.22, 1.34]) span(c, [-0.17, e, -0.09], [0.17, e + 0.02, -0.07], M.frame);
  span(c, [-0.265, 1.4, -0.05], [SHOULDER_X, 1.46, 0.04], M.joint);
  // Chest shell: wide at the shoulders, narrow at the waist, with a window over the battery and computer.
  const shell = node("torso_shell", c);
  shell.scale.z = 0.66;
  const CHEST = [[0.145, 1.03], [0.165, 1.1], [0.205, 1.24], [0.222, 1.36], [0.19, 1.43], [0.1, 1.465]];
  lathe(shell, CHEST, M.cover, 0.72, TAU - 1.44, 12, M.joint);
  lathe(shell, CHEST.slice(0, 2), M.motor, -0.72, 1.44, 4);
  lathe(shell, CHEST.slice(4), M.cover, -0.72, 1.44, 4);
  lathe(shell, CHEST.slice(1, 5).map(([a, b]) => [a - 0.004, b]), M.window, -0.72, 1.44, 4);
  for (const e of [-1, 1]) { const b = box(shell, 0.014, 0.33, 0.02, M.motor, e * 0.132, 1.25, 0.156); b.rotation.set(0.1, 0, -e * 0.11); }
  box(c, 0.09, 0.02, 0.01, M.led, 0, 1.418, 0.137); // status light
  const l = s("battery");
  span(l, [-0.15, 1.1, -0.07], [0.15, 1.27, 0.06], M.batt);
  for (let e = 0; e < 5; e++)
    for (let t = 0; t < 2; t++)
      cyl(l, 0.022, 0.02, M.cell, -0.11 + e * 0.055, 1.145 + t * 0.08, 0.065, "z", 6);
  const u = s("computer");
  span(u, [-0.15, 1.3, -0.06], [0.15, 1.3599999999999999, 0.05], M.pcb);
  span(u, [-0.06, 1.3599999999999999, -0.03], [0.04, 1.375, 0.04], M.joint);
  for (let e = 0; e < 4; e++)
    box(u, 0.02, 0.015, 0.01, e === 3 ? M.lens : M.led, -0.09 + e * 0.06, 1.33, 0.055);
  const d = s("arms");
  const f = [];
  for (const [e, t] of [
    [-1, "R"],
    [1, "L"],
  ]) {
    const r = node(`arms_sh${t}`, d, e * SHOULDER_X, SHOULDER_Y, 0);
    motorCan(r, M, 0, 0, 0, 0.055, 0.09, "x");
    for (const e of [-0.03, 0.03]) strut(r, [0, -0.03, e], [0, -0.27, e], 0.04, M.frame, 0.018);
    ball(r, 0.078, M.cover, e * 0.018, 0.012, 0); // shoulder cover
    lathe(r, [[0.04, -0.26], [0.056, -0.16], [0.062, -0.05]], M.cover, e > 0 ? 0 : Math.PI, Math.PI, 6);
    cable(
      r,
      [
        [-e * 0.03, -0.02, -0.04],
        [-e * 0.035, -0.3 / 2, -0.045],
        [-e * 0.03, -0.27, -0.04],
      ],
      0.008,
      M.cable,
    );
    const i = node(`arms_el${t}`, r, 0, -0.3, 0);
    cyl(i, 0.042, 0.1, M.joint, 0, 0, 0, "x", 8);
    for (const e of [-0.025, 0.025]) strut(i, [0, -0.02, e], [0, -0.24, e], 0.035, M.frame, 0.016);
    for (const t of [-0.018, 0.018]) cyl(i, 0.013, 0.08, M.motor, e * 0.03, -0.1, t, "y", 6);
    lathe(i, [[0.032, -0.25], [0.048, -0.12], [0.05, -0.03]], M.cover, e > 0 ? 0 : Math.PI, Math.PI, 6);
    ball(i, 0.045, M.motor, e * 0.022, 0, 0);
    cable(
      i,
      [
        [-e * 0.025, 0, -0.035],
        [-e * 0.028, -0.25, -0.03],
      ],
      0.007,
      M.cable,
    );
    const a = node(`arms_hand${t}`, i, 0, -0.27, 0);
    cyl(a, 0.022, 0.07, M.joint, 0, 0, 0, "x", 6);
    span(a, [-0.015, -0.1, -0.035], [0.015, -0.015, 0.035], M.joint);
    node(`arms_palm${t}`, a, 0, -0.07, 0);
    for (let r = 0; r < 4; r++) {
      const i = -0.027 + r * 0.018;
      const o = node(`arms_f${t}${r}a`, a, 0, -0.1, i);
      box(o, 0.016, 0.042, 0.014, M.joint, 0, -0.021, 0);
      const s = node(`arms_f${t}${r}b`, o, 0, -0.042, 0);
      box(s, 0.015, 0.036, 0.013, M.joint, 0, -0.018, 0);
      f.push([o.name, s.name, -e]);
    }
    const o = node(`arms_t${t}a`, a, 0, -0.04, 0.04);
    box(o, 0.016, 0.04, 0.015, M.joint, 0, -0.02, 0.01);
    o.rotation.x = 0.5;
    f.push([o.name, null, -e]);
  }
  const p = node("head_neck", s("head"), 0, 1.48, 0);
  motorCan(p, M, 0, 0.02, 0, 0.04, 0.05, "y");
  // Head: a rounded helmet with a wide dark face screen; two cameras glow behind it like eyes.
  limb(p, 0.07, 0.102, 0.09, M.cover, 0, 0.095, 0, 1.1);
  limb(p, 0.102, 0.108, 0.12, M.cover, 0, 0.195, 0, 1.1);
  ball(p, 0.108, M.cover, 0, 0.255, 0, 0.62).scale.z = 1.1;
  const face = node("head_face", p, 0, 0, 0.004);
  face.scale.z = 1.1;
  lathe(face, [[0.098, 0.1], [0.112, 0.15], [0.114, 0.23], [0.104, 0.265]], M.visor, -1.05, 2.1, 6);
  for (const e of [-1, 1]) {
    cyl(p, 0.024, 0.012, M.led, e * 0.042, 0.195, 0.121, "z", 8);
    cyl(p, 0.013, 0.016, M.lens, e * 0.042, 0.195, 0.123, "z", 8);
    cyl(p, 0.04, 0.024, M.motor, e * 0.11, 0.185, 0, "x", 8);
    cyl(p, 0.022, 0.03, M.joint, e * 0.112, 0.185, 0, "x", 8);
  }
  box(p, 0.05, 0.008, 0.01, M.led, 0, 0.135, 0.118); // a small smile
  box(p, 0.012, 0.09, 0.012, M.joint, 0.112, 0.25, -0.01); // antenna
  box(p, 0.02, 0.02, 0.02, M.motor, 0.112, 0.3, -0.01);
  const m = s("wiring");
  const h = {
    shR: [
      [-0.08, 1.27, -0.08],
      [-0.18, 1.39, -0.07],
      [-0.265, SHOULDER_Y, -0.06],
    ],
    shL: [
      [0.08, 1.27, -0.08],
      [0.18, 1.39, -0.07],
      [SHOULDER_X, SHOULDER_Y, -0.06],
    ],
    neck: [
      [0, 1.3599999999999999, -0.06],
      [0, 1.45, -0.06],
      [0, 1.5, -0.04],
    ],
    waist: [
      [0, 1.1, -0.08],
      [0, 1.03, -0.08],
      [0, 0.99, -0.07],
    ],
  };
  for (const e of Object.values(h)) cable(m, e, 0.012, M.cable);
  const g = node("life", root);
  g.scale.setScalar(0);
  const _ = [track("life", "scale", DUR, () => 1)];
  const v = node("table", g);
  span(v, [-0.32, 0.7999999999999999, -0.2], [0.32, TABLE_Y, 0.2], M.frame);
  for (const [e, t] of [
    [-0.28, -0.16],
    [0.28, -0.16],
    [-0.28, 0.16],
    [0.28, 0.16],
  ])
    span(v, [e - 0.02, 0, t - 0.02], [e + 0.02, 0.7999999999999999, t + 0.02], M.joint);
  const y = node("tote", g);
  span(y, [-0.2, 0, -0.18], [0.2, 0.02, 0.18], M.stripe);
  for (const [e, t] of [
    [
      [-0.2, 0, -0.18],
      [0.2, 0.24, -0.16],
    ],
    [
      [-0.2, 0, 0.16],
      [0.2, 0.24, 0.18],
    ],
    [
      [-0.2, 0, -0.18],
      [-0.18, 0.24, 0.18],
    ],
    [
      [0.18, 0, -0.18],
      [0.2, 0.24, 0.18],
    ],
  ])
    span(y, e, t, M.stripe);
  const b = node("box", g);
  span(b, [-BOX[0] / 2, -BOX[1] / 2, -BOX[2] / 2], [BOX[0] / 2, BOX[1] / 2, BOX[2] / 2], M.card);
  span(
    b,
    [-BOX[0] / 2 - 0.002, BOX[1] / 2 - 0.002, -0.03],
    [BOX[0] / 2 + 0.002, BOX[1] / 2 + 0.002, 0.03],
    M.stripe,
  );
  const x = walked(DUR);
  const S = (e) => x - walked(e);
  const C = (e) => +(S(e) < 3.2 && e < 23.5);
  _.push(
    track("table", "position", DUR, (e) => [0, 0, TABLE_Z + S(e)], 30),
    track("table", "scale", DUR, C, 30),
  );
  _.push(
    track("tote", "position", DUR, (e) => [TOTE[0], 0, TOTE[2] + S(e)], 30),
    track("tote", "scale", DUR, C, 30),
  );
  const w = (e) => root.getObjectByName(e);
  const T = w("legs_hipR");
  const E = w("legs_hipL");
  const D = (e) => {
    const n = walking(e);
    const r = e / STRIDE_T;
    const i = HIP_Y - 0.035 * n + 0.012 * n * Math.cos(r * TAU * 2);
    const a = i - HIP_Y;
    for (const [e, t, a] of [
      ["R", 0, T],
      ["L", 0.5, E],
    ]) {
      const o = (((r + t) % 1) + 1) % 1;
      let s;
      let c = 0;
      if (o < STANCE) s = STRIDE * n * (0.5 - o / STANCE);
      else {
        const e = (o - STANCE) / 0.4;
        s = STRIDE * n * (-0.5 + smooth(e));
        c = 0.09 * n * Math.sin(Math.PI * e);
      }
      const [l, u] = legAngles(THIGH, SHIN, s, i - FOOT_H - c);
      a.position.y = i;
      a.rotation.set(-l, 0, 0);
      w(`legs_knee${e}`).rotation.set(u, 0, 0);
      w(`legs_ankle${e}`).rotation.set(l - u, 0, 0);
    }
    for (const t of o) {
      const r = w(t);
      r.position.y = WAIST_Y + a;
      r.rotation.set(0.05 * n, waistTurn(e), 0);
    }
    w("pelvis").position.y = a;
    const s = smooth((e - 10.6) / 1.6) * (1 - smooth((e - 17.4) / 1.4));
    const c = smooth((e - 13) / 1) - smooth((e - 15.9) / 1);
    const l = TABLE_Z - 0.04 * c;
    const u = SHOULDER_Y + a - (TABLE_Y + BOX[1] / 2) - 0.13 * c;
    const [d, p] = legAngles(UPPER_ARM, FOREARM, l, u);
    const m = Math.atan2(l, u);
    const h = m - (d - m);
    for (const [t, r] of [
      [-1, "R"],
      [1, "L"],
    ]) {
      const i = 0.28 * n * Math.sin((e / STRIDE_T) * TAU + (r === "R" ? Math.PI : 0));
      w(`arms_sh${r}`).rotation.set(i * (1 - s) - h * s, 0, -t * 0.06 * (1 - s) - t * 0.12 * s);
      w(`arms_el${r}`).rotation.set(-0.25 * (1 - s) - p * s, 0, 0);
    }
    const g = holding(e);
    for (const [e, t, n] of f) {
      w(e).rotation.set(t ? 0 : 0.5, 0, n * (0.15 + 1 * g));
      if (t) w(t).rotation.set(0, 0, n * (0.2 + 0.9 * g));
    }
    w("head_neck").rotation.set(
      0.35 * smooth((e - 9.6) / 0.8) * (1 - smooth((e - 15.5) / 1)),
      0.25 * Math.sin((e / DUR) * TAU * 2) * n,
      0,
    );
    const _ = w("box");
    if (e < 12.6) _.position.set(0, TABLE_Y + BOX[1] / 2, TABLE_Z + S(e));
    else if (e < 17.15) {
      root.updateMatrixWorld(true);
      const e = w("arms_palmR").getWorldPosition(new THREE.Vector3());
      const n = w("arms_palmL").getWorldPosition(new THREE.Vector3());
      _.position.copy(e.add(n).multiplyScalar(0.5));
    } else {
      const t = smooth((e - 17.15) / 0.3);
      _.position.lerp(new THREE.Vector3(TOTE[0], 0.02 + BOX[1] / 2, TOTE[2]), t);
    }
    _.rotation.set(0, e >= 12.6 && e < 17.15 ? waistTurn(e) : e >= 17.15 ? Math.PI / 2 : 0, 0);
    _.scale.setScalar(C(e));
  };
  const ee = [
    "pelvis",
    ...o,
    "legs_hipR",
    "legs_hipL",
    "legs_kneeR",
    "legs_kneeL",
    "legs_ankleR",
    "legs_ankleL",
    "arms_shR",
    "arms_shL",
    "arms_elR",
    "arms_elL",
    "head_neck",
    "box",
    ...f.flat().filter((e) => typeof e == "string"),
  ];
  _.push(...bakePoses(root, ee, DUR, D));
  const O = node("look_g", g);
  for (const e of [-0.04, 0.04])
    _.push(
      ...arrowStream(
        `look${e > 0 ? "L" : "R"}`,
        O,
        [
          [e, 1.67, 0.15],
          [e * 0.3, 0.99, TABLE_Z],
        ],
        3,
        1,
        DUR,
        M.look,
        0.04,
      ),
    );
  _.push(track("look_g", "scale", DUR, (e) => +(during(e, 9.8, 13.2, 0.2) > 0.5), 30));
  const k = node("sig_g", g);
  for (const [e, t] of Object.entries(h))
    _.push(
      ...arrowStream(
        `sig_${e}`,
        k,
        t.map(([e, t, n]) => [e, t, n - 0.015]),
        2,
        1,
        DUR,
        e === "neck" ? M.sig : M.amps,
        0.03,
      ),
    );
  _.push(track("sig_g", "position", DUR, (e) => [0, -0.035 * walking(e), 0], 30));
  _.push(track("sig_g", "rotation", DUR, (e) => [0, waistTurn(e), 0], 30));
  const A = new THREE.AnimationClip("how_it_works", DUR, _);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [A],
  };
}
export const HUMANOID = {
  id: "humanoid",
  world: "forge",
  build: buildHumanoid,
  clip: "how_it_works",
  // How far it has travelled at time t, in metres: the world in the circle slides past by this much.
  travel: walked,
  heading: "z",
  available: true,
  display: 3.6,
  views: {
    explore: [1.4, 2.6, 4.4],
    how: [2.2, 2.6, 3.8],
    build: [7, 8, 10],
  },
  parts: ["pelvis", "legs", "torso", "battery", "computer", "arms", "head", "wiring"],
  steps: [["pelvis"], ["legs"], ["torso"], ["battery"], ["computer"], ["arms"], ["head"], ["wiring"]],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
