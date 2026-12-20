// DELTA ROBOT: three motors on top swing three arms; thin rods carry a small platform that picks
// parts off a moving belt and packs them in a tray. Two seconds a pick, six picks, 12 s loop. The
// arm angles come from the real delta-robot geometry (inverse kinematics).
import * as THREE from "three";
import { keepLowPoly } from "../clean.js";
import { arrowStream, box, cyl, node, span, track } from "../structures/sk.js";
import { bakePoses, cable, motorCan, robotMats, smooth, strut } from "./kit.js";
const DUR = 12;
const CYCLE = 2;
const MOTOR_Y = 1.42;
const BASE_SIDE = 0.45;
const PLATE_SIDE = 0.12;
const UPPER = 0.28;
const ROD = 0.62;
const TAN30 = Math.tan(Math.PI / 6);
const BELT_X = 0.22;
const TRAY = [-0.24, 0.05];
const SLOTS = [
  [-0.08, -0.05],
  [0, -0.05],
  [0.08, -0.05],
  [-0.08, 0.05],
  [0, 0.05],
  [0.08, 0.05],
].map(([e, t]) => [TRAY[0] + e, TRAY[1] + t]);
const TRAVEL_Z = -0.55;
const PICK_Z = -0.71;
const ARM_ANGLES = [0, (2 * Math.PI) / 3, (-2 * Math.PI) / 3];
const BELT_SPEED = 0.25;
const BELT_Y = 0.6;
const beltZ = (e) => BELT_SPEED * (e - 0.7);
function armAngle(e, t, n) {
  const r = -0.5 * TAN30 * BASE_SIDE;
  t -= 0.5 * TAN30 * PLATE_SIDE;
  const i = (e * e + t * t + n * n + UPPER * UPPER - ROD * ROD - r * r) / (2 * n);
  const a = (r - t) / n;
  const o = -(i + a * r) * (i + a * r) + UPPER * (a * a * UPPER + UPPER);
  const s = (r - i * a - Math.sqrt(Math.max(0, o))) / (a * a + 1);
  const c = i + a * s;
  return Math.atan(-c / (r - s)) + (s > r ? Math.PI : 0);
}
const turn = (e, t, n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)];
const armAngles = (e, t, n) =>
  ARM_ANGLES.map((r) => {
    const [i, a] = turn(e, t, -r);
    return armAngle(i, a, n);
  });
