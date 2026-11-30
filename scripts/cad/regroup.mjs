#!/usr/bin/env node
/**
 * Raw CAD GLB(s) -> one teardown GLB the DIY app can take apart.
 *
 * CAD files hold hundreds of bodies with factory names (screws, washers, "Body1").
 * A teardown needs a handful of named parts. A spec file says which bodies make up
 * each part, by regex over the body's name path; anything no group claims is dropped,
 * which is where most of the trimming happens.
 *
 * Output, per the app's rules (data/machines.json _README):
 *   - one top-level node per group, named after the group id, identity transform
 *     (positions are baked in, because the app reparents nodes and loses ancestors)
 *   - Y up, largest dimension 1.0, base at y = 0, centred on x and z
 *   - one primitive per colour per group, simplified
 *
 * Spec:
 * {
 *   "inputs": ["out/arm.glb", "out/arm-fc.glb"],
 *   "output": "out/final/arm.glb",
 *   "up": "z",                      // source up axis; "y" leaves it alone
 *   "turn": 90,                     // degrees about the vertical axis, applied after "up"
 *   "ratio": 0.4, "error": 0.004,   // meshopt simplify target and max error (fraction of size)
 *   "dedupe": true,                 // drop bodies whose geometry and position repeat exactly
 *   "groups": [
 *     { "id": "base", "match": "Robot_Base|Base_Arm", "colour": [0.8,0.16,0.14], "not": "Gear" }
 *   ]
 * }
 * A group can also take "box": {"x": [lo, hi], "y": [...], "z": [...]}, in source units
 * before any axis change: only bodies whose centre falls inside are claimed. That is how
 * pieces of a fused model (split_fused.py) get named by where they sit.
 * Matching is case-insensitive against "ancestor/…/node" names. First group wins.
 * Usage: node regroup.mjs spec.json [--list]   (--list prints every body path and stops)
 */
import fs from "node:fs";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { prune, dedup, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

const specPath = process.argv[2];
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const base = path.dirname(path.resolve(specPath));
const LIST = process.argv.includes("--list");
const io = new NodeIO();

// ---- collect every mesh body with its world matrix and name path
const bodies = [];
for (const file of spec.inputs) {
  const doc = await io.read(path.resolve(base, file));
  const walk = (node, trail) => {
    const t = trail ? `${trail}/${node.getName()}` : node.getName();
    const mesh = node.getMesh();
    if (mesh) bodies.push({ file, path: t, mesh, world: node.getWorldMatrix() });
    for (const c of node.listChildren()) walk(c, t);
  };
  for (const scene of doc.getRoot().listScenes()) for (const n of scene.listChildren()) walk(n, "");
}

if (LIST) {
  const counts = new Map();
  for (const b of bodies) {
    let tris = 0;
    for (const p of b.mesh.listPrimitives()) tris += (p.getIndices()?.getCount() ?? 0) / 3;
    const k = b.path.replace(/[_ ]?\d+$/, "");
    const c = counts.get(k) ?? { n: 0, tris: 0 };
    c.n++; c.tris += tris; counts.set(k, c);
  }
  for (const [k, c] of [...counts].sort((a, b) => b[1].tris - a[1].tris)) console.log(`${String(c.n).padStart(4)}x ${String(Math.round(c.tris)).padStart(8)} tris  ${k}`);
  process.exit(0);
}

const groups = spec.groups.map((g) => ({ ...g, re: new RegExp(g.match, "i"), notRe: g.not ? new RegExp(g.not, "i") : null, chunks: new Map(), bodies: 0 }));
const upZ = (spec.up ?? "y") === "z";

const xf = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
// Z-up to Y-up: (x, y, z) -> (x, z, -y)
const upFix = upZ ? (p) => [p[0], p[2], -p[1]] : (p) => p;
// then an optional turn about the vertical axis, so the model faces the camera the right way
const ry = ((spec.turn ?? 0) * Math.PI) / 180, cy = Math.cos(ry), sy = Math.sin(ry);
const toY = (p) => { const q = upFix(p); return [q[0] * cy + q[2] * sy, q[1], -q[0] * sy + q[2] * cy]; };

const seen = new Set();
let dropped = 0, dupes = 0;
for (const b of bodies) {
  // centre of the body in source units, for groups that pick bodies by position ("box")
  const centre = () => {
    if (b.centre) return b.centre;
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], t = [0, 0, 0];
    for (const prim of b.mesh.listPrimitives()) {
      const a = prim.getAttribute("POSITION");
      for (let i = 0; i < a.getCount(); i++) {
        a.getElement(i, t);
        const w = xf(b.world, t[0], t[1], t[2]);
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], w[k]); hi[k] = Math.max(hi[k], w[k]); }
      }
    }
    return (b.centre = lo.map((v, k) => (v + hi[k]) / 2));
  };
  const inBox = (box) => ["x", "y", "z"].every((ax, k) => !box[ax] || (centre()[k] >= box[ax][0] && centre()[k] <= box[ax][1]));
  const g = groups.find((g) => g.re.test(b.path) && !(g.notRe && g.notRe.test(b.path)) && (!g.box || inBox(g.box)));
  if (!g) { dropped++; continue; }
  for (const prim of b.mesh.listPrimitives()) {
    const pos = prim.getAttribute("POSITION");
    const idx = prim.getIndices();
    if (!pos || !idx) continue;
    const out = new Float32Array(pos.getCount() * 3);
    const tmp = [0, 0, 0];
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, tmp);
      const w = toY(xf(b.world, tmp[0], tmp[1], tmp[2]));
      out[i * 3] = w[0]; out[i * 3 + 1] = w[1]; out[i * 3 + 2] = w[2];
    }
    if (spec.dedupe) {
      // same vertex count and same placed bounding box = the same body twice
      let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < out.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], out[i + k]); hi[k] = Math.max(hi[k], out[i + k]); }
      const key = [pos.getCount(), ...lo, ...hi].map((v) => Math.round(v * 10)).join(",");
      if (seen.has(key)) { dupes++; continue; }
      seen.add(key);
    }
    const c = g.colour ?? prim.getMaterial()?.getBaseColorFactor()?.slice(0, 3) ?? [0.72, 0.74, 0.78];
    const ck = c.map((v) => v.toFixed(3)).join(",");
    if (!g.chunks.has(ck)) g.chunks.set(ck, { colour: c, pos: [], idx: [], n: 0 });
    const ch = g.chunks.get(ck);
    ch.pos.push(out);
    const ia = idx.getArray();
    const shifted = new Uint32Array(ia.length);
    for (let i = 0; i < ia.length; i++) shifted[i] = ia[i] + ch.n;
    ch.idx.push(shifted);
    ch.n += pos.getCount();
  }
  g.bodies++;
}

