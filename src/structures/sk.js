// Structure kit: builds a Civil Yard structure in code, in metres, the way the machines come out of
// their model files: one top-level node per layer (named like the parts), meshes merged per layer
// and material, and an AnimationClip made by sampling plain functions of time.
import * as THREE from "three";
import { pixelTexture } from "../ps1.js";

// ---------------------------------------------------------------- materials
const texCache = new Map();
/**
 * A PS1-ready material (converted by convertModel): a small noisy pixel texture in `color`.
 * glow: emissive color (lamps, lit windows, load arrows). glass: see-through.
 */
export function mat(color, { noise = 6, line = null, every = 16, repeat = 1, glow = null, glass = 0, plain = false } = {}) {
  let map = null;
  if (!plain) {
    const key = `${color}|${noise}|${line}|${every}|${repeat}`;
    map = texCache.get(key);
    if (!map) {
      map = pixelTexture(color, { size: 16, noise, line, every, repeat, seed: texCache.size + 3 });
      texCache.set(key, map);
    }
  }
  const m = new THREE.MeshLambertMaterial({
    color: plain ? color : "#ffffff",
    map,
    emissive: glow ? new THREE.Color(glow) : new THREE.Color(0),
    transparent: !!glass,
    opacity: glass ? glass : 1,
  });
  return m;
}

// ---------------------------------------------------------------- nodes and shapes
export function node(name, parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
export function box(parent, w, h, d, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}
/** A box spanning two corners: [x0,y0,z0] to [x1,y1,z1]. */
export function span(parent, a, b, m) {
  return box(parent, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
export function cyl(parent, r, h, m, x = 0, y = 0, z = 0, axis = "y", seg = 8, rTop) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, h, seg), m);
  mesh.position.set(x, y, z);
  if (axis === "x") mesh.rotation.z = Math.PI / 2;
  if (axis === "z") mesh.rotation.x = Math.PI / 2;
  parent.add(mesh);
  return mesh;
}
const UP = new THREE.Vector3(0, 1, 0);
/** A square beam w x h from point a to point b (h measured in the vertical plane when it can be). */
export function beam(parent, a, b, w, m, h = w) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, A.distanceTo(B), h), m);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
  parent.add(mesh);
  return mesh;
}
/** A round pipe from a through each point, with chunky elbows. */
export function pipe(parent, pts, r, m, seg = 5) {
  for (let i = 0; i < pts.length - 1; i++) {
    const A = new THREE.Vector3(...pts[i]);
    const B = new THREE.Vector3(...pts[i + 1]);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), m);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
    parent.add(mesh);
  }
  // Rounded elbows where the pipe bends, so joints look like real bends, not boxes.
  for (let i = 1; i < pts.length - 1; i++) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, seg + 1, 4), m);
    e.position.set(...pts[i]);
    parent.add(e);
  }
}
/**
 * A smooth, bendy hose or cable through the given points (a curve through them, not straight
 * segments). Returns the curve's sampled points, for arrow streams that follow it.
 */
export function hose(parent, pts, r, m, seg = 6, n = 0) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const steps = n || Math.max(8, Math.round(curve.getLength() / 0.06));
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, steps, r, seg, false), m));
  return curve.getSpacedPoints(Math.max(4, Math.round(steps / 3))).map((v) => v.toArray());
}
/** A flat prism from a 2D outline (in the x-y plane), d thick along z. */
export function prism(parent, outline, d, m, x = 0, y = 0, z = 0, ry = 0) {
  const shape = new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  parent.add(mesh);
  return mesh;
}

/**
 * A flat wall panel along an axis with rectangular holes: runs from a to b along x (axis "x", at
 * z = c) or along z (axis "z", at x = c), from y0 to y1, t thick. holes: [[from, to, yBottom, yTop]].
 */
export function holedPanel(parent, axis, c, a, b, y0, y1, t, m, holes = []) {
  const cuts = [a, b, ...holes.flatMap((h) => [h[0], h[1]])].sort((p, q) => p - q);
  const put = (u0, u1, v0, v1) => {
    if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return;
    if (axis === "x") span(parent, [u0, v0, c - t / 2], [u1, v1, c + t / 2], m);
    else span(parent, [c - t / 2, v0, u0], [c + t / 2, v1, u1], m);
  };
  for (let i = 0; i < cuts.length - 1; i++) {
    const u0 = cuts[i];
    const u1 = cuts[i + 1];
    const mid = (u0 + u1) / 2;
    const h = holes.find((q) => mid > q[0] && mid < q[1]);
    if (!h) put(u0, u1, y0, y1);
    else {
      put(u0, u1, y0, h[2]);
      put(u0, u1, h[3], y1);
    }
  }
}

