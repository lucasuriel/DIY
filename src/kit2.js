// Shared helpers for the newer machines, so each file can spend its lines on the machine itself.
import * as THREE from "three";
import { mat, node, track } from "./structures/sk.js";
import { keepLowPoly } from "./clean.js";
import { TAU, pace, spin } from "./power/pk.js";

export { TAU, pace, spin };
export const DUR = 12;
/** The usual run: speeds up from 1 s, full speed 2.5-9.5 s, stops by 11.2 s, so the loop starts at rest. */
export const RUN = [1, 2.5, 9.5, 11.2];
export const go = pace(...RUN);
export const turns = (n, run = RUN) => spin(...run, n, DUR);

/** Materials from a short list: name -> colour, or [colour, options] for mat(). */
export function mats(list) {
  const M = {};
  for (const [k, v] of Object.entries(list)) M[k] = Array.isArray(v) ? mat(v[0], v[1]) : mat(v, { noise: 3 });
  return M;
}
export const glowMat = (c, glass = 0) => mat(c, { plain: true, glow: c, glass });

/** A new machine: scene, its root node, the hidden "life" node (shown only in How It Works) and a tracks list. */
export function start(id) {
  const scene = new THREE.Group();
  const root = node(id, scene);
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  return { scene, root, life, tracks };
}
export function finish(scene, tracks) {
  keepLowPoly(scene);
  return { scene, animations: [new THREE.AnimationClip("how_it_works", DUR, tracks)] };
}
/** A node that only shows between t0 and t1 of the loop. */
export const between = (name, t0, t1) => track(name, "scale", DUR, (t) => (t >= t0 && t < t1 ? 1 : 0), 30);

/** The game's definition of a machine; parts in build order, one step per part unless steps given. */
export function def(id, world, build, parts, extra = {}) {
  return {
    id, world, build, clip: "how_it_works", available: true, display: 4,
    views: { explore: [2.8, 3.2, 6.4], how: [2.2, 2.9, 5.8], build: [6.5, 8.5, 10.5] },
    parts, steps: parts.map((p) => [p]), tutorial: { parts: 6, tools: 5, steps: 6 },
    ...extra,
  };
}
