// Shared pieces for the Workshop's vehicles: rings, wheels and spinning tracks.
import * as THREE from "three";
import { cyl, node, track } from "../structures/sk.js";
export const TAU = Math.PI * 2;
export function ring(e, t, n, r, i = 0, a = 0, o = 0, s = "z", c = 24, l = TAU) {
  const u = new THREE.Mesh(new THREE.TorusGeometry(t, n, 8, c, l), r);
  u.position.set(i, a, o);
  if (s === "x") u.rotation.y = Math.PI / 2;
  if (s === "y") u.rotation.x = Math.PI / 2;
  e.add(u);
  return u;
}
export function wheel(e, t, n, r, i, a, o, s = 0, { spokes: c = 6, rim: l = 0.72, disc: u = false } = {}) {
  const d = node(t, e, a, o, s);
  const f = (n - n * l) / 2;
  ring(d, n - f, f, i.tyre, 0, 0, 0, "z", 28);
  cyl(d, n * l, r * 0.7, i.rim, 0, 0, 0, "z", 24, n * l).scale.set(1, 1, 1);
  cyl(d, n * l * 0.92, r * 0.72, i.dark, 0, 0, 0, "z", 24);
  if (u) cyl(d, n * l * 0.9, r * 0.74, i.rim, 0, 0, 0, "z", 24);
  for (let e = 0; e < c; e++) {
    const t = (e / c) * TAU;
    const a = new THREE.Mesh(new THREE.BoxGeometry(n * l * 0.9, n * 0.06, r * 0.5), i.rim);
    a.position.set(Math.cos(t) * n * l * 0.45, Math.sin(t) * n * l * 0.45, 0);
    a.rotation.z = t;
    d.add(a);
  }
  cyl(d, n * 0.16, r * 0.9, i.hub ?? i.rim, 0, 0, 0, "z", 16);
  return d;
}
export const spinTrack = (e, t, n, r = "z") =>
  track(
    e,
    "rotation",
    t,
    (e) => {
      const t = -e * n * TAU;
      return r === "z" ? [0, 0, t] : r === "x" ? [t, 0, 0] : [0, t, 0];
    },
    30,
  );