/** Merges each direct child mesh of a layer that shares a material into one mesh (fewer draws). */
/**
 * A curved skin turned round the y axis from a profile of [radius, y] points, over the angle
 * phiStart..phiStart+phiLen (radians; 0 faces +z, PI/2 faces +x). It gets a second, inward-facing
 * skin so it looks solid from inside too (seen through a cutaway), as materials draw one side only.
 */
export function lathe(parent, profile, m, phiStart = 0, phiLen = Math.PI * 2, seg = 16, mInner = m) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const outer = new THREE.Mesh(new THREE.LatheGeometry(pts, seg, phiStart, phiLen), m);
  const inner = new THREE.Mesh(new THREE.LatheGeometry([...pts].reverse(), seg, phiStart, phiLen), mInner);
  parent.add(outer, inner);
  return outer;
}

export function merge(layer) {
  layer.updateMatrix();
  const groups = new Map();
  for (const c of [...layer.children]) {
    if (!c.isMesh) continue;
    c.updateMatrix();
    const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
    g.applyMatrix4(c.matrix);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!groups.has(c.material)) groups.set(c.material, []);
    groups.get(c.material).push(g);
    layer.remove(c);
    c.geometry.dispose();
  }
  // Joins non-indexed geometries by concatenating their position, normal and uv arrays.
  const join = (list) => {
    const out = new THREE.BufferGeometry();
    for (const [k, size] of [["position", 3], ["normal", 3], ["uv", 2]]) {
      const n = list.reduce((a, g) => a + g.attributes[k].count * size, 0);
      const arr = new Float32Array(n);
      let o = 0;
      for (const g of list) {
        arr.set(g.attributes[k].array, o);
        o += g.attributes[k].count * size;
      }
      out.setAttribute(k, new THREE.BufferAttribute(arr, size));
    }
    return out;
  };
  for (const [m, list] of groups) {
    const mesh = new THREE.Mesh(join(list), m);
    mesh.name = `${layer.name}_mesh`;
    layer.add(mesh);
    list.forEach((g) => g.dispose());
  }
  return layer;
}

// ---------------------------------------------------------------- tiny people
const SKIN = ["#c89a74", "#8d5f3e", "#e0b896", "#6b4428"];
const DARK = "#1c1c22";
/** An eight-sided limb or body piece: rb and rt are the bottom and top radii, sz flattens it front to back. */
export function limb(parent, rb, rt, h, m, x = 0, y = 0, z = 0, sz = 1) {
  const mesh = cyl(parent, rb, h, m, x, y, z, "y", 8, rt);
  mesh.scale.z = sz;
  return mesh;
}
export function ball(parent, r, m, x = 0, y = 0, z = 0, sy = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m);
  mesh.position.set(x, y, z);
  mesh.scale.y = sy;
  parent.add(mesh);
  return mesh;
}
/** Merges the meshes of every node under root, so a person costs a handful of draws. */
export function tidy(root) {
  const list = [];
  root.traverse((o) => o.isGroup && o.children.filter((c) => c.isMesh).length > 1 && list.push(o));
  list.forEach(merge);
  return root;
}
/** A face and hair on a head node whose neck is at its origin. mk: skin, mh: hair. */
export function face(head, mk, mh, { eyes = true } = {}) {
  const dark = mat("#20161a", { plain: true });
  limb(head, 0.052, 0.052, 0.12, mk, 0, 0.0, 0); // neck
  limb(head, 0.075, 0.118, 0.12, mk, 0, 0.09, 0.008, 1.05); // jaw
  limb(head, 0.118, 0.124, 0.13, mk, 0, 0.21, 0.004, 1.08); // cheeks and brow
  ball(head, 0.135, mh, 0, 0.275, -0.012, 0.72); // hair
  limb(head, 0.1, 0.128, 0.16, mh, 0, 0.2, -0.032, 0.95); // back of the hair
  box(head, 0.03, 0.05, 0.035, mk, 0, 0.165, 0.128, -0.25); // nose
  box(head, 0.06, 0.012, 0.02, mat("#9a4f42", { plain: true }), 0, 0.105, 0.108); // mouth
  for (const s of [-1, 1]) {
    box(head, 0.02, 0.05, 0.035, mk, s * 0.122, 0.19, 0.0); // ear
    if (eyes) {
      box(head, 0.042, 0.026, 0.012, mat("#f4f0e6", { plain: true }), s * 0.05, 0.203, 0.124);
      box(head, 0.02, 0.026, 0.014, dark, s * 0.048, 0.203, 0.126);
    } else box(head, 0.042, 0.01, 0.012, dark, s * 0.05, 0.198, 0.124);
    box(head, 0.05, 0.012, 0.014, mh, s * 0.052, 0.236, 0.126, 0, 0, -s * 0.12); // eyebrow
  }
}
/**
 * A low-poly person, feet at the origin, facing +z, with shoulders, elbows, knees, hands and a face.
 * Named pivots: <name>_legL/R (hips), _shinL/R (knees), _armL/R (shoulders), _foreL/R (elbows),
 * _head and _upper (everything above the hips). h: height in metres. coat: long sleeves and a skirt.
 */
