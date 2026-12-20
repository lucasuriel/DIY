// Shared pieces for the Med Lab machines.
import * as THREE from "three";
import { ball, box, cyl, face, limb, mat, node, span, track } from "../structures/sk.js";

export const SKIN = () => mat("#c89a7a", { noise: 3 });
export const GLASS_SKIN = () => mat("#e8c8b0", { plain: true, glass: 0.32 });

/**
 * A patient's upper body sitting upright, facing +z, centred on x, with a see-through chest so
 * the heart and lungs inside can be seen. The chest spans y from y0 to y0 + 1.3.
 */
export function torso(parent, x, y0, M) {
  const skin = M.skin;
  // Shoulders, upper arms, neck and head are solid; the chest and belly are see-through.
  span(parent, [x - 0.62, y0 + 1.05, -0.28], [x + 0.62, y0 + 1.3, 0.28], skin);
  for (const s of [-1, 1]) span(parent, [x + s * 0.62 - 0.14, y0 + 0.35, -0.16], [x + s * 0.62 + 0.14, y0 + 1.25, 0.16], skin);
  cyl(parent, 0.13, 0.25, skin, x, y0 + 1.42, 0, "y", 8);
  box(parent, 0.42, 0.5, 0.46, skin, x, y0 + 1.8, 0);
  box(parent, 0.3, 0.1, 0.05, M.dark, x, y0 + 1.86, 0.235); // eyes, closed
  span(parent, [x - 0.5, y0, -0.26], [x + 0.5, y0 + 1.05, 0.26], M.glassSkin);
  span(parent, [x - 0.48, y0 - 0.25, -0.24], [x + 0.48, y0 + 0.02, 0.24], M.gown);
}

/**
 * Small boxes in a row across a screen that draw a moving trace: f(t) gives the height (about
 * -1 to 1) of the newest point; older points scroll left. Returns the tracks.
 */
export function trace(name, parent, x0, y0, z, width, height, n, dur, f, m, lag = 0.06) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const id = `${name}_${i}`;
    const b = node(id, parent, x0 + (i / (n - 1)) * width, y0, z);
    box(b, width / n + 0.01, 0.03, 0.01, m);
    const age = (n - 1 - i) * lag;
    out.push(track(id, "position", dur, (t) => [x0 + (i / (n - 1)) * width, y0 + (height / 2) * f((((t - age) % dur) + dur) % dur), z], 30));
  }
  return out;
}

/** A wheeled cart: a base with four castors, a post, and a top shelf at height h. */
export function cart(parent, x, z, w, d, h, M) {
  span(parent, [x - w / 2, 0.12, z - d / 2], [x + w / 2, 0.22, z + d / 2], M.steel);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(parent, 0.07, 0.06, M.dark, x + sx * (w / 2 - 0.08), 0.07, z + sz * (d / 2 - 0.08), "x", 8);
  span(parent, [x - 0.06, 0.22, z - d / 2 + 0.05], [x + 0.06, h, z - d / 2 + 0.17], M.steel);
  span(parent, [x - w / 2, h, z - d / 2], [x + w / 2, h + 0.08, z + d / 2], M.steel);
}

/**
 * A whole patient, in the same chunky style as the game's other people, with a see-through gown and
 * skin so the organs inside show (the head stays solid, eyes closed). Feet at (x, y, z), facing +z
 * (turned by ry). pose: "sit" (hips at 0.45 m before scaling), "stand", or "lie" (on their back,
 * head towards -x, feet towards +x). h: height. arms: { L: [rx, ry, rz], R: [...] } turn the
 * shoulders. skeleton: show the bones (skull, spine, ribs, pelvis, limbs).
 * Returns { root, at(nodeSuffix, [lx, ly, lz]) } where at() gives model coordinates of a point in
 * a body node's own frame ("upper", "head", "armL", "armR", "legL", "legR"), in unscaled units.
 */
