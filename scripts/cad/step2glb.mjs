#!/usr/bin/env node
/**
 * STEP/STP assembly -> GLB with one named node per part, plus a diagnostic report.
 *
 * A STEP file keeps its product structure: assemblies, sub-assemblies and solid
 * bodies, each with a name. This keeps that tree instead of merging everything into
 * one mesh, so the sandbox can take the thing apart part by part.
 *
 * Trimming happens in two places:
 *   1. tessellation: CAD surfaces are exact, so how many triangles they become is a
 *      choice. --deflection sets the allowed deviation as a fraction of the model's
 *      size; coarser means fewer triangles. This is the cheap, clean place to trim.
 *   2. simplification: --ratio then removes triangles that barely change the shape.
 *
 * Usage:
 *   node step2glb.mjs in.step out.glb [--deflection 0.002] [--angle 0.6] [--ratio 0.5]
 *                                     [--report out.json]
 */
import fs from "node:fs";
import path from "node:path";
import occtimportjs from "occt-import-js";
import { Document, NodeIO } from "@gltf-transform/core";
import { dedup, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const [src, dst] = args;
if (!src || !dst) {
  console.error("usage: node step2glb.mjs in.step out.glb [--deflection 0.002] [--angle 0.6] [--ratio 0.5] [--report r.json]");
  process.exit(2);
}
const deflection = Number(opt("deflection", 0.002));
const angle = Number(opt("angle", 0.6));
const ratio = Number(opt("ratio", 1));
const reportPath = opt("report", dst.replace(/\.glb$/i, ".report.json"));

const t0 = Date.now();
const occt = await occtimportjs();
const result = occt.ReadStepFile(new Uint8Array(fs.readFileSync(src)), {
  linearUnit: "millimeter",
  linearDeflectionType: "bounding_box_ratio",
  linearDeflection: deflection,
  angularDeflection: angle,
});
if (!result.success) {
  console.error(`could not read ${src}`);
  process.exit(1);
}

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("scene");
const materials = new Map();

function material(rgb) {
  const c = rgb ?? [0.72, 0.74, 0.78];
  const key = c.map((v) => v.toFixed(3)).join(",");
  if (!materials.has(key)) {
    // CAD colours are flat; metalness and roughness are a sensible machined default.
    materials.set(
      key,
      doc.createMaterial(`m${materials.size}`).setBaseColorFactor([c[0], c[1], c[2], 1]).setMetallicFactor(0.35).setRoughnessFactor(0.55),
    );
  }
  return materials.get(key);
}

let triangles = 0;
let bodies = 0;
let depth = 0;
const names = [];

function meshFor(m) {
  const pos = new Float32Array(m.attributes.position.array);
  const nor = m.attributes.normal ? new Float32Array(m.attributes.normal.array) : null;
  const idx = new Uint32Array(m.index.array);
  triangles += idx.length / 3;
  bodies += 1;
  const mesh = doc.createMesh(m.name || "body");
  // One primitive per face colour when the CAD file colours faces individually,
  // otherwise one primitive in the body's colour.
  const faces = m.brep_faces?.length ? m.brep_faces : [{ first: 0, last: idx.length / 3 - 1, color: m.color }];
  const groups = new Map();
  for (const f of faces) {
    const col = f.color ?? m.color;
    const key = col ? col.join(",") : "none";
    if (!groups.has(key)) groups.set(key, { color: col, tris: [] });
    for (let t = f.first; t <= f.last; t++) groups.get(key).tris.push(t);
  }
  const posAcc = doc.createAccessor().setType("VEC3").setArray(pos).setBuffer(buffer);
  const norAcc = nor ? doc.createAccessor().setType("VEC3").setArray(nor).setBuffer(buffer) : null;
  for (const g of groups.values()) {
    const sub = new Uint32Array(g.tris.length * 3);
    g.tris.forEach((t, i) => sub.set(idx.subarray(t * 3, t * 3 + 3), i * 3));
    const prim = doc
      .createPrimitive()
      .setAttribute("POSITION", posAcc)
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(sub).setBuffer(buffer))
      .setMaterial(material(g.color));
    if (norAcc) prim.setAttribute("NORMAL", norAcc);
    mesh.addPrimitive(prim);
  }
  return mesh;
}

function build(node, level, trail) {
  depth = Math.max(depth, level);
  const name = node.name || `group${level}`;
  const out = doc.createNode(name);
  names.push({ level, name, meshes: node.meshes?.length ?? 0, children: node.children?.length ?? 0 });
  for (const mi of node.meshes ?? []) {
    const m = result.meshes[mi];
    out.addChild(doc.createNode(m.name || name).setMesh(meshFor(m)));
  }
  for (const child of node.children ?? []) out.addChild(build(child, level + 1, `${trail}/${name}`));
  return out;
}
scene.addChild(build(result.root, 0, ""));

const before = triangles;
await doc.transform(weld(), ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.002 })] : []), dedup(), prune());

let after = 0;
for (const mesh of doc.getRoot().listMeshes())
  for (const p of mesh.listPrimitives()) after += (p.getIndices()?.getCount() ?? 0) / 3;

// Bounding box over everything, in the file's own units (mm).
let lo = [Infinity, Infinity, Infinity];
let hi = [-Infinity, -Infinity, -Infinity];
for (const m of result.meshes) {
  const a = m.attributes.position.array;
  for (let i = 0; i < a.length; i += 3)
    for (let k = 0; k < 3; k++) {
      if (a[i + k] < lo[k]) lo[k] = a[i + k];
      if (a[i + k] > hi[k]) hi[k] = a[i + k];
    }
}

await new NodeIO().write(dst, doc);
const report = {
  source: path.basename(src),
  sourceMB: +(fs.statSync(src).size / 1e6).toFixed(1),
  outputMB: +(fs.statSync(dst).size / 1e6).toFixed(2),
  solidBodies: bodies,
  hierarchyDepth: depth,
  trianglesTessellated: before,
  trianglesKept: Math.round(after),
  materials: materials.size,
  boundsMM: hi.map((v, k) => +(v - lo[k]).toFixed(1)),
  settings: { deflection, angle, ratio },
  seconds: +((Date.now() - t0) / 1000).toFixed(1),
  tree: names,
};
fs.writeFileSync(reportPath, JSON.stringify(report, null, 1));
console.log(
  `${report.source}: ${bodies} bodies, depth ${depth}, ${before.toLocaleString()} -> ${Math.round(after).toLocaleString()} tris, ` +
    `${report.sourceMB} MB -> ${report.outputMB} MB, ${report.seconds}s`,
);