export function person(name, parent, { shirt = "#3d5a80", pants = "#2b2b35", skin = 0, hair = "#2b2118", h = 1.75, hat = null, book = false, sit = false, longSleeves = false, eyes = true } = {}) {
  const s = h / 1.75;
  const root = node(name, parent);
  const body = node(`${name}_body`, root);
  body.scale.setScalar(s);
  const ms = mat(shirt, { noise: 4 });
  const mp = mat(pants, { noise: 4 });
  const mk = mat(SKIN[skin] ?? skin, { noise: 2 });
  const mh = mat(hair, { noise: 3 });
  const shoe = mat(DARK, { plain: true });
  const sole = mat("#8a857c", { plain: true });
  // Seated people sit with their hips at seat height (0.45 m), thighs forward and shins down.
  const dy = sit ? -0.37 : 0;
  const upper = node(`${name}_upper`, body, 0, dy, 0);
  for (const side of [-1, 1]) {
    const k = side < 0 ? "L" : "R";
    const leg = node(`${name}_leg${k}`, body, side * 0.088, sit ? 0.45 : 0.82, 0);
    if (sit) {
      const th = limb(leg, 0.066, 0.086, 0.42, mp, 0, 0.0, 0.19);
      th.rotation.x = -Math.PI / 2;
    } else limb(leg, 0.066, 0.092, 0.42, mp, 0, -0.19, 0, 1.08);
    const shin = node(`${name}_shin${k}`, leg, 0, sit ? -0.01 : -0.39, sit ? 0.39 : 0);
    ball(shin, 0.067, mp);
    limb(shin, 0.05, 0.064, 0.36, mp, 0, -0.17, -0.004);
    box(shin, 0.1, 0.07, 0.2, shoe, 0, -0.37, 0.035);
    box(shin, 0.09, 0.045, 0.07, shoe, 0, -0.383, 0.155);
    box(shin, 0.104, 0.02, 0.27, sole, 0, -0.415, 0.058);
    // Arms: the shoulder is a ball set into the chest, so it never comes away when the arm swings.
    const arm = node(`${name}_arm${k}`, upper, side * 0.212, 1.365, 0);
    ball(arm, 0.072, ms, 0, 0, 0);
    limb(arm, 0.046, 0.062, 0.26, ms, 0, -0.13, 0);
    const fore = node(`${name}_fore${k}`, arm, 0, -0.265, 0);
    fore.rotation.x = sit ? -0.45 : -0.16;
    ball(fore, 0.048, longSleeves ? ms : mk);
    limb(fore, 0.034, 0.045, 0.23, longSleeves ? ms : mk, 0, -0.115, 0);
    box(fore, 0.04, 0.085, 0.075, mk, 0, -0.265, 0.004); // hand
    box(fore, 0.036, 0.05, 0.05, mk, 0, -0.325, 0.012, 0.35); // curled fingers
    box(fore, 0.026, 0.055, 0.026, mk, -side * 0.02, -0.262, 0.046, -0.5); // thumb
  }
  limb(upper, 0.15, 0.142, 0.14, mp, 0, 0.86, 0, 0.78); // hips
  limb(upper, 0.146, 0.146, 0.035, mat("#3a2c22", { plain: true }), 0, 0.935, 0, 0.8); // belt
  limb(upper, 0.142, 0.2, 0.36, ms, 0, 1.12, 0, 0.68); // chest
  limb(upper, 0.2, 0.085, 0.11, ms, 0, 1.355, 0, 0.68); // shoulders
  const head = node(`${name}_head`, upper, 0, 1.43, 0);
  face(head, mk, mh, { eyes });
  if (hat) hardHat(head, hat);
  if (book) {
    const b = node(`${name}_book`, root);
    b.position.set(0, (1.0 + dy) * s, 0.36 * s);
    box(b, 0.3 * s, 0.03 * s, 0.22 * s, mat("#8a2a1a", { noise: 3 }), 0, 0, 0, -0.9);
    box(b, 0.27 * s, 0.032 * s, 0.2 * s, mat("#f2ecd8", { noise: 2 }), 0, 0.006 * s, 0.004 * s, -0.9);
  }
  return tidy(root);
}
function hardHat(head, color) {
  const m = mat(color, { noise: 3 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.158, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), m);
  dome.position.set(0, 0.262, -0.005);
  dome.scale.set(1, 0.95, 1.1);
  head.add(dome);
  limb(head, 0.172, 0.16, 0.022, m, 0, 0.262, -0.002, 1.1);
  box(head, 0.2, 0.018, 0.09, m, 0, 0.256, 0.185, 0.18);
  box(head, 0.035, 0.025, 0.26, m, 0, 0.405, -0.005);
}