const toScene = (e, t, n) => new THREE.Vector3(e, MOTOR_Y + n, t);
function toolAt(e) {
  const t = Math.floor(e / CYCLE) % 6;
  const n = e - Math.floor(e / CYCLE) * CYCLE;
  const r = SLOTS[t];
  const i = (e, t, n) => e.map((e, r) => e + (t[r] - e) * smooth(n));
  const a = [BELT_X, beltZ(0.45), TRAVEL_Z];
  let o;
  o =
    n < 0.45
      ? a
      : n < 0.65
        ? [BELT_X, beltZ(n), TRAVEL_Z + -0.15999999999999992 * smooth((n - 0.45) / 0.2)]
        : n < 0.8
          ? [BELT_X, beltZ(n), PICK_Z]
          : n < 0.95
            ? [BELT_X, beltZ(n), PICK_Z + 0.15999999999999992 * smooth((n - 0.8) / 0.15)]
            : n < 1.35
              ? i([BELT_X, beltZ(0.95), TRAVEL_Z], [...r, TRAVEL_Z], (n - 0.95) / 0.4)
              : n < 1.5
                ? [...r, TRAVEL_Z + -0.1299999999999999 * smooth((n - 1.35) / 0.15)]
                : n < 1.6
                  ? [...r, -0.6799999999999999]
                  : n < 1.72
                    ? [...r, -0.6799999999999999 + 0.12999999999999992 * smooth((n - 1.6) / 0.12)]
                    : i([...r, TRAVEL_Z], a, (n - 1.72) / 0.28);
  return {
    p: o,
    hold: n > 0.7 && n < 1.55,
    u: n,
    k: t,
  };
}
function buildDelta() {
  const scene = new THREE.Group();
  const root = node("delta", scene);
  const M = robotMats();
  const r = node("frame", root);
  for (const [e, t] of [
    [-0.6, -0.5],
    [0.6, -0.5],
    [-0.6, 0.5],
    [0.6, 0.5],
  ])
    strut(r, [e, 0, t], [e, 1.54, t], 0.05, M.frame);
  for (const e of [-0.5, 0.5]) strut(r, [-0.6, 1.52, e], [0.6, 1.52, e], 0.05, M.frame);
  for (const e of [-0.6, 0.6]) strut(r, [e, 1.52, -0.5], [e, 1.52, 0.5], 0.05, M.frame);
  span(r, [-0.6, 1.5, -0.15], [0.6, 1.54, 0.15], M.joint);
  const i = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 3), M.joint);
  i.position.y = 1.48;
  i.rotation.y = Math.PI / 6;
  r.add(i);
  span(r, [-0.62, 0, -0.52], [0.62, 0.02, 0.52], M.floor2);
  span(r, [-0.58, 0.3, -0.51], [0.58, 0.9, -0.49], M.cover);
  span(r, [-0.61, 0.3, -0.48], [-0.59, 0.9, 0.48], M.cover);
  const a = node("motors", root);
  const o = -0.5 * TAN30 * BASE_SIDE;
  for (const [e, t] of ARM_ANGLES.entries()) {
    const r = node(`motors_${e}`, a, 0, MOTOR_Y, 0);
    r.rotation.y = -t;
    motorCan(r, M, 0, 0, o * 0.15, 0.055, 0.12, "x");
    span(r, [-0.045, -0.045, o - 0.02], [0.045, 0.045, o * 0.45], M.joint);
  }
  const s = node("arms", root);
  const c = [];
  for (const [e, t] of ARM_ANGLES.entries()) {
    const r = node(`arms_piv${e}`, s, 0, MOTOR_Y, 0);
    r.rotation.y = -t;
    const i = node(`arms_up${e}`, r, 0, 0, o);
    strut(i, [0, 0, 0], [0, 0, -0.28], 0.045, M.motor, 0.035);
    cyl(i, 0.022, 0.11, M.joint, 0, 0, -0.28, "x", 8);
    c.push(i.name);
  }
  const l = node("rods", root);
  const u = [];
  for (let e = 0; e < 3; e++)
    for (const t of [-0.04, 0.04]) {
      const r = node(`rods_${e}_${t > 0 ? "a" : "b"}`, l);
      cyl(r, 0.008, ROD, M.rod, 0, 0, 0, "y", 6);
      u.push({
        name: r.name,
        i: e,
        off: t,
      });
    }
  const d = node("platform_move", node("platform", root));
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 3), M.joint);
  f.rotation.y = Math.PI / 6;
  d.add(f);
  cyl(d, 0.014, 0.05, M.steel, 0, -0.035, 0, "y", 6);
  cyl(d, 0.028, 0.022, M.batt, 0, -0.068, 0, "y", 8, 0.014);
  const p = node("conveyor", root);
  span(p, [0.1, 0.5499999999999999, -0.5], [0.33999999999999997, 0.58, 0.35], M.frame);
  for (const e of [-0.5, 0.35]) cyl(p, 0.035, 0.24, M.steel, BELT_X, 0.565, e, "x", 8);
  for (const e of [-0.42, 0.28])
    for (const t of [-1, 1])
      strut(p, [BELT_X + t * 0.12, 0, e], [BELT_X + t * 0.12, 0.5499999999999999, e], 0.03, M.frame);
  const m = node("conveyor_belt", p);
  for (let e = 0; e < 18; e++)
    span(m, [0.11, 0.58, -0.5 + e * 0.05], [0.33, BELT_Y, -0.5 + e * 0.05 + 0.04], M.rubber);
  span(p, [TRAY[0] - 0.16, 0.5, TRAY[1] - 0.12], [TRAY[0] + 0.16, 0.54, TRAY[1] + 0.12], M.stripe);
  for (const [e, t] of SLOTS) span(p, [e - 0.035, 0.54, t - 0.04], [e + 0.035, 0.545, t + 0.04], M.joint);
  strut(p, [TRAY[0], 0, TRAY[1]], [TRAY[0], 0.5, TRAY[1]], 0.08, M.frame);
  const h = node("vacuum", root);
  span(h, [0.44, 0.75, -0.48], [0.58, 0.92, -0.36], M.batt);
  cable(
    h,
    [
      [0.5, 0.92, -0.42],
      [0.55, 1.47, -0.4],
      [0.2, 1.5699999999999998, -0.1],
      [0.02, 1.54, 0],
    ],
    0.014,
    M.batt,
  );
  cyl(node("vacuum_hose", h, 0, 1.52, 0), 0.011, 1, M.batt, 0, -0.5, 0, "y", 6);
  const g = node("camera", root);
  strut(g, [BELT_X, 1.52, -0.3], [BELT_X, 1.24, -0.3], 0.025, M.frame);
  span(g, [0.175, 1.18, -0.345], [0.265, 1.24, -0.255], M.joint);
  cyl(g, 0.02, 0.02, M.lens, BELT_X, 1.17, -0.3, "y", 8);
  const _ = node("controller", root);
  span(_, [-0.74, 0.6, 0.3], [-0.62, 0.95, 0.48], M.joint);
  for (const e of [0.88, 0.83, 0.78]) box(_, 0.01, 0.025, 0.025, M.led, -0.615, e, 0.4);
  const v = ARM_ANGLES.map((e, t) => {
    const [r, i] = turn(0, o * 0.15, e);
    return cable(
      _,
      [
        [-0.66, 0.95, 0.4],
        [-0.6, 1.5499999999999998, 0.44],
        [r * 0.6 - 0.05, 1.5499999999999998, i * 0.6 + 0.05 * t],
        [r, 1.48, i],
      ],
      0.01,
      M.cable,
    );
  });
  const y = (e) => {
    const { p: t } = toolAt(e);
    const n = armAngles(...t);
    return {
      th: n,
      P: toScene(...t),
      elbows: ARM_ANGLES.map((e, t) => {
        const [r, i] = turn(0, o - UPPER * Math.cos(n[t]), e);
        return toScene(r, i, -0.28 * Math.sin(n[t]));
      }),
      joints: ARM_ANGLES.map((e) => {
        const [n, r] = turn(0, -0.5 * TAN30 * PLATE_SIDE, e);
        return toScene(t[0] + n, t[1] + r, t[2]);
      }),
      tang: ARM_ANGLES.map((e) => {
        const [t, n] = turn(1, 0, e);
        return new THREE.Vector3(t, 0, n);
      }),
    };
  };
  const b = (e) => root.getObjectByName(e);
  const x = new THREE.Vector3(0, 1, 0);
  const S = (e) => {
    const t = y(e);
    c.forEach((e, n) => b(e).rotation.set(-t.th[n], 0, 0));
    for (const e of u) {
      const n = t.elbows[e.i].clone().addScaledVector(t.tang[e.i], e.off);
      const r = t.joints[e.i].clone().addScaledVector(t.tang[e.i], e.off);
      const i = b(e.name);
      i.position.copy(n).add(r).multiplyScalar(0.5);
      i.quaternion.setFromUnitVectors(x, r.sub(n).normalize());
    }
    b("platform_move").position.copy(t.P);
    const n = b("vacuum_hose");
    const r = new THREE.Vector3(0.02, 1.54, 0);
    const i = t.P.clone()
      .add(new THREE.Vector3(0.03, 0.02, 0))
      .sub(r);
    n.position.copy(r);
    n.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), i.clone().normalize());
    n.scale.set(1, i.length(), 1);
    return t;
  };
  S(0);
  const C = node("life", root);
  C.scale.setScalar(0);
  const w = [track("life", "scale", DUR, () => 1)];
  const T = [];
  for (let e = 0; e < 8; e++) {
    const t = node(`sweet_${e}`, C);
    cyl(t, 0.026, 0.022, e % 2 ? M.motor : M.stripe, 0, 0, 0, "y", 8);
    T.push(t.name);
  }
  const E = (e, t) => {
    for (let n = 0; n < 8; n++) {
      const r = b(T[n]);
      const i = n * CYCLE + 0.7;
      const a = n * CYCLE + 1.55;
      if (e < i) {
        const t = BELT_SPEED * (e - i);
        r.position.set(BELT_X, 0.611, t);
        r.scale.setScalar(+(t > -0.48));
      } else if (e < a) {
        r.position.set(t.P.x, t.P.y - 0.09, t.P.z);
        r.scale.setScalar(1);
      } else {
        const [t, i] = SLOTS[n % 6];
        r.position.set(t, 0.556, i);
        r.scale.setScalar(+(n < 6 && e < 11.88));
      }
    }
  };
  const D = [...c, ...u.map((e) => e.name), "platform_move", "vacuum_hose", ...T];
  w.push(
    ...bakePoses(root, D, DUR, (e) => {
      const t = S(e);
      E(e, t);
    }),
  );
  w.push(track("conveyor_belt", "position", DUR, (e) => [0, 0, (BELT_SPEED * e) % 0.05], 30));
  const ee = node("look_g", C);
  w.push(
    ...arrowStream(
      "look",
      ee,
      [
        [BELT_X, 1.16, -0.3],
        [BELT_X, 0.65, -0.12],
      ],
      2,
      0.5,
      DUR,
      M.look,
      0.04,
    ),
  );
  w.push(track("look_g", "scale", DUR, (e) => +(toolAt(e).u < 0.5), 30));
  const O = node("amps_g", C);
  for (const [e, t] of v.entries())
    w.push(
      ...arrowStream(
        `amps${e}`,
        O,
        t.map(([e, t, n]) => [e, t + 0.02, n]),
        3,
        1,
        DUR,
        M.amps,
        0.035,
      ),
    );
  const k = node("vac_g", C);
  w.push(
    ...arrowStream(
      "vac",
      k,
      [
        [0.02, 1.56, 0],
        [0.2, 1.5899999999999999, -0.1],
        [0.55, 1.49, -0.4],
        [0.5, 0.94, -0.42],
      ],
      3,
      0.6,
      DUR,
      M.look,
      0.035,
    ),
  );
  w.push(track("vac_g", "scale", DUR, (e) => +!!toolAt(e).hold, 30));
  const A = new THREE.AnimationClip("how_it_works", DUR, w);
  keepLowPoly(scene);
  return {
    scene: scene,
    animations: [A],
  };
}
export const DELTA = {
  id: "delta",
  world: "forge",
  build: buildDelta,
  clip: "how_it_works",
  available: true,
  display: 3.2,
  views: {
    explore: [1.4, 2.4, 4.2],
    how: [1.4, 2.2, 3.8],
    build: [7, 8, 10],
  },
  parts: ["frame", "motors", "arms", "rods", "platform", "conveyor", "vacuum", "camera", "controller"],
  steps: [
    ["frame"],
    ["motors"],
    ["arms"],
    ["rods"],
    ["platform"],
    ["conveyor"],
    ["vacuum"],
    ["camera"],
    ["controller"],
  ],
  tutorial: {
    parts: 7,
    tools: 6,
    steps: 6,
  },
};