export function patient(name, parent, { x = 0, y = 0, z = 0, ry = 0, pose = "sit", h = 1.75, arms = {}, skeleton = false, skin = "#c89a74", hair = "#2b2118" } = {}) {
  const s = h / 1.75;
  const sit = pose === "sit";
  const M = {
    skin: mat(skin, { noise: 3 }),
    glassSkin: mat("#e8c8b0", { plain: true, glass: 0.28 }),
    gown: mat("#8ab8d0", { plain: true, glass: 0.3 }),
    hair: mat(hair, { noise: 3 }),
    dark: mat("#2b2b35", { noise: 3 }),
    bone: mat("#f2ecd8", { noise: 2 }),
  };
  const root = node(name, parent, x, y, z);
  root.rotation.y = ry;
  const body = node(`${name}_body`, root);
  body.scale.setScalar(s);
  if (pose === "lie") {
    // Lying on the back: the body's up (head) points to -x, its front (face) points up, and it is
    // centred along x with its back resting at y.
    body.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
    body.position.set(0.88 * s, 0.14 * s, 0);
  }
  const dy = sit ? -0.37 : 0;
  const upper = node(`${name}_upper`, body, 0, dy, 0);
  for (const side of [-1, 1]) {
    const k = side < 0 ? "L" : "R";
    const leg = node(`${name}_leg${k}`, body, side * 0.1, sit ? 0.45 : 0.82, 0);
    if (sit) {
      limb(leg, 0.07, 0.088, 0.46, M.gown, 0, 0, 0.2).rotation.x = -Math.PI / 2;
      limb(leg, 0.05, 0.066, 0.4, M.glassSkin, 0, -0.2, 0.4);
      box(leg, 0.11, 0.08, 0.26, M.dark, 0, -0.41, 0.46);
      if (skeleton) { box(leg, 0.04, 0.04, 0.44, M.bone, 0, 0, 0.2); box(leg, 0.035, 0.38, 0.035, M.bone, 0, -0.22, 0.4); }
    } else {
      limb(leg, 0.068, 0.092, 0.4, M.gown, 0, -0.2, 0);
      limb(leg, 0.05, 0.066, 0.38, M.glassSkin, 0, -0.59, 0);
      box(leg, 0.11, 0.08, 0.26, M.dark, 0, -0.78, 0.06);
      if (skeleton) { box(leg, 0.04, 0.4, 0.04, M.bone, 0, -0.2, 0); box(leg, 0.035, 0.36, 0.035, M.bone, 0, -0.58, 0); box(leg, 0.06, 0.04, 0.06, M.bone, 0, -0.4, 0.04); }
    }
    const arm = node(`${name}_arm${k}`, upper, side * 0.29, 1.4, 0);
    const r = arms[k];
    if (r) arm.rotation.set(r[0], r[1], r[2]);
    ball(arm, 0.08, M.gown, -side * 0.015, -0.01, 0);
    limb(arm, 0.056, 0.068, 0.3, M.gown, 0, -0.15, 0);
    limb(arm, 0.04, 0.054, 0.28, M.glassSkin, 0, -0.44, 0);
    box(arm, 0.045, 0.1, 0.08, M.skin, 0, -0.62, 0);
    box(arm, 0.03, 0.055, 0.03, M.skin, -side * 0.025, -0.615, 0.045, -0.5);
    if (skeleton) { box(arm, 0.03, 0.28, 0.03, M.bone, 0, -0.15, 0); box(arm, 0.025, 0.26, 0.025, M.bone, 0, -0.43, 0); }
  }
  limb(upper, 0.17, 0.235, 0.46, M.gown, 0, 1.07, 0, 0.66);
  limb(upper, 0.235, 0.1, 0.12, M.gown, 0, 1.36, 0, 0.66);
  const head = node(`${name}_head`, upper, 0, 1.43, 0);
  face(head, M.skin, M.hair, { eyes: false }); // resting, eyes closed
  if (skeleton) {
    box(upper, 0.05, 0.62, 0.05, M.bone, 0, 1.12, -0.08); // spine
    for (let i = 0; i < 6; i++) {
      const yy = 1.32 - i * 0.07;
      const w = 0.36 - Math.abs(i - 2) * 0.025;
      box(upper, w, 0.025, 0.02, M.bone, 0, yy, 0.09); // ribs, front
      for (const sd of [-1, 1]) box(upper, 0.02, 0.025, 0.17, M.bone, sd * w / 2, yy, 0.0); // ribs, sides
    }
    box(upper, 0.04, 0.22, 0.02, M.bone, 0, 1.24, 0.1); // breastbone
    box(upper, 0.34, 0.12, 0.14, M.bone, 0, 0.86, -0.01); // pelvis
    box(upper, 0.4, 0.03, 0.04, M.bone, 0, 1.38, 0.02); // collarbones
  }
  root.updateWorldMatrix(true, true);
  const v = new THREE.Vector3();
  const at = (suffix, p) => {
    const n = root.getObjectByName(`${name}_${suffix}`);
    n.updateWorldMatrix(true, false);
    v.set(...p);
    n.localToWorld(v); // the model's own parents sit at the origin, so this is model space
    return [v.x, v.y, v.z];
  };
  return { root, at, s };
}

/**
 * A patient sitting in a recliner, facing +x, with the left arm (towards +z, the front) reaching
 * forward and down onto a padded armrest, ready for a needle or a drip. x: the patient's seat
 * centre. Returns { P, point(along, up) } where point() gives a spot on the left forearm:
 * along 0 = shoulder, 0.62 = back of the hand; up = height above the arm's centre line.
 */
export function armPatient(name, parent, x, z, M, { seat = 0.6, skin, hair } = {}) {
  const h = 2.0;
  const S = h / 1.75;
  const YP = seat - 0.37 * S;
  const P = patient(name, parent, { x, y: YP, z, ry: Math.PI / 2, pose: "sit", h, skin, hair, arms: { L: [-0.95, 0, -0.05], R: [0, 0, 0.12] } });
  const point = (along, up = 0.066) => P.at("armL", [0, -along, up]);
  // The recliner: a padded seat and back, a footrest and an armrest under the arm.
  const ch = new THREE.Group();
  parent.add(ch);
  const sp = (a, b, m) => span(ch, a, b, m);
  sp([x - 0.36, seat - 0.12, z - 0.34], [x + 0.34, seat, z + 0.34], M.chair);
  sp([x - 0.5, seat, z - 0.36], [x - 0.36, seat + 1.0, z + 0.36], M.chair);
  sp([x - 0.3, 0.0, z - 0.3], [x + 0.3, 0.06, z + 0.3], M.dark);
  sp([x - 0.05, 0.06, z - 0.05], [x + 0.05, seat - 0.12, z + 0.05], M.steel);
  sp([x + 0.34, YP - 0.06, z - 0.3], [x + 0.72, YP, z + 0.3], M.chair); // footrest
  sp([x + 0.3, YP, z - 0.04], [x + 0.36, seat - 0.12, z + 0.04], M.steel);
  const hand = point(0.62, -0.066);
  const fore = point(0.3, -0.066);
  const az = hand[2];
  sp([fore[0] - 0.05, seat - 0.12, az - 0.1], [fore[0] + 0.05, hand[1] - 0.05, az + 0.1], M.steel);
  sp([fore[0] - 0.12, hand[1] - 0.06, az - 0.11], [hand[0] + 0.12, hand[1] - 0.01, az + 0.11], M.chair);
  return { P, point };
}