/**
 * A person at work, built on person(): a hard hat and a hi-vis vest with reflective stripes
 * (vest: its colour; null for none), and optionally a tablet in hand. ry turns them to face a
 * machine. Kept still; use wave() for a little life.
 */
export function worker(name, parent, x, z, ry = 0, { shirt = "#3d5a80", vest = "#e07a20", hat = "#e0b040", skin = 0, h = 1.75, coat = null, tablet = false, y = 0, sit = false, hair = "#2b2118" } = {}) {
  const p = person(name, parent, { shirt: coat ?? shirt, pants: coat ? "#3a3834" : "#2b2b35", skin, h, hat, hair, book: false, sit, longSleeves: true });
  p.position.set(x, y, z);
  p.rotation.y = ry;
  const s = h / 1.75;
  const up = p.getObjectByName(`${name}_upper`);
  if (vest) {
    const v = mat(vest, { noise: 3 });
    const st = mat("#E6E0D2", { plain: true, glow: "#8a8a80" });
    limb(up, 0.152, 0.209, 0.36, v, 0, 1.12, 0, 0.71);
    limb(up, 0.209, 0.095, 0.1, v, 0, 1.35, 0, 0.71);
    for (const [yy, r] of [[1.02, 0.168], [1.17, 0.19]]) limb(up, r, r + 0.006, 0.035, st, 0, yy, 0, 0.72);
    for (const sx of [-1, 1]) box(up, 0.03, 0.2, 0.012, st, sx * 0.085, 1.28, 0.137, -0.05);
  }
  if (coat) {
    const c = mat(coat, { noise: 3 });
    limb(up, 0.205, 0.15, 0.34, c, 0, 0.8, 0, 0.8); // lab coat skirt
    box(up, 0.07, 0.26, 0.012, mat(shirt, { noise: 3 }), 0, 1.27, 0.134, -0.06); // shirt at the open collar
    box(up, 0.055, 0.06, 0.012, mat("#7fa8d8", { plain: true }), 0.085, 1.17, 0.136); // badge
  }
  if (tablet) {
    p.getObjectByName(`${name}_armR`).rotation.x = -0.9;
    const fore = p.getObjectByName(`${name}_foreR`);
    fore.rotation.x = -0.55;
    box(fore, 0.2, 0.15, 0.014, mat(DARK, { plain: true }), -0.05, -0.33, 0.06, -0.95);
    box(fore, 0.17, 0.12, 0.016, mat("#7fd8ff", { plain: true, glow: "#1f4a6e" }), -0.05, -0.328, 0.063, -0.95);
  }
  p.userData.scale = s;
  return tidy(p);
}

