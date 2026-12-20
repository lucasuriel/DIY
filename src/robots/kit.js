// Shared pieces for the Bot Forge robots: materials, struts, cables, motors, two-link leg angles, a
// floor that slides under a walking robot, and baking posed nodes into animation tracks.
import * as THREE from "three";
import { cyl, mat, node, track } from "../structures/sk.js";
export const TAU = Math.PI * 2;
const clamp01 = (e) => Math.min(1, Math.max(0, e));
export const smooth = (e) => {
  const t = clamp01(e);
  return t * t * (3 - 2 * t);
};
export const during = (e, t, n, r = 0.5) => smooth((e - t) / r) * (1 - smooth((e - (n - r)) / r));
export function robotMats(e = {}) {
  return {
    cover: mat("#E6E0D2", {
      noise: 4,
      line: "#d2ccbe",
      every: 8,
    }),
    cover2: mat("#d8d4ca", {
      noise: 4,
    }),
    frame: mat("#7f8f9a", {
      noise: 3,
    }),
    joint: mat("#2b2b35", {
      noise: 3,
    }),
    motor: mat("#c8693a", {
      noise: 3,
    }),
    copper: mat("#b0703a", {
      noise: 2,
    }),
    steel: mat("#b3b8bd", {
      noise: 2,
    }),
    rod: mat("#d8dce0", {
      noise: 1,
    }),
    cable: mat("#1c1c22", {
      plain: true,
    }),
    pcb: mat("#2f6b3a", {
      noise: 3,
      line: "#3f8a4a",
      every: 4,
    }),
    batt: mat("#3a6ea8", {
      noise: 3,
    }),
    cell: mat("#2a4a8a", {
      noise: 3,
      line: "#7fa8d8",
      every: 4,
    }),
    led: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    lens: mat("#7fd8ff", {
      plain: true,
      glow: "#1f4a6e",
    }),
    visor: mat("#14182a", {
      noise: 1,
    }),
    rubber: mat("#24242c", {
      noise: 3,
    }),
    floor: mat("#4a4f56", {
      noise: 4,
      line: "#3a3f46",
      every: 8,
    }),
    floor2: mat("#3a3f46", {
      noise: 4,
    }),
    stripe: mat("#e0b040", {
      noise: 3,
    }),
    card: mat("#c8a070", {
      noise: 5,
      line: "#b08858",
      every: 8,
    }),
    sig: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
    }),
    amps: mat("#ffe94a", {
      plain: true,
      glow: "#ffd400",
    }),
    look: mat("#39FF14", {
      plain: true,
      glow: "#39FF14",
      glass: 0.75,
    }),
    ...e,
  };
}
export function strut(e, t, n, r, i, a = r) {
  const o = new THREE.Vector3(...t);
  const s = new THREE.Vector3(...n);
  const c = new THREE.Mesh(new THREE.BoxGeometry(r, Math.max(0.0001, o.distanceTo(s)), a), i);
  c.position.copy(o).add(s).multiplyScalar(0.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), s.clone().sub(o).normalize());
  e.add(c);
  return c;
}
export function cable(e, t, n, r) {
  for (let i = 0; i < t.length - 1; i++) {
    const a = new THREE.Vector3(...t[i]);
    const o = new THREE.Vector3(...t[i + 1]);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(n, n, Math.max(0.0001, a.distanceTo(o)), 6), r);
    s.position.copy(a).add(o).multiplyScalar(0.5);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), o.clone().sub(a).normalize());
    e.add(s);
    if (i > 0) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(n * 1.05, 6, 4), r);
      t.position.copy(a);
      e.add(t);
    }
  }
  return t;
}
export function motorCan(e, t, n, r, i, a, o, s = "x") {
  cyl(e, a, o, t.motor, n, r, i, s, 8);
  cyl(e, a * 0.82, o * 1.08, t.copper, n, r, i, s, 8);
  const c = o * 0.55;
  const [l, u, d] = s === "x" ? [c, 0, 0] : s === "y" ? [0, c, 0] : [0, 0, c];
  cyl(e, a * 0.6, o * 0.15, t.joint, n + l, r + u, i + d, s, 8);
  cyl(e, a * 0.6, o * 0.15, t.joint, n - l, r - u, i - d, s, 8);
}
export function legAngles(e, t, n, r) {
  const i = Math.min(Math.hypot(n, r), e + t - 0.0001);
  const a = Math.atan2(n, r);
  const o = Math.acos(Math.min(1, Math.max(-1, (e * e + i * i - t * t) / (2 * e * i))));
  const s = Math.acos(Math.min(1, Math.max(-1, (e * e + t * t - i * i) / (2 * e * t))));
  return [a + o, Math.PI - s];
}
export function distanceOf(e, t, n = 1 / 240) {
  const r = Math.ceil(t / n);
  const i = new Float32Array(r + 1);
  for (let t = 1; t <= r; t++) i[t] = i[t - 1] + e((t - 0.5) * n) * n;
  return (e) => {
    const t = Math.min(r, Math.max(0, e / n));
    const a = Math.floor(t);
    const o = t - a;
    return i[a] + (i[Math.min(r, a + 1)] - i[a]) * o;
  };
}
export function movingFloor(e, t, n, r, i, { w: a = 1.4, z0: o = -3, z1: s = 4, p: c = 1, y: l = 0 } = {}) {
  const u = node(t, e);
  for (let e = o; e < s + c; e += c) {
    const t = new THREE.Mesh(
      new THREE.BoxGeometry(a * 2, 0.04, c * 0.96),
      Math.round((e - o) / c) % 2 ? n.floor : n.floor2,
    );
    t.position.set(0, l - 0.02, e + c / 2);
    u.add(t);
  }
  return track(t, "position", i, (e) => [0, 0, -(r(e) % c)], 30);
}
export function bakePoses(e, t, n, r, i = 30) {
  const a = t.map((t) => {
    const n = e.getObjectByName(t);
    if (!n) throw Error(`bake: no node ${t}`);
    return n;
  });
  const o = a.map((e) => [e.position.clone(), e.quaternion.clone(), e.scale.clone()]);
  const s = Math.round(n * i);
  const c = [];
  const l = a.map(() => []);
  const u = a.map(() => []);
  const d = a.map(() => []);
  for (let e = 0; e <= s; e++) {
    const t = (e / s) * n;
    c.push(t);
    r(t === n ? 0 : t);
    a.forEach((e, t) => {
      l[t].push(e.position.x, e.position.y, e.position.z);
      u[t].push(e.quaternion.x, e.quaternion.y, e.quaternion.z, e.quaternion.w);
      d[t].push(e.scale.x, e.scale.y, e.scale.z);
    });
  }
  a.forEach((e, t) => {
    e.position.copy(o[t][0]);
    e.quaternion.copy(o[t][1]);
    e.scale.copy(o[t][2]);
  });
  const f = [];
  a.forEach((e, t) => {
    f.push(new THREE.VectorKeyframeTrack(`${e.name}.position`, c, l[t]));
    f.push(new THREE.QuaternionKeyframeTrack(`${e.name}.quaternion`, c, u[t]));
    if (d[t].some((e, n) => Math.abs(e - d[t][n % 3]) > 0.000001))
      f.push(new THREE.VectorKeyframeTrack(`${e.name}.scale`, c, d[t]));
  });
  return f;
}