// ---- normalise: largest dimension 1, base y = 0, centred x/z
let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
for (const g of groups) for (const ch of g.chunks.values()) for (const a of ch.pos)
  for (let i = 0; i < a.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], a[i + k]); hi[k] = Math.max(hi[k], a[i + k]); }
const size = hi.map((v, k) => v - lo[k]);
const s = 1 / Math.max(...size);
const off = [-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2];

/** Weld by position, then simplify the bare shape. Done before normals exist, because
 *  sharp-edge normals split the mesh into islands the simplifier cannot collapse. */
await MeshoptSimplifier.ready;
function simplifyShape(P, I, ratio = spec.ratio ?? 1, error = spec.error ?? 0.004) {
  const map = new Map(), remap = new Uint32Array(P.length / 3), W = [];
  for (let i = 0; i < P.length / 3; i++) {
    const k = `${Math.round(P[i * 3] * 1e4)},${Math.round(P[i * 3 + 1] * 1e4)},${Math.round(P[i * 3 + 2] * 1e4)}`;
    let j = map.get(k);
    if (j === undefined) { j = W.length / 3; map.set(k, j); W.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }
    remap[i] = j;
  }
  const Pw = new Float32Array(W);
  let Iw = new Uint32Array(I.length);
  for (let i = 0; i < I.length; i++) Iw[i] = remap[I[i]];
  if (ratio < 1) {
    const target = Math.max(3, Math.floor((Iw.length * ratio) / 3) * 3);
    // error is a fraction of the mesh's size; positions here are already normalised to 1
    [Iw] = MeshoptSimplifier.simplify(Iw, Pw, 3, target, error);
  }
  return [Pw, Iw];
}

/** Per-corner normals: each corner averages the faces around its vertex that bend less
 *  than `crease` degrees from its own face. Sharp CAD edges stay sharp, curves stay smooth.
 *  Returns unindexed arrays; weld() afterwards merges corners that came out identical. */