/** An astronaut in a white suit with a helmet, gold visor and life-support backpack. */
export function astronaut(name, parent, x, z, ry = 0, { y = 0, flag = "#3a60c0" } = {}) {
  const p = person(name, parent, { shirt: "#f2f0e6", pants: "#f2f0e6", skin: 2, hair: "#2b2118", h: 1.8, longSleeves: true });
  p.position.set(x, y, z);
  p.rotation.y = ry;
  const head = p.getObjectByName(`${name}_head`);
  const up = p.getObjectByName(`${name}_upper`);
  const suit = mat("#f2f0e6", { noise: 3 });
  const grey = mat("#8a8f94", { noise: 3 });
  const orange = mat("#e07a20", { noise: 3 });
  ball(head, 0.2, suit, 0, 0.2, -0.02);
  const visor = ball(head, 0.17, mat("#d8a840", { plain: true, glow: "#5a4010" }), 0, 0.2, 0.055, 0.8);
  visor.scale.x = 0.95;
  limb(head, 0.15, 0.15, 0.05, grey, 0, 0.02, 0);
  limb(up, 0.18, 0.225, 0.4, suit, 0, 1.12, 0, 0.75);
  box(up, 0.36, 0.5, 0.17, suit, 0, 1.16, -0.22); // backpack
  box(up, 0.3, 0.06, 0.175, grey, 0, 1.3, -0.222);
  box(up, 0.2, 0.12, 0.05, grey, 0, 1.12, 0.17); // chest controls
  for (const [i, c] of ["#c8402e", "#39FF14", "#7fd8ff"].entries()) box(up, 0.03, 0.03, 0.012, mat(c, { plain: true, glow: c }), -0.055 + i * 0.055, 1.13, 0.2);
  box(up, 0.09, 0.06, 0.012, mat(flag, { plain: true }), -0.1, 1.27, 0.16);
  for (const k of ["L", "R"]) {
    limb(p.getObjectByName(`${name}_arm${k}`), 0.062, 0.066, 0.05, orange, 0, -0.16, 0);
    limb(p.getObjectByName(`${name}_fore${k}`), 0.052, 0.052, 0.04, grey, 0, -0.205, 0);
    box(p.getObjectByName(`${name}_fore${k}`), 0.06, 0.13, 0.09, grey, 0, -0.285, 0.004); // gloves
    limb(p.getObjectByName(`${name}_shin${k}`), 0.075, 0.07, 0.16, grey, 0, -0.32, 0); // boots
  }
  return tidy(p);
}

/** A slow wave of one arm (for How It Works), over dur seconds, starting at t0. */
export function wave(name, dur, t0 = 0, side = "R") {
  return track(`${name}_arm${side}`, "rotation", dur, (t) => {
    const k = ((t - t0) % 6 + 6) % 6;
    const up = k < 2 ? Math.sin((k / 2) * Math.PI) : 0;
    return [0, 0, (side === "R" ? -1 : 1) * up * (2.4 + 0.3 * Math.sin(k * 12))];
  }, 15);
}

// ---------------------------------------------------------------- tiny vehicles
/**
 * A chunky low-poly vehicle, wheels on the ground at the origin, facing +z. kind: "car" (4.2 m),
 * "bus" (11 m), "truck" (box truck, 7 m) or "forklift" (2.6 m). Wheels are named <name>_w0.. so
 * they can spin. Lit head and tail lights.
 */
