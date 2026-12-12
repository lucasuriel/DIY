// Shared helpers for the Power Yard machines.
import * as THREE from "three";
import { lathe, node } from "../structures/sk.js";

export const TAU = Math.PI * 2;
export const clamp01 = (k) => Math.min(1, Math.max(0, k));
export const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };

/**
 * The angle of something that is still until t0, speeds up until t1, runs steadily until t2 and
 * slows to a stop at t3, turning a whole number of times per loop (so the loop has no jump).
 */
export function spin(t0, t1, t2, t3, turns, dur) {
  const N = 600;
  const speed = (t) => (t < t0 || t > t3 ? 0 : t < t1 ? smooth((t - t0) / (t1 - t0)) : t < t2 ? 1 : 1 - smooth((t - t2) / (t3 - t2)));
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + speed(((i - 0.5) / N) * dur));
  const k = (turns * TAU) / acc[N];
  return (t) => {
    const f = Math.min(N, Math.max(0, (t / dur) * N));
    const i = Math.floor(f);
    return k * (acc[i] + (i < N ? (acc[i + 1] - acc[i]) * (f - i) : 0));
  };
}
/** How fast a spin() is going at t, from 0 to 1. */
export const pace = (t0, t1, t2, t3) => (t) => (t < t0 || t > t3 ? 0 : t < t1 ? smooth((t - t0) / (t1 - t0)) : t < t2 ? 1 : 1 - smooth((t - t2) / (t3 - t2)));

/** A node whose local y axis runs along world +x, for shells and parts built along a shaft. */
export function alongX(name, parent, x = 0, y = 0, z = 0) {
  const n = node(name, parent, x, y, z);
  n.rotation.z = -Math.PI / 2;
  return n;
}
/** A shell round the x axis from x0 to x1 (radius r), open at the front by `open` radians. */
export function shellX(parent, x0, x1, r, m, open = 0, seg = 16, mInner = m) {
  const n = new THREE.Group();
  n.rotation.z = -Math.PI / 2;
  parent.add(n);
  // In the turned node, local y is world x and local x is world -y; phi 0 still faces +z.
  lathe(n, [[r, x0], [r, x1]], m, open / 2, TAU - open, seg, mInner);
  return n;
}

/**
 * A cable pit: a concrete box set into the ground with a steel lid, where cables dive underground
 * to the next machine. Cables should end at (x, 0.1, z).
 */
export function cablePit(parent, x, z, mConcrete, mLid, w = 0.7, d = 0.7) {
  const n = new THREE.Group();
  parent.add(n);
  const add = (geo, m, px, py, pz) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); n.add(me); };
  add(new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2), mConcrete, x, 0.08, z);
  add(new THREE.BoxGeometry(w, 0.04, d), mLid, x, 0.18, z);
  return n;
}

/**
 * A line gantry: two steel legs and a cross-beam at height h with n insulators hanging under it,
 * where overhead lines end and carry on out of the scene. Lines should end at (x, h - 0.55, z_i).
 */
export function gantry(parent, x, zs, h, mSteel, mPorcelain, mConcrete) {
  const n = new THREE.Group();
  parent.add(n);
  const add = (geo, m, px, py, pz) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); n.add(me); };
  const z0 = Math.min(...zs) - 0.5;
  const z1 = Math.max(...zs) + 0.5;
  for (const z of [z0, z1]) {
    add(new THREE.BoxGeometry(0.14, h, 0.14), mSteel, x, h / 2, z);
    add(new THREE.BoxGeometry(0.4, 0.2, 0.4), mConcrete, x, 0.1, z);
  }
  add(new THREE.BoxGeometry(0.16, 0.16, z1 - z0 + 0.2), mSteel, x, h, (z0 + z1) / 2);
  for (const z of zs) for (let k = 0; k < 3; k++) add(new THREE.CylinderGeometry(k % 2 ? 0.05 : 0.08, k % 2 ? 0.05 : 0.08, 0.1, 8), mPorcelain, x, h - 0.15 - k * 0.12, z);
  return n;
}