function creaseNormals(P, I, crease) {
  const nt = I.length / 3, fn = new Float32Array(nt * 3);
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
    const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z) || 1;
    fn[t * 3] = x / l; fn[t * 3 + 1] = y / l; fn[t * 3 + 2] = z / l;
  }
  // faces around each vertex, keyed by rounded position so split seams still share
  const key = (i) => `${Math.round(P[i * 3] * 1e3)},${Math.round(P[i * 3 + 1] * 1e3)},${Math.round(P[i * 3 + 2] * 1e3)}`;
  const around = new Map();
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const kk = key(I[t * 3 + k]);
    let l = around.get(kk); if (!l) around.set(kk, (l = [])); l.push(t);
  }
  const cos = Math.cos((crease * Math.PI) / 180);
  const OP = new Float32Array(nt * 9), ON = new Float32Array(nt * 9), OI = new Uint32Array(nt * 3);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const v = I[t * 3 + k], o = (t * 3 + k) * 3;
    let x = 0, y = 0, z = 0;
    for (const f of around.get(key(v))) {
      const d = fn[f * 3] * fn[t * 3] + fn[f * 3 + 1] * fn[t * 3 + 1] + fn[f * 3 + 2] * fn[t * 3 + 2];
      if (d >= cos) { x += fn[f * 3]; y += fn[f * 3 + 1]; z += fn[f * 3 + 2]; }
    }
    const l = Math.hypot(x, y, z) || 1;
    OP[o] = P[v * 3]; OP[o + 1] = P[v * 3 + 1]; OP[o + 2] = P[v * 3 + 2];
    ON[o] = x / l; ON[o + 1] = y / l; ON[o + 2] = z / l;
    OI[t * 3 + k] = t * 3 + k;
  }
  return [OP, ON, OI];
}

// ---- write
const doc = new Document();
const buf = doc.createBuffer();
const scene = doc.createScene("scene");
const mats = new Map();
const mat = (c) => {
  const k = c.map((v) => v.toFixed(3)).join(",");
  if (!mats.has(k)) mats.set(k, doc.createMaterial(`m${mats.size}`).setBaseColorFactor([...c, 1]).setMetallicFactor(spec.metal ?? 0.3).setRoughnessFactor(0.55));
  return mats.get(k);
};
const report = [];
for (const g of groups) {
  if (!g.chunks.size) { report.push({ id: g.id, bodies: 0 }); continue; }
  const mesh = doc.createMesh(g.id);
  for (const ch of g.chunks.values()) {
    const total = ch.pos.reduce((n, a) => n + a.length, 0);
    const P = new Float32Array(total);
    let o = 0;
    for (const a of ch.pos) { for (let i = 0; i < a.length; i += 3) { P[o++] = (a[i] + off[0]) * s; P[o++] = (a[i + 1] + off[1]) * s; P[o++] = (a[i + 2] + off[2]) * s; } }
    const I = new Uint32Array(ch.idx.reduce((n, a) => n + a.length, 0));
    o = 0;
    for (const a of ch.idx) { I.set(a, o); o += a.length; }
    const [Pw, Iw] = simplifyShape(P, I, g.ratio ?? spec.ratio ?? 1, g.error ?? spec.error ?? 0.004);
    if (Iw.length === 0) continue; // a sliver that simplified away entirely
    const [P2, N2, I2] = creaseNormals(Pw, Iw, spec.crease ?? 35);
    mesh.addPrimitive(doc.createPrimitive()
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(P2).setBuffer(buf))
      .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(N2).setBuffer(buf))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(I2).setBuffer(buf))
      .setMaterial(mat(ch.colour)));
  }
  scene.addChild(doc.createNode(g.id).setMesh(mesh));
  report.push({ id: g.id, bodies: g.bodies });
}

const count = () => doc.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + p.getIndices().getCount() / 3, 0), 0);
const before = count();
await doc.transform(
  weld(),
  dedup(), prune(),
);
// weld() drops degenerate triangles, which can empty a sliver primitive entirely
for (const m of doc.getRoot().listMeshes())
  for (const p of m.listPrimitives())
    if (!p.getIndices() || p.getIndices().getCount() === 0) { m.removePrimitive(p); p.dispose(); }
for (const r of report) {
  const m = doc.getRoot().listMeshes().find((m) => m.getName() === r.id);
  r.triangles = m ? m.listPrimitives().reduce((k, p) => k + p.getIndices().getCount() / 3, 0) : 0;
}
const outPath = path.resolve(base, spec.output);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
await io.write(outPath, doc);
const summary = {
  output: spec.output, bodiesIn: bodies.length, droppedUnmatched: dropped, droppedDuplicates: dupes,
  trianglesBefore: before, trianglesAfter: count(), sizeSourceUnits: size.map((v) => +v.toFixed(1)),
  normalised: size.map((v) => +(v * s).toFixed(3)), groups: report,
};
fs.writeFileSync(outPath.replace(/\.glb$/, ".regroup.json"), JSON.stringify(summary, null, 1));
console.log(`${spec.output}: ${bodies.length} bodies -> ${report.filter((r) => r.bodies).length} parts (${dropped} unmatched, ${dupes} dupes dropped), ${before.toLocaleString()} -> ${count().toLocaleString()} tris`);
for (const r of report) console.log(`  ${r.id.padEnd(16)} ${String(r.bodies).padStart(4)} bodies ${String(r.triangles).padStart(7)} tris`);