export function vehicle(name, parent, kind = "car", color = "#c8693a") {
  const root = node(name, parent);
  const body = mat(color, { noise: 4 });
  const dark = mat("#1c1c22", { noise: 2 });
  const glass = mat("#7fa8b8", { noise: 2 });
  const head = mat("#fff2c8", { plain: true, glow: "#ffe9a8" });
  const tail = mat("#ff4a2a", { plain: true, glow: "#a01a0a" });
  const S = {
    car: { L: 4.2, W: 1.8, H: 0.75, r: 0.32, cab: [1.3, 0.55, -0.2], axles: [1.3, -1.3] },
    bus: { L: 11, W: 2.5, H: 2.6, r: 0.5, cab: null, axles: [3.8, -3.4] },
    truck: { L: 7, W: 2.4, H: 1.2, r: 0.5, cab: [1.9, 1.0, 2.2], axles: [2.4, -2.4] },
    forklift: { L: 2.6, W: 1.2, H: 0.7, r: 0.3, cab: [1.0, 1.2, -0.3], axles: [0.8, -0.8] },
  }[kind];
  const y0 = S.r * 0.9;
  box(root, S.W, S.H, S.L, body, 0, y0 + S.H / 2, 0);
  if (kind === "car") {
    box(root, S.W - 0.2, S.cab[1], S.cab[0] * 1.6, glass, 0, y0 + S.H + S.cab[1] / 2, S.cab[2]);
    box(root, S.W - 0.1, 0.08, S.cab[0] * 1.5, body, 0, y0 + S.H + S.cab[1] + 0.04, S.cab[2]);
  } else if (kind === "bus") {
    box(root, S.W + 0.02, 0.8, S.L - 1.0, glass, 0, y0 + S.H - 0.75, -0.3);
    box(root, S.W - 0.3, 1.0, 0.04, glass, 0, y0 + S.H - 0.8, S.L / 2 + 0.01);
  } else if (kind === "truck") {
    box(root, S.W, 2.4, S.L - 2.4, mat("#B3AA9D", { noise: 4 }), 0, y0 + 1.2 + S.H, -1.1);
    box(root, S.W, S.cab[1], S.cab[2], body, 0, y0 + S.H + S.cab[1] / 2, S.L / 2 - S.cab[2] / 2);
    box(root, S.W - 0.2, 0.6, 0.04, glass, 0, y0 + S.H + 0.6, S.L / 2 + 0.01);
  } else if (kind === "forklift") {
    box(root, 0.08, 2.2, 0.08, dark, -0.4, y0 + 1.1, S.L / 2 + 0.05);
    box(root, 0.08, 2.2, 0.08, dark, 0.4, y0 + 1.1, S.L / 2 + 0.05);
    box(root, 1.0, 1.2, 0.06, dark, 0, y0 + S.H + 0.6 + 0.4, S.cab[2]);
    box(root, 1.0, 0.06, 1.0, dark, 0, y0 + S.H + 1.6, S.cab[2] - 0.3);
  }
  for (const s of [-1, 1]) {
    box(root, 0.3, 0.16, 0.04, head, s * (S.W / 2 - 0.3), y0 + S.H * 0.6, S.L / 2 + 0.01);
    box(root, 0.3, 0.14, 0.04, tail, s * (S.W / 2 - 0.3), y0 + S.H * 0.6, -S.L / 2 - 0.01);
  }
  S.axles.forEach((z, i) => {
    for (const s of [-1, 1]) {
      const w = node(`${name}_w${i * 2 + (s > 0 ? 1 : 0)}`, root, s * (S.W / 2 - 0.05), S.r, z);
      cyl(w, S.r, 0.28, dark, 0, 0, 0, "x", 8);
    }
  });
  root.userData.length = S.L;
  root.userData.wheel = S.r;
  return root;
}

/**
 * Tracks that drive a vehicle along a route (see route()): position, heading and spinning wheels.
 * Keep cars apart by giving them routes that never overlap at the same time.
 */
export function driver(name, veh, r, dur) {
  const out = [track(name, "position", dur, r.pos, 20), track(name, "rotation", dur, (t) => [0, r.yaw(t), 0], 20)];
  // Wheel spin follows distance travelled.
  const dist = [0];
  const N = Math.round(dur * 20);
  let prev = r.pos(0);
  for (let i = 1; i <= N; i++) {
    const p = r.pos((i / N) * dur);
    dist.push(dist[i - 1] + Math.hypot(p[0] - prev[0], p[2] - prev[2]));
    prev = p;
  }
  const n = veh.children.filter((c) => c.name.startsWith(`${name}_w`)).length;
  for (let k = 0; k < n; k++) out.push(track(`${name}_w${k}`, "rotation", dur, (t) => [dist[Math.round((t / dur) * N)] / veh.userData.wheel, 0, 0], 20));
  return out;
}

// ---------------------------------------------------------------- animation
const q = new THREE.Quaternion();
const e = new THREE.Euler();
/**
 * Samples fn(t) over [0, dur] into a keyframe track on a node property:
 * position -> [x,y,z]; rotation -> [rx,ry,rz] (Euler, stored as quaternion); scale -> number or
 * [x,y,z]; visible -> boolean. The last key equals the first when fn loops.
 */
export function track(nodeName, prop, dur, fn, fps = 15) {
  const n = Math.round(dur * fps);
  const times = [];
  const values = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * dur;
    times.push(t);
    const v = fn(t);
    if (prop === "rotation") {
      q.setFromEuler(e.set(v[0], v[1], v[2]));
      values.push(q.x, q.y, q.z, q.w);
    } else if (prop === "scale") values.push(...(Array.isArray(v) ? v : [v, v, v]));
    else if (prop === "visible") values.push(!!v);
    else values.push(...v);
  }
  if (prop === "rotation") return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
  if (prop === "visible") return new THREE.BooleanKeyframeTrack(`${nodeName}.visible`, times, values);
  return new THREE.VectorKeyframeTrack(`${nodeName}.${prop}`, times, values);
}

/**
 * A route through timed keys [t, x, y, z, facing?] (t ascending, first at 0, last at the clip's end
 * and equal to the first to loop; facing is the yaw kept while standing from that key). pos(t), yaw(t) facing the way it walks (kept while standing),
 * walking(t) true while it moves.
 */
export function route(keys, startYaw = 0) {
  const at = (t) => {
    for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) return i;
    return keys.length - 2;
  };
  // A heading per segment; standing segments keep the previous one.
  const yaws = [];
  let last = startYaw;
  for (let i = 0; i < keys.length - 1; i++) {
    const dx = keys[i + 1][1] - keys[i][1];
    const dz = keys[i + 1][3] - keys[i][3];
    if (Math.hypot(dx, dz) > 1e-3) last = Math.atan2(dx, dz);
    else if (keys[i][4] !== undefined) last = keys[i][4]; // facing while standing
    yaws.push(last);
  }
  const pos = (t) => {
    const i = at(t);
    const [t0, x0, y0, z0] = keys[i];
    const [t1, x1, y1, z1] = keys[i + 1];
    const k = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 0;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k];
  };
  const walking = (t) => {
    const i = at(t);
    return Math.hypot(keys[i + 1][1] - keys[i][1], keys[i + 1][2] - keys[i][2], keys[i + 1][3] - keys[i][3]) > 1e-3;
  };
  // Turns take a quarter second at the start of each segment.
  const yaw = (t) => {
    const i = at(t);
    const prev = i > 0 ? yaws[i - 1] : yaws[yaws.length - 1];
    let d = yaws[i] - prev;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const k = Math.min(1, (t - keys[i][0]) / 0.25);
    return prev + d * k;
  };
  return { pos, yaw, walking };
}

/** Tracks that walk a person along a route, legs and arms swinging while it moves. */
export function walker(name, r, dur, { swing = 0.5, rate = 9 } = {}) {
  const amp = (t) => {
    // Eases the swing in and out over a fifth of a second around starts and stops.
    let a = 0;
    for (const d of [-0.2, -0.1, 0, 0.1, 0.2]) a += r.walking(Math.min(dur, Math.max(0, t + d))) ? 0.2 : 0;
    return a;
  };
  const sw = (t, side) => Math.sin(t * rate) * swing * amp(t) * side;
  return [
    track(name, "position", dur, r.pos),
    track(name, "rotation", dur, (t) => [0, r.yaw(t), 0]),
    track(name, "scale", dur, () => 1),
    track(`${name}_legL`, "rotation", dur, (t) => [sw(t, 1), 0, 0]),
    track(`${name}_legR`, "rotation", dur, (t) => [sw(t, -1), 0, 0]),
    // The knee folds while its leg swings forward.
    ...[["L", 1], ["R", -1]].map(([k, side]) => track(`${name}_shin${k}`, "rotation", dur, (t) => [Math.max(0, Math.cos(t * rate) * side * -1) * 0.95 * amp(t), 0, 0])),
    track(`${name}_armL`, "rotation", dur, (t) => [sw(t, -0.8), 0, 0]),
    track(`${name}_armR`, "rotation", dur, (t) => [sw(t, 0.8), 0, 0]),
  ];
}

/** A smooth 0..1 pulse: rises over `ramp` seconds at t0, falls at t1. */
export function onBetween(t, t0, t1, ramp = 0.2) {
  if (t < t0 || t > t1) return 0;
  return Math.min(1, (t - t0) / ramp, (t1 - t) / ramp);
}

/**
 * Arrows streaming along a polyline (load paths, water flow): n arrows, one lap every `period`
 * seconds (dur must be a whole number of periods). Returns tracks; the arrow nodes are created
 * under parent at scale 0 (hidden outside How It Works).
 */
export function arrowStream(name, parent, pts, n, period, dur, m, size = 0.35) {
  const P = pts.map((p) => new THREE.Vector3(...p));
  const lens = [];
  let L = 0;
  for (let i = 0; i < P.length - 1; i++) {
    lens.push(P[i].distanceTo(P[i + 1]));
    L += lens[lens.length - 1];
  }
  const at = (d) => {
    let i = 0;
    while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
    const dir = P[i + 1].clone().sub(P[i]).normalize();
    return { p: P[i].clone().addScaledVector(dir, Math.min(d, lens[i])), dir };
  };
  const tracks = [];
  for (let k = 0; k < n; k++) {
    const id = `${name}_${k}`;
    const a = node(id, parent, ...pts[0]);
    a.scale.setScalar(0);
    cyl(a, size * 0.22, size * 0.6, m, 0, -size * 0.3, 0, "y", 4);
    cyl(a, size * 0.5, size * 0.55, m, 0, size * 0.2, 0, "y", 4, 0.001);
    const f = (t) => ((t / period + k / n) % 1) * L;
    tracks.push(track(id, "position", dur, (t) => at(f(t)).p.toArray(), 20));
    tracks.push(
      track(id, "rotation", dur, (t) => {
        const { dir } = at(f(t));
        e.setFromQuaternion(q.setFromUnitVectors(UP, dir));
        return [e.x, e.y, e.z];
      }, 20),
    );
    // Fades in and out at the ends, so the jump back to the start is never seen.
    tracks.push(track(id, "scale", dur, (t) => { const d = f(t); return Math.min(1, d / (L * 0.08), (L - d) / (L * 0.08)); }, 20));
  }
  return tracks;
}

/** 0 to 1 with a soft start and stop. */
export const ease = (e) => {
  e = Math.max(0, Math.min(1, e));
  return e * e * (3 - 2 * e);
};

/**
 * A worker's rounds with a tablet, twice per loop: read it, walk one step to the side, reach out to
 * check something, then walk back. who is the node worker() returned; side is 1 or -1.
 */
export function tabletRounds(e, t, { side: n = 1, step: r = 0.9, t0: i = 0 } = {}) {
  const a = e.name;
  const o = e.rotation.y;
  const [s, c, l] = [e.position.x, e.position.y, e.position.z];
  e.userData.base = [s, c, l, o];
  const u = Math.cos(o) * n * r;
  const d = -Math.sin(o) * n * r;
  const f = t / 2;
  const p = f / 12;
  const m = [];
  for (let e = 0; e < 2; e++) {
    const t = e * f;
    m.push(
      [t, s, c, l, o],
      [t + 4 * p, s, c, l, o],
      [t + 5.4 * p, s + u, c, l + d, o],
      [t + 9 * p, s + u, c, l + d, o],
      [t + 10.4 * p, s, c, l, o],
    );
  }
  m.push([t, s, c, l, o]);
  const h = (e) => (((e - i) % t) + t) % t;
  const g = route(m, o);
  const _ = {
    pos: (e) => g.pos(h(e)),
    yaw: (e) => g.yaw(h(e)),
    walking: (e) => g.walking(h(e)),
  };
  const v = (e) => (h(e) % f) / p;
  const y = walker(a, _, t).filter((e) => !/_arm[LR]\.|\.scale$/.test(e.name));
  const b = (e) => {
    const t = v(e);
    return ease((t - 6.2) / 0.5) * (1 - ease((t - 8.2) / 0.5));
  };
  const x = (e) => {
    const t = v(e);
    return Math.min(1, ease((3.6 - t) / 0.4) + ease((t - 10.6) / 0.4));
  };
  const S = (e) => (_.walking(e) ? Math.sin(e * 9) * 0.4 : 0);
  return [
    ...y,
    track(`${a}_armR`, "rotation", t, (e) => [
      -0.9 + 0.05 * Math.sin(e * 1.7) + (_.walking(e) ? 0.15 : 0),
      0,
      0,
    ]),
    track(`${a}_armL`, "rotation", t, (e) => {
      const t = b(e);
      return [
        -(x(e) * (0.75 + 0.1 * Math.max(0, Math.sin(e * 6)))) - 1.45 * t + S(e) * (1 - t),
        0,
        -0.15 * t + 0.2 * x(e),
      ];
    }),
    track(`${a}_head`, "rotation", t, (e) => [
      x(e) * 0.45 - 0.05 * b(e),
      (1 - x(e)) * 0.3 * Math.sin(e * 0.8),
      0,
    ]),
  ];
}

/** Small signs of life for someone standing or sitting still: breathing and looking around. */
export function breathe(e, t, { look: n = 0.4, t0: r = 0, head: i = true } = {}) {
  const a = [
    track(`${e}_upper`, "scale", t, (e) => [
      1,
      1 + 0.012 * Math.sin((e * 2 * Math.PI) / 4 + r),
      1 + 0.02 * Math.sin((e * 2 * Math.PI) / 4 + r),
    ]),
  ];
  if (i)
    a.push(
      track(`${e}_head`, "rotation", t, (e) => [
        0.05 * Math.sin(e * 0.5 + r),
        n * Math.sin((e * 2 * Math.PI) / (t / 3) + r),
        0,
      ]),
    );
  return a;
}
