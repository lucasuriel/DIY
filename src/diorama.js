// The little world inside the circle: each machine stands in the place it belongs (a tractor in a
// cornfield, a submarine on the seabed, a pump in a hospital room). A world is a painted pixel
// ground plus low-poly scenery, merged into a few meshes. Scenery keeps clear of the machine and
// stays low in front of it. Worlds marked `moving` slide past while a vehicle or robot travels.
// Units here are stage units: the circle is about 3.6 in radius.
import * as THREE from "three";
import { DISC, clipToDisc, convertModel, ps1Mat } from "./ps1.js";
import { ball, box, cyl, limb, mat, merge, node, pipe } from "./structures/sk.js";

export const DISC_R = 3.6;
const TAU = Math.PI * 2;
const mats = new Map();
/** One shared material per color, so a whole world merges into a few meshes. */
function c(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats.has(key)) mats.set(key, mat(color, { noise: 5, ...opts }));
  return mats.get(key);
}
const glow = (color, g = color) => c(color, { plain: true, glow: g });
function random(seed) {
  let s = 7;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 233280;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

// ---------------------------------------------------------------- painted grounds
/** A pixel painting of the ground. draw(g, size, rnd) paints on a size x size canvas. */
function painting(draw, rnd, size = 128) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const g = cv.getContext("2d");
  draw(g, size, rnd);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const fill = (g, S, color) => { g.fillStyle = color; g.fillRect(0, 0, S, S); };
function speckle(g, S, rnd, colors, n, w = 2, h = w) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    g.fillRect(Math.floor(rnd() * S), Math.floor(rnd() * S), w, h);
  }
}
function patches(g, S, rnd, color, n, r) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const [x, y] = [rnd() * S, rnd() * S];
    for (let k = 0; k < 10; k++) g.fillRect(Math.round(x + (rnd() - 0.5) * r), Math.round(y + (rnd() - 0.5) * r), Math.ceil(r / 3), Math.ceil(r / 4));
  }
}
const GRASS = (g, S, r) => { fill(g, S, "#4f7a34"); patches(g, S, r, "#5a8a3c", 14, 22); patches(g, S, r, "#456c2e", 10, 18); speckle(g, S, r, ["#6d9c48", "#3d6228", "#84b058"], 420, 1, 2); };
const SAND = (g, S, r) => { fill(g, S, "#c79a5e"); patches(g, S, r, "#d3a86c", 12, 26); patches(g, S, r, "#b58a50", 9, 20); speckle(g, S, r, ["#e0ba80", "#a67c46"], 300, 2, 1); };
const CONCRETE = (base, line) => (g, S, r) => { fill(g, S, base); speckle(g, S, r, ["#00000018", "#ffffff14"], 500, 2); g.fillStyle = line; for (let i = 0; i < S; i += 32) { g.fillRect(i, 0, 1, S); g.fillRect(0, i, S, 1); } };
const GRAVEL = (g, S, r) => { fill(g, S, "#77736c"); speckle(g, S, r, ["#8a867e", "#66625c", "#9a958b", "#5a5650"], 1500, 2); };
const DIRT = (g, S, r) => { fill(g, S, "#6b4a2a"); patches(g, S, r, "#7a5632", 12, 18); speckle(g, S, r, ["#5a3c20", "#8a6238", "#4c3219"], 500, 2); };
const TILES = (a, b, n = 16) => (g, S, r) => { for (let y = 0; y < S; y += n) for (let x = 0; x < S; x += n) { g.fillStyle = (x + y) / n % 2 ? a : b; g.fillRect(x, y, n, n); g.fillStyle = "#00000022"; g.fillRect(x, y, n, 1); g.fillRect(x, y, 1, n); } speckle(g, S, r, ["#ffffff18", "#00000010"], 160, 2); };
const WOOD = (g, S, r) => { for (let y = 0, i = 0; y < S; y += 12, i++) { g.fillStyle = ["#a8763f", "#9c6c38", "#b07e46"][i % 3]; g.fillRect(0, y, S, 12); g.fillStyle = "#6f4a24"; g.fillRect(0, y, S, 1); g.fillRect((i * 47) % S, y, 1, 12); } speckle(g, S, r, ["#8a5e30", "#bd8c52"], 260, 6, 1); };

// ---------------------------------------------------------------- scenery
const P = {
  grass(g, r) { for (let i = 0; i < 4; i++) box(g, 0.02, 0.12 + r() * 0.09, 0.02, c(i % 2 ? "#6d9c48" : "#4c7a30"), (r() - 0.5) * 0.13, 0.06, (r() - 0.5) * 0.13, 0, r() * 3, (r() - 0.5) * 0.7); },
  flower(g, r) { const k = ["#ffcc33", "#e8e4f0", "#e0586a", "#9a7ae0"][Math.floor(r() * 4)]; box(g, 0.012, 0.16, 0.012, c("#4c7a30"), 0, 0.08, 0); box(g, 0.07, 0.025, 0.07, c(k), 0, 0.17, 0, 0.3, 0.6); box(g, 0.025, 0.03, 0.025, c("#e0a020"), 0, 0.18, 0); },
  leaf(g, r) { box(g, 0.09, 0.008, 0.05, c(["#b8742a", "#8a9a34", "#c8983a", "#7a5a2a"][Math.floor(r() * 4)]), 0, 0.012, 0, (r() - 0.5) * 0.4, r() * 6); },
  tree(g, r) { const h = 1; limb(g, 0.07, 0.045, h * 0.6, c("#6b4a2e"), 0, h * 0.3, 0); ball(g, 0.34, c("#3f7030"), 0, h * 0.82, 0, 0.9); ball(g, 0.24, c("#4f8a3a"), 0.16, h * 0.98, 0.08); ball(g, 0.22, c("#356328"), -0.18, h * 0.8, -0.06); },
  pine(g) { limb(g, 0.05, 0.04, 0.3, c("#5c4028"), 0, 0.15, 0); for (const [y, w, k] of [[0.42, 0.32, "#2c5a34"], [0.68, 0.25, "#346a3c"], [0.92, 0.17, "#3f7a46"]]) limb(g, w, 0.02, 0.36, c(k), 0, y, 0); },
  bush(g, r) { ball(g, 0.17, c("#467a34"), 0, 0.1, 0, 0.8); ball(g, 0.12, c("#5a9040"), 0.13, 0.09, 0.05, 0.8); if (r() > 0.5) for (let i = 0; i < 4; i++) box(g, 0.03, 0.03, 0.03, c("#d04858"), (r() - 0.5) * 0.25, 0.17, 0.1 * r()); },
  rock(g, r) { const m = c(r() > 0.5 ? "#7a7670" : "#68645e"); const b = ball(g, 0.17, m, 0, 0.07, 0, 0.7); b.rotation.set(r(), r() * 3, r()); ball(g, 0.09, m, 0.16, 0.04, 0.07, 0.8); },
  redrock(g, r) { const b = ball(g, 0.18, c("#8a4426"), 0, 0.07, 0, 0.65); b.rotation.set(r(), r() * 3, r()); ball(g, 0.08, c("#a0522e"), 0.18, 0.03, 0.05, 0.8); },
  cactus(g) { const m = c("#4a7a44", { line: "#3b6436", every: 4 }); limb(g, 0.09, 0.08, 0.8, m, 0, 0.4, 0); ball(g, 0.08, m, 0, 0.8, 0); for (const [s, y, h] of [[1, 0.36, 0.32], [-1, 0.5, 0.24]]) { const a = limb(g, 0.05, 0.05, 0.16, m, s * 0.13, y, 0); a.rotation.z = Math.PI / 2; limb(g, 0.055, 0.05, h, m, s * 0.21, y + h / 2 - 0.02, 0); ball(g, 0.05, m, s * 0.21, y + h - 0.02, 0); } box(g, 0.05, 0.05, 0.05, c("#e0586a"), 0, 0.89, 0); },
  corn(g, r) {
    const h = 0.72 + r() * 0.16;
    const green = c("#5c8f34"); const dark = c("#477528");
    limb(g, 0.018, 0.012, h, green, 0, h / 2, 0);
    for (let i = 0; i < 5; i++) { const a = i * 2.4 + r(); const l = 0.26 - i * 0.02; const y = 0.14 + i * 0.12; const b = box(g, l, 0.01, 0.05, i % 2 ? green : dark, Math.cos(a) * l * 0.42, y + 0.05, -Math.sin(a) * l * 0.42); b.rotation.set(0, a, 0.55); }
    limb(g, 0.032, 0.02, 0.15, c("#f0c030", { line: "#c89018", every: 4 }), 0.05, h * 0.6, 0.02).rotation.z = -0.35;
    for (let i = 0; i < 3; i++) box(g, 0.01, 0.12, 0.01, c("#d8b060"), 0, h + 0.04, 0, (i - 1) * 0.5, 0, (i - 1) * 0.4);
  },
  cabbage(g, r) { ball(g, 0.085, c("#8fc05a"), 0, 0.07, 0, 0.85); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; box(g, 0.13, 0.015, 0.11, c(i % 2 ? "#5f9a3c" : "#73ae48"), Math.cos(a) * 0.09, 0.035, Math.sin(a) * 0.09, 0, -a, 0.5); } },
  pumpkin(g) { ball(g, 0.11, c("#e07a20", { line: "#b85c12", every: 4 }), 0, 0.08, 0, 0.75); box(g, 0.025, 0.06, 0.025, c("#4c7a30"), 0, 0.18, 0); box(g, 0.14, 0.01, 0.1, c("#5f9a3c"), 0.14, 0.03, 0.04, 0, 0.6, 0.2); },
  hay(g) { const b = cyl(g, 0.24, 0.36, c("#d8b050", { line: "#b08a34", every: 4 }), 0, 0.24, 0, "x", 10); b.rotation.y = 0; },
  fence(g) { const w = c("#8a6a44"); for (const x of [-0.45, 0, 0.45]) box(g, 0.05, 0.42, 0.05, w, x, 0.21, 0); for (const y of [0.16, 0.32]) box(g, 0.98, 0.05, 0.03, w, 0, y, 0.03); },
  picket(g) { const w = c("#f0ece0"); for (let i = 0; i < 7; i++) box(g, 0.07, 0.28, 0.025, w, -0.45 + i * 0.15, 0.15, 0); for (const y of [0.09, 0.2]) box(g, 1.02, 0.035, 0.02, w, 0, y, -0.02); },
  scarecrow(g) { box(g, 0.04, 0.8, 0.04, c("#7a5a38"), 0, 0.4, 0); box(g, 0.6, 0.04, 0.04, c("#7a5a38"), 0, 0.6, 0); limb(g, 0.13, 0.11, 0.26, c("#c8402e", { line: "#802018", every: 4 }), 0, 0.52, 0); for (const s of [-1, 1]) box(g, 0.22, 0.08, 0.08, c("#c8402e"), s * 0.2, 0.6, 0); ball(g, 0.09, c("#e0c080"), 0, 0.78, 0); limb(g, 0.16, 0.15, 0.02, c("#b08a34"), 0, 0.85, 0); limb(g, 0.09, 0.05, 0.1, c("#b08a34"), 0, 0.9, 0); },
  sign(g) { box(g, 0.03, 0.6, 0.03, c("#8a8f94"), 0, 0.3, 0); box(g, 0.3, 0.2, 0.02, c("#2f7a4a"), 0, 0.62, 0); box(g, 0.2, 0.025, 0.025, c("#f2f0e6"), 0, 0.65, 0); box(g, 0.14, 0.025, 0.025, c("#f2f0e6"), -0.03, 0.59, 0); },
  post(g) { box(g, 0.04, 0.3, 0.04, c("#f2f0e6"), 0, 0.15, 0); box(g, 0.045, 0.05, 0.045, glow("#ff7a3a", "#a03010"), 0, 0.24, 0); },
  lamp(g) { limb(g, 0.035, 0.025, 1.15, c("#3a3f46"), 0, 0.57, 0); box(g, 0.3, 0.03, 0.04, c("#3a3f46"), 0.12, 1.15, 0); box(g, 0.14, 0.04, 0.08, glow("#ffe9a8", "#ffd070"), 0.2, 1.12, 0); limb(g, 0.07, 0.06, 0.06, c("#3a3f46"), 0, 0.03, 0); },
  cone(g) { box(g, 0.16, 0.02, 0.16, c("#e06a20"), 0, 0.01, 0); limb(g, 0.06, 0.015, 0.2, c("#e8742a"), 0, 0.12, 0); limb(g, 0.045, 0.036, 0.04, c("#f2f0e6"), 0, 0.13, 0); },
  barrel(g, r) { const k = ["#3a6ea8", "#c8693a", "#4a7a44"][Math.floor(r() * 3)]; limb(g, 0.12, 0.12, 0.34, c(k), 0, 0.17, 0); for (const y of [0.08, 0.17, 0.26]) limb(g, 0.126, 0.126, 0.018, c("#2b2b35"), 0, y, 0); },
  crate(g, r) { const m = c("#a8804c", { line: "#7a5a30", every: 8 }); box(g, 0.3, 0.26, 0.3, m, 0, 0.13, 0, 0, r()); if (r() > 0.45) box(g, 0.22, 0.2, 0.22, c("#c8a070", { line: "#b08858", every: 8 }), 0.02, 0.36, 0, 0, r() * 2); },
  pallet(g) { const w = c("#a8804c"); for (let i = 0; i < 5; i++) box(g, 0.07, 0.02, 0.44, w, -0.18 + i * 0.09, 0.09, 0); for (const z of [-0.18, 0, 0.18]) box(g, 0.44, 0.07, 0.05, w, 0, 0.04, z); for (const [x, z] of [[-0.11, -0.1], [0.11, -0.1], [-0.11, 0.1], [0.11, 0.1]]) box(g, 0.2, 0.17, 0.18, c("#c8a070", { line: "#b08858", every: 8 }), x, 0.185, z); box(g, 0.2, 0.17, 0.18, c("#c8a070", { line: "#b08858", every: 8 }), 0, 0.355, 0); },
  shelf(g, r) { const f = c("#3a60c0"); for (const x of [-0.55, 0.55]) for (const z of [-0.14, 0.14]) box(g, 0.04, 1.2, 0.04, f, x, 0.6, z); for (const y of [0.16, 0.56, 0.96]) { box(g, 1.14, 0.035, 0.32, c("#e07a20"), 0, y, 0); for (let i = 0; i < 4; i++) if (r() > 0.18) box(g, 0.2, 0.14 + r() * 0.12, 0.22, c(["#c8a070", "#b89060", "#8fa8b8"][Math.floor(r() * 3)], { line: "#00000030", every: 8 }), -0.4 + i * 0.27, y + 0.11, 0); } },
  container(g) { box(g, 1.15, 0.44, 0.42, c("#c8502e", { line: "#8a3018", every: 2 }), 0, 0.23, 0); for (const s of [-1, 1]) box(g, 0.03, 0.46, 0.44, c("#8a3018"), s * 0.57, 0.23, 0); },
  kelp(g, r) { const m = c(r() > 0.5 ? "#3f8a4a" : "#2f7050"); let x = 0; for (let i = 0; i < 6; i++) { x += (r() - 0.5) * 0.09; box(g, 0.07, 0.19, 0.016, m, x, 0.09 + i * 0.17, 0, 0, r() * 2, (r() - 0.5) * 0.6); } },
  coral(g, r) { const m = c(["#e0586a", "#e8903a", "#b070d0", "#f0b0c0"][Math.floor(r() * 4)]); for (let i = 0; i < 5; i++) { const a = r() * TAU; const l = 0.2 + r() * 0.16; const b = limb(g, 0.035, 0.022, l, m, Math.cos(a) * 0.06, l * 0.45, Math.sin(a) * 0.06); b.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); ball(g, 0.03, m, Math.cos(a) * 0.15, l * 0.88, Math.sin(a) * 0.15); } },
  shell(g) { ball(g, 0.06, c("#f0d8c0"), 0, 0.03, 0, 0.5); },
  star(g) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; box(g, 0.1, 0.025, 0.04, c("#e8743a"), Math.cos(a) * 0.05, 0.015, Math.sin(a) * 0.05, 0, -a); } },
  fish(g, r) { const m = c(["#f0a030", "#50b0e0", "#f0e060"][Math.floor(r() * 3)]); const b = ball(g, 0.08, m, 0, 0, 0, 0.75); b.scale.x = 1.5; b.scale.z = 0.5; box(g, 0.06, 0.1, 0.012, m, -0.14, 0, 0, 0, 0, 0.78); box(g, 0.016, 0.016, 0.09, c("#14141a", { plain: true }), 0.07, 0.02, 0); },
  stool(g) { limb(g, 0.15, 0.15, 0.05, c("#2f8a80"), 0, 0.42, 0); limb(g, 0.02, 0.02, 0.36, c("#b3b8bd"), 0, 0.22, 0); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; box(g, 0.17, 0.025, 0.03, c("#b3b8bd"), Math.cos(a) * 0.08, 0.04, Math.sin(a) * 0.08, 0, -a); } },
  cabinet(g) { box(g, 0.85, 0.62, 0.36, c("#e6eae8"), 0, 0.33, 0); box(g, 0.9, 0.04, 0.4, c("#2f8a80"), 0, 0.66, 0); for (const x of [-0.21, 0.21]) for (const y of [0.18, 0.46]) { box(g, 0.38, 0.25, 0.02, c("#f6f8f6"), x, y, 0.185); box(g, 0.1, 0.02, 0.03, c("#8a8f94"), x, y + 0.06, 0.2); } box(g, 0.14, 0.2, 0.12, c("#f2f0e6"), -0.25, 0.78, 0); box(g, 0.08, 0.02, 0.13, c("#d04040"), -0.25, 0.8, 0.005); limb(g, 0.04, 0.04, 0.16, c("#7fc8d8"), 0.05, 0.76, 0); box(g, 0.18, 0.05, 0.14, c("#3a60c0"), 0.28, 0.705, 0.03); },
  curtain(g) { for (const x of [-0.8, 0.8]) box(g, 0.03, 1.5, 0.03, c("#b3b8bd"), x, 0.75, 0); box(g, 1.63, 0.03, 0.03, c("#b3b8bd"), 0, 1.5, 0); for (let i = 0; i < 9; i++) box(g, 0.18, 1.2, 0.05, c(i % 2 ? "#7fc0b8" : "#93d0c8"), -0.72 + i * 0.18, 0.84, i % 2 ? 0.02 : -0.02); },
  plant(g, r) { limb(g, 0.1, 0.14, 0.2, c("#c8693a"), 0, 0.1, 0); for (let i = 0; i < 8; i++) { const a = i * 2.4; const b = box(g, 0.34, 0.012, 0.08, c(i % 2 ? "#3f8a3a" : "#56a04a"), Math.cos(a) * 0.12, 0.36 + (i % 3) * 0.08, -Math.sin(a) * 0.12); b.rotation.set(0, a, 0.75); } },
  bin(g) { limb(g, 0.11, 0.13, 0.3, c("#e0b040"), 0, 0.15, 0); limb(g, 0.135, 0.135, 0.03, c("#c8402e"), 0, 0.31, 0); },
  spool(g, r) { const k = ["#39c24a", "#e07a20", "#3a90d0", "#d04858"][Math.floor(r() * 4)]; for (const x of [-0.07, 0.07]) cyl(g, 0.2, 0.02, c("#24242c"), x, 0.2, 0, "x", 10); cyl(g, 0.16, 0.12, c(k, { line: "#00000030", every: 4 }), 0, 0.2, 0, "x", 10); },
  mug(g) { limb(g, 0.075, 0.08, 0.16, c("#f2f0e6"), 0, 0.08, 0); limb(g, 0.068, 0.068, 0.01, c("#4a2c18"), 0, 0.158, 0); box(g, 0.05, 0.09, 0.02, c("#f2f0e6"), 0.1, 0.085, 0); },
  pencils(g) { limb(g, 0.07, 0.08, 0.18, c("#3a60c0"), 0, 0.09, 0); for (const [x, z, k] of [[0.02, 0, "#ffcc33"], [-0.03, 0.02, "#d04040"], [0, -0.03, "#39c24a"]]) box(g, 0.018, 0.26, 0.018, c(k), x, 0.24, z, z * 5, 0, -x * 6); },
  driver(g) { const b = limb(g, 0.035, 0.04, 0.18, c("#e07a20"), 0, 0.04, 0); b.rotation.z = Math.PI / 2; cyl(g, 0.012, 0.24, c("#b3b8bd"), 0.2, 0.04, 0, "x", 6); },
  pliers(g) { for (const s of [-1, 1]) { box(g, 0.24, 0.03, 0.035, c("#c8402e"), -0.1, 0.02, s * 0.045, 0, s * 0.18); box(g, 0.12, 0.03, 0.03, c("#8a8f94"), 0.07, 0.02, s * 0.012, 0, -s * 0.1); } },
  pcb(g) { box(g, 0.3, 0.015, 0.2, c("#1f7a5a"), 0, 0.02, 0); box(g, 0.08, 0.025, 0.08, c("#1c1c22"), 0.02, 0.035, 0); box(g, 0.06, 0.04, 0.07, c("#b3b8bd"), -0.13, 0.04, 0.03); for (let i = 0; i < 6; i++) box(g, 0.015, 0.03, 0.015, c("#e0b040"), -0.1 + i * 0.04, 0.035, -0.085); box(g, 0.02, 0.02, 0.02, glow("#39FF14"), 0.11, 0.04, 0.05); },
  books(g) { for (const [i, k] of ["#c8402e", "#3a60c0", "#e0b040"].entries()) { box(g, 0.34 - i * 0.03, 0.06, 0.24, c(k), 0, 0.03 + i * 0.065, 0, 0, i * 0.25); box(g, 0.33 - i * 0.03, 0.04, 0.245, c("#f2ecd8"), 0.008, 0.03 + i * 0.065, 0, 0, i * 0.25); } },
  flask(g, r) { const k = ["#39c24a", "#50b0e0", "#e0586a", "#e0b040"][Math.floor(r() * 4)]; limb(g, 0.11, 0.035, 0.16, c(k, { plain: true, glow: k, glass: 0.85 }), 0, 0.08, 0); limb(g, 0.034, 0.034, 0.12, c("#cfe0e8", { plain: true, glass: 0.45 }), 0, 0.21, 0); limb(g, 0.042, 0.042, 0.015, c("#f2f8ff"), 0, 0.27, 0); },
  rack(g) { box(g, 0.4, 0.02, 0.12, c("#b89060"), 0, 0.1, 0); box(g, 0.4, 0.02, 0.12, c("#b89060"), 0, 0.02, 0); for (const x of [-0.19, 0.19]) box(g, 0.02, 0.12, 0.12, c("#b89060"), x, 0.06, 0); for (const [i, k] of ["#e0586a", "#39c24a", "#50b0e0", "#e0b040"].entries()) limb(g, 0.02, 0.02, 0.2, c(k, { plain: true, glow: k, glass: 0.85 }), -0.12 + i * 0.08, 0.13, 0); },
  petri(g) { limb(g, 0.1, 0.1, 0.03, c("#e8f0f0"), 0, 0.015, 0); for (const [x, z] of [[0.03, 0.02], [-0.04, 0.03], [0, -0.05]]) limb(g, 0.02, 0.02, 0.01, c("#7ac050"), x, 0.035, z); },
  house(g, r) { const k = ["#d8c8a0", "#b8c8d0", "#d8a888"][Math.floor(r() * 3)]; box(g, 0.5, 0.34, 0.42, c(k), 0, 0.17, 0); for (const s of [-1, 1]) box(g, 0.34, 0.03, 0.5, c("#a04838"), s * 0.13, 0.42, 0, 0, 0, -s * 0.7); box(g, 0.1, 0.18, 0.02, c("#6b4a2e"), 0, 0.09, 0.215); for (const s of [-1, 1]) box(g, 0.09, 0.09, 0.02, glow("#ffe9a8", "#c89040"), s * 0.16, 0.2, 0.215); },
  mailbox(g) { box(g, 0.03, 0.26, 0.03, c("#7a5a38"), 0, 0.13, 0); box(g, 0.1, 0.09, 0.17, c("#3a60c0"), 0, 0.29, 0); box(g, 0.015, 0.07, 0.04, c("#d04040"), 0.06, 0.34, 0); },
  bench(g) { for (const z of [-0.07, 0, 0.07]) box(g, 0.6, 0.025, 0.055, c("#a8763f"), 0, 0.2, z); for (const y of [0.3, 0.37]) box(g, 0.6, 0.05, 0.02, c("#a8763f"), 0, y, -0.12, -0.15); for (const s of [-1, 1]) box(g, 0.04, 0.2, 0.2, c("#2b2b35"), s * 0.24, 0.1, 0); },
  planter(g, r) { box(g, 0.5, 0.18, 0.2, c("#8a5a3a", { line: "#6a4028", every: 4 }), 0, 0.09, 0); for (let i = 0; i < 4; i++) ball(g, 0.08, c(i % 2 ? "#4f8a3a" : "#e0586a"), -0.17 + i * 0.115, 0.22, 0); },
  hydrant(g) { limb(g, 0.055, 0.05, 0.22, c("#d04030"), 0, 0.11, 0); ball(g, 0.055, c("#d04030"), 0, 0.23, 0); cyl(g, 0.025, 0.16, c("#e0b040"), 0, 0.15, 0, "x", 6); },
  reeds(g, r) { for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * 0.18; const z = (r() - 0.5) * 0.18; box(g, 0.014, 0.4, 0.014, c("#6d9448"), x, 0.2, z, 0, 0, (r() - 0.5) * 0.3); limb(g, 0.02, 0.02, 0.08, c("#6b4426"), x, 0.4, z); } },
  wheat(g, r) { for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 0.2; const z = (r() - 0.5) * 0.2; box(g, 0.012, 0.3, 0.012, c("#c8a850"), x, 0.15, z, 0, 0, (r() - 0.5) * 0.3); box(g, 0.03, 0.09, 0.03, c("#e0c060"), x, 0.31, z); } },
  sheep(g) { const b = ball(g, 0.13, c("#f2f0e6"), 0, 0.17, 0, 0.85); b.scale.x = 1.3; ball(g, 0.06, c("#2b2b35"), 0.19, 0.21, 0); for (const x of [-0.08, 0.08]) for (const z of [-0.05, 0.05]) box(g, 0.025, 0.12, 0.025, c("#2b2b35"), x, 0.06, z); },
  tank(g) { limb(g, 0.26, 0.26, 0.62, c("#e6e0d2"), 0, 0.36, 0); ball(g, 0.26, c("#e6e0d2"), 0, 0.67, 0, 0.5); limb(g, 0.27, 0.27, 0.07, c("#3a90d0"), 0, 0.42, 0); for (const s of [-1, 1]) box(g, 0.05, 0.1, 0.4, c("#5a5f64"), s * 0.15, 0.03, 0); },
  pipes(g) { for (const [y, k] of [[0.12, "#3a6ea8"], [0.26, "#c8693a"]]) pipe(g, [[-0.6, y, 0], [0.4, y, 0], [0.4, y, 0.3]], 0.05, c(k), 7); for (const x of [-0.45, 0.1]) box(g, 0.05, 0.34, 0.06, c("#5a5f64"), x, 0.17, -0.02); cyl(g, 0.08, 0.02, c("#d04040"), -0.1, 0.38, 0, "y", 8); box(g, 0.02, 0.1, 0.02, c("#8a8f94"), -0.1, 0.32, 0); },
  bale(g, r) { const k = ["#8fc0d8", "#d8d4ca", "#a8d0a0"][Math.floor(r() * 3)]; box(g, 0.36, 0.26, 0.28, c(k, { noise: 22 }), 0, 0.13, 0, 0, r()); for (const x of [-0.1, 0.1]) box(g, 0.02, 0.268, 0.288, c("#2b2b35"), x, 0.13, 0); },
  tyres(g) { for (const [y, x] of [[0.05, 0], [0.14, 0.03], [0.23, -0.01]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 6, 10), c("#24242c")); m.position.set(x, y, 0); m.rotation.x = Math.PI / 2; g.add(m); } },
  toolbox(g) { box(g, 0.42, 0.18, 0.2, c("#c8402e"), 0, 0.1, 0); box(g, 0.43, 0.02, 0.21, c("#2b2b35"), 0, 0.16, 0); box(g, 0.2, 0.03, 0.03, c("#2b2b35"), 0, 0.26, 0); for (const s of [-1, 1]) box(g, 0.03, 0.07, 0.03, c("#2b2b35"), s * 0.09, 0.22, 0); },
  toolchest(g) { box(g, 0.6, 0.62, 0.34, c("#c8402e"), 0, 0.37, 0); for (let i = 0; i < 4; i++) { box(g, 0.54, 0.12, 0.02, c("#d8553e"), 0, 0.15 + i * 0.145, 0.175); box(g, 0.3, 0.018, 0.03, c("#d8dce0"), 0, 0.18 + i * 0.145, 0.19); } box(g, 0.62, 0.03, 0.36, c("#2b2b35"), 0, 0.695, 0); for (const x of [-0.22, 0.22]) cyl(g, 0.05, 0.04, c("#24242c"), x, 0.05, 0.1, "x", 8); },
  flood(g) { box(g, 0.05, 1.5, 0.05, c("#5a5f64"), 0, 0.75, 0); box(g, 0.4, 0.2, 0.06, c("#3a3f46"), 0, 1.52, 0, 0.3); for (const x of [-0.12, 0, 0.12]) box(g, 0.09, 0.13, 0.03, glow("#fff2c8", "#ffe9a8"), x, 1.51, 0.04, 0.3); for (const s of [-1, 1]) box(g, 0.3, 0.03, 0.05, c("#5a5f64"), s * 0.1, 0.02, 0); },
  crater(g) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 5, 12), c("#a8502c")); m.rotation.x = Math.PI / 2; m.position.y = 0.0; m.scale.z = 0.8; g.add(m); limb(g, 0.27, 0.27, 0.012, c("#6e3018"), 0, 0.008, 0); },
  asteroid(g, r) { const b = ball(g, 0.16, c("#6a6660"), 0, 0.1, 0, 0.8); b.rotation.set(r() * 3, r() * 3, 0); ball(g, 0.1, c("#7a7670"), 0.1, 0.16, 0.04); limb(g, 0.04, 0.04, 0.02, c("#4a4640"), -0.02, 0.23, 0.02); },
  runlight(g) { limb(g, 0.04, 0.03, 0.06, c("#5a5f64"), 0, 0.03, 0); ball(g, 0.035, glow("#7fd8ff", "#3a90ff"), 0, 0.08, 0); },
  windsock(g) { box(g, 0.03, 1.0, 0.03, c("#e6e0d2"), 0, 0.5, 0); for (let i = 0; i < 4; i++) cyl(g, 0.1 - i * 0.015, 0.14, c(i % 2 ? "#f2f0e6" : "#e8602a"), -0.1 - i * 0.14, 0.96 - i * 0.015, 0, "x", 8); },
  table(g) { box(g, 0.8, 0.04, 0.5, c("#a8763f"), 0, 0.5, 0); for (const x of [-0.35, 0.35]) for (const z of [-0.2, 0.2]) box(g, 0.05, 0.48, 0.05, c("#8a5e30"), x, 0.24, z); limb(g, 0.1, 0.15, 0.07, c("#7fa8d8"), 0, 0.555, 0); for (const [x, z, k] of [[0.05, 0.03, "#d04040"], [-0.05, 0.02, "#e8a030"], [0, -0.05, "#7ac050"]]) ball(g, 0.055, c(k), x, 0.61, z); },
  counter(g) { box(g, 1.3, 0.56, 0.4, c("#5a8a90"), 0, 0.29, 0); box(g, 1.36, 0.045, 0.45, c("#e6e0d2"), 0, 0.59, 0); for (const x of [-0.42, 0, 0.42]) { box(g, 0.38, 0.46, 0.02, c("#6c9ca2"), x, 0.3, 0.205); box(g, 0.02, 0.1, 0.03, c("#e0b040"), x + 0.13, 0.4, 0.22); } limb(g, 0.1, 0.11, 0.12, c("#c8402e"), -0.35, 0.67, 0); box(g, 0.14, 0.02, 0.025, c("#2b2b35"), -0.2, 0.7, 0); limb(g, 0.055, 0.045, 0.2, c("#d8dce0"), 0.3, 0.71, 0); box(g, 0.2, 0.02, 0.15, c("#b89060"), 0.05, 0.62, 0.03); },
  panel(g) { box(g, 0.04, 0.3, 0.04, c("#8a8f94"), 0, 0.15, 0); box(g, 0.7, 0.025, 0.42, c("#1f3f7a", { line: "#7fa8d8", every: 4 }), 0, 0.34, 0, 0.5); },
  conveyor(g) { box(g, 1.2, 0.05, 0.32, c("#2b2b35", { line: "#3f3f4c", every: 4 }), 0, 0.36, 0); for (const z of [-0.17, 0.17]) box(g, 1.24, 0.07, 0.03, c("#e0b040"), 0, 0.36, z); for (const x of [-0.5, 0.5]) for (const z of [-0.13, 0.13]) box(g, 0.04, 0.34, 0.04, c("#5a5f64"), x, 0.17, z); for (const x of [-0.35, 0.05, 0.4]) box(g, 0.17, 0.14, 0.17, c("#c8a070", { line: "#b08858", every: 8 }), x, 0.455, 0, 0, x); },
};

/** Builds one prop and bakes it into the layer at (x, z). */
function put(layer, name, rnd, x, z, { s = 1, ry = 0, y = 0 } = {}) {
  const t = new THREE.Group();
  P[name](t, rnd);
  t.position.set(x, y, z);
  t.rotation.y = ry;
  t.scale.setScalar(s);
  t.updateMatrix();
  for (const m of [...t.children]) {
    m.updateMatrix();
    m.applyMatrix4(t.matrix);
    layer.add(m);
  }
}

// ---------------------------------------------------------------- the worlds
// back: [prop, angle in degrees (0 = straight behind the machine, + to the right), scale, turn]
// scatter: [prop, how many, scale]; low props only, so nothing hides the machine.
const WORLDS = {
  garage: { paint: CONCRETE("#5a5e66", "#484c54"), over: (g, S) => { g.fillStyle = "#e0b040"; g.fillRect(14, 22, S - 28, 3); g.fillRect(14, S - 25, S - 28, 3); g.fillStyle = "#3c3f46"; g.fillRect(54, 60, 14, 8); g.fillRect(58, 57, 9, 13); }, back: [["toolchest", -32, 1.15], ["tyres", 30, 1.3], ["tyres", 46, 1], ["barrel", 12, 1.1], ["toolbox", -8, 1]], scatter: [["cone", 2, 1.1]] },
  highway: { moving: 3.6, strip: "road", sides: [["cactus", -2.35, 0.6, 1.35], ["rock", -3.05, 2.1, 1.2], ["cactus", -2.9, 3.0, 0.9], ["sign", -1.75, 1.5, 1.1], ["post", -1.25, 0.2, 1], ["post", -1.25, 2.0, 1], ["bush", -2.0, 2.6, 0.9], ["rock", 2.4, 1.2, 0.8], ["grass", 2.0, 0.4, 1], ["grass", 2.9, 2.4, 1.1], ["post", 1.25, 1.1, 0.8], ["rock", 2.9, 3.2, 0.6]] },
  farm: { moving: 2.4, strip: "field" },
  runway: { moving: 3.6, strip: "runway", wide: true, sides: [["runlight", -2.5, 0.4, 1.2], ["runlight", -2.5, 1.6, 1.2], ["runlight", -2.5, 2.8, 1.2], ["runlight", 2.5, 0.4, 1.2], ["runlight", 2.5, 1.6, 1.2], ["runlight", 2.5, 2.8, 1.2], ["windsock", -3.1, 1.0, 1], ["grass", -3.0, 2.2, 1.2], ["flower", -2.8, 2.9, 1.1], ["grass", 2.95, 1.0, 1.2], ["flower", 3.0, 2.3, 1]] },
  trail: { moving: 3.6, strip: "trail", sides: [["pine", -2.5, 0.5, 1.5], ["pine", -3.05, 1.6, 1.15], ["pine", -2.3, 2.7, 1.25], ["rock", -1.7, 1.6, 1.2], ["bush", -1.75, 3.2, 1], ["grass", -1.4, 0.8, 1.2], ["flower", -1.5, 2.3, 1.2], ["rock", 1.8, 0.7, 0.8], ["grass", 1.6, 1.7, 1.2], ["flower", 2.1, 2.3, 1.3], ["grass", 2.7, 0.3, 1.3], ["bush", 2.8, 3.0, 0.7]] },
  warehouse: { moving: 3.2, strip: "warehouse", sides: [["shelf", -2.4, 0.8, 1.2], ["shelf", -2.4, 2.4, 1.2], ["pallet", 2.5, 0.7, 0.8], ["cone", 1.8, 2.2, 0.9], ["crate", 2.7, 2.4, 0.7]] },
  seabed: { paint: (g, S, r) => { fill(g, S, "#b89c68"); patches(g, S, r, "#c8ac78", 12, 24); patches(g, S, r, "#9c8456", 8, 18); g.fillStyle = "#a89060"; for (let y = 4; y < S; y += 9) for (let x = 0; x < S; x += 3) g.fillRect(x, Math.round(y + Math.sin(x / 8 + y) * 2), 3, 1); }, back: [["kelp", -46, 1.5], ["kelp", -38, 1.9], ["kelp", -12, 1.7], ["kelp", 4, 2], ["kelp", 38, 1.6], ["kelp", 50, 1.8], ["rock", -25, 2], ["rock", 22, 1.7], ["coral", 30, 1.6], ["coral", -5, 1.4], ["coral", -55, 1.5]], scatter: [["coral", 5, 1], ["shell", 5, 1], ["star", 3, 1], ["rock", 3, 0.7]], water: true },
  factory: { paint: CONCRETE("#6a6e74", "#575b62"), over: hazard, back: [["conveyor", -22, 1.1], ["crate", 20, 1.2], ["barrel", 36, 1.2], ["barrel", 44, 1.1], ["toolchest", -54, 1]], scatter: [["cone", 3, 1], ["crate", 1, 0.6]] },
  desk: { paint: WOOD, over: mat1, back: [["spool", -40, 1.7], ["spool", -28, 1.5], ["books", 30, 1.7], ["pencils", 8, 1.6], ["mug", 48, 1.5], ["plant", -8, 1.2]], scatter: [["driver", 2, 1.3], ["pliers", 1, 1.4], ["pcb", 1, 1.3]] },
  labbench: { paint: TILES("#9aa8ac", "#8a999e", 16), back: [["flask", -42, 1.8], ["flask", -32, 1.4], ["rack", -12, 1.7], ["flask", 14, 1.6], ["books", 36, 1.4], ["flask", 50, 1.3]], scatter: [["petri", 4, 1.3]] },
  hospital: { paint: TILES("#a3b6b0", "#93a8a2", 16), over: (g, S) => { g.fillStyle = "#4aa89c"; g.fillRect(0, 12, S, 4); g.fillRect(0, S - 16, S, 4); }, back: [["curtain", -18, 1.25], ["cabinet", 24, 1.2], ["plant", 46, 1.5], ["bin", -52, 1.2]], scatter: [["stool", 1, 1.1]] },
  kitchen: { paint: TILES("#cfc2a4", "#9a5a38", 16), back: [["counter", -34, 1.3], ["counter", 34, 1.3], ["plant", 58, 1.4]], scatter: [["stool", 1, 1.1]], front: [["table", 62, 1.1]] },
  meadow: { paint: GRASS, back: [["tree", -40, 1.4], ["tree", 34, 1.2], ["pine", 48, 1.2], ["bush", -20, 1.2], ["sheep", 18, 1.3], ["sheep", -54, 1.2]], scatter: [["grass", 12, 1.1], ["flower", 10, 1], ["rock", 2, 0.7]] },
  delivery: { paint: GRASS, over: (g, S) => { g.fillStyle = "#8a8f94"; g.fillRect(0, 34, S, 12); g.fillStyle = "#f2f0e6"; for (let x = 4; x < S; x += 14) g.fillRect(x, 39, 7, 2); }, back: [["house", -42, 1.3], ["house", -18, 1.2], ["house", 30, 1.35], ["tree", 8, 0.9], ["tree", 50, 1]], scatter: [["flower", 6, 0.9], ["grass", 8, 1], ["bush", 2, 0.8], ["mailbox", 1, 1]] },
  suburb: { paint: GRASS, over: (g, S) => { g.fillStyle = "#b8b0a0"; g.fillRect(S / 2 - 8, S / 2, 16, S / 2); g.fillStyle = "#a09888"; for (let y = S / 2; y < S; y += 8) g.fillRect(S / 2 - 8, y, 16, 1); }, back: [["tree", -44, 1.7], ["tree", 42, 1.5], ["picket", -18, 1.1], ["picket", 0, 1.1], ["picket", 18, 1.1]], scatter: [["flower", 10, 1], ["grass", 8, 1], ["bush", 3, 0.9], ["mailbox", 1, 1.2]] },
  street: { paint: CONCRETE("#a09a90", "#857f76"), over: (g, S) => { g.fillStyle = "#3f4248"; g.fillRect(0, S - 26, S, 26); g.fillStyle = "#e8e4d8"; g.fillRect(0, S - 28, S, 2); for (let x = 4; x < S; x += 18) g.fillRect(x, S - 13, 10, 2); }, back: [["tree", -46, 1.3], ["tree", 46, 1.3]], scatter: [["planter", 2, 1], ["hydrant", 1, 1.1]], front: [["lamp", 68, 1.2], ["lamp", -68, 1.2]] },
  yardlot: { paint: CONCRETE("#7a7e80", "#63676a"), over: hazard, back: [["container", -26, 1.3], ["container", 26, 1.3], ["pallet", 0, 1.1]], scatter: [["pallet", 2, 0.9], ["cone", 3, 1], ["barrel", 2, 0.9]] },
  verge: { paint: GRASS, back: [["pine", -44, 1.3], ["tree", -30, 1.1], ["pine", 36, 1.4], ["tree", 48, 1.2], ["sign", 14, 1]], scatter: [["grass", 12, 1], ["flower", 8, 1], ["rock", 3, 0.8]] },
  valley: { paint: GRASS, over: (g, S, r) => { g.fillStyle = "#3a80b0"; g.fillRect(S / 2 - 13, 0, 26, S); g.fillStyle = "#c8b080"; g.fillRect(S / 2 - 16, 0, 3, S); g.fillRect(S / 2 + 13, 0, 3, S); g.fillStyle = "#6ab0d8"; for (let i = 0; i < 40; i++) g.fillRect(S / 2 - 12 + Math.floor(r() * 18), Math.floor(r() * S), 6, 1); }, back: [["pine", -44, 1.3], ["pine", -32, 1], ["tree", 30, 1.2], ["pine", 46, 1.3], ["reeds", 10, 1.3], ["reeds", -10, 1.3]], scatter: [["grass", 12, 1], ["flower", 6, 1], ["rock", 4, 0.9]] },
  village: { paint: GRASS, over: (g, S) => { g.fillStyle = "#a88a5a"; g.fillRect(0, 88, S, 10); }, back: [["tree", -44, 1.1], ["house", -24, 1.1], ["house", 26, 1.1], ["tree", 46, 1.2], ["bush", 0, 1.1]], scatter: [["flower", 8, 0.9], ["grass", 9, 1], ["bush", 2, 0.8]] },
  launchpad: { paint: CONCRETE("#80807c", "#6a6a66"), over: (g, S, r) => { g.fillStyle = "#3a3836"; for (let i = 0; i < 260; i++) { const a = r() * TAU; const d = Math.sqrt(r()) * 26; g.globalAlpha = 0.6 - d / 60; g.fillRect(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 4, 4); } g.globalAlpha = 1; g.strokeStyle = "#e0b040"; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, 44, 0, TAU); g.stroke(); }, back: [["tank", -38, 1.4], ["tank", -24, 1.2], ["flood", 34, 1.2], ["flood", -56, 1.1], ["pipes", 10, 1.2]], scatter: [["cone", 4, 0.9], ["barrel", 1, 0.9]] },
  orbit: { paint: (g, S, r) => { fill(g, S, "#0a0c1c"); speckle(g, S, r, ["#ffffff", "#9ab0ff", "#ffe0a0"], 130, 1); patches(g, S, r, "#16183a", 8, 26); speckle(g, S, r, ["#d8dcff"], 16, 2); g.fillStyle = "#2a5fa8"; g.beginPath(); g.arc(S * 0.5, S * 1.22, S * 0.5, 0, TAU); g.fill(); g.fillStyle = "#4f9a58"; g.fillRect(48, 100, 16, 6); g.fillRect(70, 108, 20, 8); g.fillRect(56, 106, 8, 8); g.fillStyle = "#dfe8f0"; g.fillRect(40, 108, 14, 2); g.fillRect(62, 97, 18, 2); g.strokeStyle = "#8ac8ff"; g.beginPath(); g.arc(S * 0.5, S * 1.22, S * 0.5, 0, TAU); g.stroke(); }, back: [["asteroid", -42, 1.4], ["asteroid", 36, 1], ["asteroid", 48, 1.6]], scatter: [["asteroid", 3, 0.5]] },
  mars: { moving: 3.6, strip: "mars", sides: [["redrock", -2.6, 0.6, 2.2], ["redrock", -3.0, 2.2, 1.5], ["crater", -1.9, 1.5, 1.1], ["redrock", -2.0, 3.1, 0.8], ["redrock", 2.3, 0.9, 0.9], ["crater", 2.5, 2.2, 1.2], ["redrock", 2.9, 3.1, 1], ["redrock", 1.8, 3.3, 0.4]], paint: (g, S, r) => { fill(g, S, "#b0542e"); patches(g, S, r, "#c26438", 14, 24); patches(g, S, r, "#8e4022", 9, 18); speckle(g, S, r, ["#d87848", "#7a3419"], 420, 2, 1); }, back: [["redrock", -44, 2.4], ["redrock", -32, 1.6], ["redrock", 26, 2], ["redrock", 46, 2.6], ["crater", -8, 1.5]], scatter: [["redrock", 8, 0.8], ["crater", 3, 1]] },
  plateau: { paint: SAND, back: [["cactus", -42, 1.2], ["cactus", 46, 1], ["rock", -24, 1.8], ["rock", 34, 1.5], ["bush", 12, 1]], scatter: [["rock", 4, 0.7], ["grass", 8, 1], ["cactus", 1, 0.5]] },
  hall: { paint: CONCRETE("#5f6a6c", "#4d5759"), over: hazard, back: [["pipes", -30, 1.5], ["tank", 32, 1.1], ["barrel", -52, 1.1], ["toolchest", 50, 1]], scatter: [["cone", 2, 0.9], ["toolbox", 1, 1]] },
  hills: { paint: GRASS, back: [["tree", -46, 1], ["tree", 44, 1.2], ["sheep", -26, 1.2], ["sheep", 14, 1.1], ["fence", 30, 1.1], ["hay", -10, 1.1]], scatter: [["flower", 12, 1], ["grass", 10, 1.1], ["sheep", 2, 1]] },
  solarfarm: { paint: SAND, back: [["panel", -40, 1.3], ["panel", -18, 1.3], ["cactus", 34, 1.2], ["panel", 14, 1.3], ["rock", 48, 1.4]], scatter: [["grass", 6, 1], ["rock", 3, 0.7], ["cactus", 1, 0.5]] },
  substation: { paint: GRAVEL, back: [["fence", -38, 1.2], ["fence", -16, 1.2], ["fence", 16, 1.2], ["fence", 38, 1.2]], scatter: [["cone", 3, 1], ["grass", 5, 0.9], ["barrel", 1, 0.9]] },
  wheatfield: { paint: (g, S, r) => { fill(g, S, "#a8843c"); patches(g, S, r, "#b8944a", 12, 22); speckle(g, S, r, ["#d0ac58", "#8a6a2c"], 600, 1, 3); }, back: [["tree", -46, 1.1], ["hay", 24, 1.2], ["hay", 38, 1], ["fence", -20, 1.1]], scatter: [["wheat", 34, 1], ["flower", 5, 1]] },
  recycling: { paint: CONCRETE("#6c7268", "#575c54"), over: hazard, back: [["bale", -42, 1.5], ["bale", -30, 1.3], ["tyres", 30, 1.5], ["bale", 44, 1.4], ["tyres", -14, 1.2]], scatter: [["bale", 2, 0.8], ["barrel", 1, 0.9], ["cone", 2, 0.9]] },
  refinery: { paint: GRAVEL, over: hazard, back: [["tank", -40, 1.5], ["pipes", -14, 1.4], ["tank", 34, 1.3], ["barrel", 50, 1.2], ["barrel", 18, 1.1]], scatter: [["cone", 2, 0.9], ["barrel", 2, 0.8]] },
  rails: { moving: 3.6, strip: "rails", sides: [["post", -1.9, 0.4, 1.1], ["grass", -2.4, 1.4, 1.1], ["pine", -3.0, 2.4, 1.2], ["bush", -2.2, 3.2, 0.9], ["sign", 1.9, 1.0, 1], ["grass", 2.4, 2.0, 1.1], ["rock", 2.9, 3.0, 0.8], ["flower", 2.2, 0.2, 1]] },
  river: { moving: 3.6, strip: "river", sides: [["reeds", -2.6, 0.5, 1.2], ["reeds", -2.9, 2.0, 1.3], ["rock", -2.4, 3.1, 1], ["reeds", 2.6, 1.2, 1.2], ["rock", 2.9, 2.6, 1.2], ["reeds", 2.4, 3.3, 1]] },
  bathroom: { paint: TILES("#d8e0e4", "#b8c4ca", 16), back: [["cabinet", -30, 1.2], ["plant", 34, 1.4], ["bin", 48, 1.1]], scatter: [["stool", 1, 1]] },
  greenfield: { paint: GRASS, over: (g, S) => { g.fillStyle = "#8a8f8c"; g.fillRect(16, 40, S - 32, 52); g.fillStyle = "#767b78"; for (let x = 16; x < S - 16; x += 16) g.fillRect(x, 40, 1, 52); }, back: [["panel", -42, 1.2], ["tree", -24, 1], ["panel", 24, 1.2], ["tree", 46, 1.2]], scatter: [["flower", 8, 1], ["grass", 8, 1], ["bush", 2, 0.8]] },
};
function hazard(g, S) { for (let i = 0; i < S; i += 8) { g.fillStyle = (i / 8) % 2 ? "#e0b040" : "#2b2b30"; g.fillRect(i, 18, 8, 4); g.fillRect(i, S - 22, 8, 4); } }
function mat1(g, S) { g.fillStyle = "#2f7a5c"; g.fillRect(26, 34, S - 52, S - 62); g.fillStyle = "#4f9a7a"; for (let i = 26; i < S - 26; i += 10) g.fillRect(i, 34, 1, S - 62); for (let i = 34; i < S - 28; i += 10) g.fillRect(26, i, S - 52, 1); }

/** Which world each machine lives in. */
export const HOME_OF = {
  car: "garage", motorcycle: "highway", airplane: "runway", tractor: "farm", submarine: "seabed",
  arm: "factory", printer: "desk", prosthetic: "desk", humanoid: "warehouse", quadruped: "trail", drone: "delivery", delta: "factory",
  house: "suburb", shop: "street", factory: "yardlot", road: "verge", bridge: "valley", tower: "village", metro: "street",
  rocket: "launchpad", satellite: "orbit", rover: "mars", dish: "plateau", station: "orbit",
  generator: "hall", wind: "hills", solar: "solarfarm", transformer: "substation", pylon: "wheatfield", gridbattery: "substation", motor: "hall",
  ecg: "hospital", ventilator: "hospital", dialysis: "hospital", infusion: "hospital", ultrasound: "hospital",
  bicycle: "trail", train: "rails", helicopter: "delivery", scooter: "highway", boat: "river", bus: "highway",
  washer: "kitchen", microwave: "kitchen", toilet: "bathroom", aircon: "kitchen", vacuum: "kitchen",
  smartphone: "desk", laptop: "desk", speaker: "desk", headphones: "desk", camera: "desk",
  handpump: "village", treatment: "greenfield", dam: "valley",
  wheelchair: "street", hearingaid: "desk", glasses: "desk", braille: "desk",
  elevator: "hall", traffic: "street", crane: "yardlot", mast: "hills",
  waterwheel: "valley", windmill: "wheatfield", clock: "desk", press: "desk",
  fridge: "kitchen", pyrolysis: "recycling", maglevheart: "labbench", bioreactor: "labbench", distillation: "refinery", electrolyzer: "greenfield",
};

// One period of moving ground: u runs along the travel, v across it.
const STRIPS = {
  mars(g, S, r) { WORLDS.mars.paint(g, S, r); g.fillStyle = "#96451f"; for (let x = 0; x < S; x += 4) { g.fillRect(x, 40, 2, 5); g.fillRect(x, 83, 2, 5); } },
  road(g, S, r) { SAND(g, S, r); g.fillStyle = "#43464c"; g.fillRect(0, 44, S, 40); g.save(); g.beginPath(); g.rect(0, 44, S, 40); g.clip(); speckle(g, S, r, ["#4d5056", "#3a3d43"], 900, 2); g.restore(); g.fillStyle = "#e8e4d8"; g.fillRect(0, 46, S, 1); g.fillRect(0, 81, S, 1); g.fillStyle = "#f0c030"; g.fillRect(0, 56, 30, 2); g.fillRect(64, 56, 30, 2); },
  field(g, S, r) { DIRT(g, S, r); for (let y = 2; y < S; y += 6) { g.fillStyle = "#52351b"; g.fillRect(0, y, S, 2); g.fillStyle = "#86603a"; g.fillRect(0, y + 2, S, 1); } speckle(g, S, r, ["#8a9a34", "#b8742a"], 60, 2, 1); },
  runway(g, S, r) { GRASS(g, S, r); g.fillStyle = "#4a4e55"; g.fillRect(0, 21, S, 86); g.save(); g.beginPath(); g.rect(0, 21, S, 86); g.clip(); speckle(g, S, r, ["#555a61", "#40444a"], 900, 2); g.restore(); g.fillStyle = "#e8e4d8"; g.fillRect(0, 24, S, 2); g.fillRect(0, 102, S, 2); g.fillRect(10, 63, 60, 3); },
  rails(g, S, r) { GRAVEL(g, S, r); g.fillStyle = "#6b4a2e"; for (let x = 2; x < S; x += 12) g.fillRect(x, 36, 6, 56); g.fillStyle = "#b8c0c8"; g.fillRect(0, 46, S, 3); g.fillRect(0, 79, S, 3); g.fillStyle = "#7a8088"; g.fillRect(0, 49, S, 1); g.fillRect(0, 82, S, 1); },
  river(g, S, r) { fill(g, S, "#2f6e9a"); patches(g, S, r, "#3a80b0", 12, 26); g.fillStyle = "#7ac0e8"; for (let i = 0; i < 70; i++) g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 6 + Math.floor(r() * 8), 1); },
  trail(g, S, r) { GRASS(g, S, r); g.fillStyle = "#8a6a42"; g.fillRect(0, 42, S, 44); g.save(); g.beginPath(); g.rect(0, 42, S, 44); g.clip(); speckle(g, S, r, ["#9a7a50", "#76582f", "#a88a60"], 700, 2); g.restore(); speckle(g, S, r, ["#6d9c48"], 80, 2, 2); },
  warehouse(g, S, r) { CONCRETE("#6e737a", "#5c6168")(g, S, r); g.fillStyle = "#e0b040"; g.fillRect(0, 34, S, 3); g.fillRect(0, 92, S, 3); g.fillStyle = "#d8dce0"; for (const x of [20, 84]) { g.fillRect(x, 62, 14, 4); for (let i = 0; i < 6; i++) g.fillRect(x + 14 + i, 58 + i, 1, 12 - i * 2); } },
};

function groundMesh(paint, over, rnd, R) {
  const tex = painting((g, S, r) => { paint(g, S, r); over?.(g, S, r); }, rnd);
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(R, 24), ps1Mat({ map: tex }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = "ground";
  return mesh;
}

/**
 * Builds a machine's world. foot: the machine's half width and half depth, in stage units.
 * Returns { root, setMoving(d), update(t), props, mini() }.
 * dir: "x" when the machine travels towards +x, "z" when towards +z.
 */
export function buildDiorama(id, foot, { R = DISC_R, dir = "x" } = {}) {
  const kind = HOME_OF[id] ?? "factory";
  const w = WORLDS[kind];
  const rnd = random(id + kind);
  const root = new THREE.Group();
  const props = new THREE.Group();
  root.add(props);
  const movers = [];
  let belt = null;
  if (w.moving) {
    const L = w.moving;
    if (dir === "z") root.rotation.y = -Math.PI / 2;
    belt = new THREE.Group();
    root.add(belt);
    const tex = painting(STRIPS[w.strip], rnd);
    tex.repeat.set(1, 1);
    const gm = clipToDisc(ps1Mat({ map: tex }));
    const layer = new THREE.Group();
    if (kind === "farm") {
      for (let z = -3.3; z <= -1.6; z += 0.42) for (let x = 0.15; x < L; x += 0.3) put(layer, "corn", rnd, x + rnd() * 0.06, z + (rnd() - 0.5) * 0.06, { s: 1.15, ry: rnd() * 6 });
      for (const [z, name, dx] of [[1.75, "cabbage", 0.4], [2.2, "cabbage", 0.4], [2.65, "pumpkin", 0.8], [3.1, "cabbage", 0.4]]) for (let x = 0.2; x < L; x += dx) put(layer, name, rnd, x, z, { s: 1.05, ry: rnd() * 6 });
      for (let i = 0; i < 26; i++) put(layer, "leaf", rnd, rnd() * L, (rnd() - 0.5) * 3, { ry: rnd() * 6 });
      put(layer, "scarecrow", rnd, 1.2, -1.38, { s: 1.1 });
    } else for (const [name, z, x, s] of w.sides) put(layer, name, rnd, x, dir === "z" ? -z : z, { s, ry: ["sign", "shelf", "windsock", "lamp", "post"].includes(name) ? 0 : rnd() * 6 });
    merge(layer);
    const n = Math.ceil((2 * R) / L) + 2;
    const tile = new THREE.Group();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(L, 2 * R), gm);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(L / 2, 0, 0);
    convertModel(layer);
    layer.traverse((o) => o.isMesh && clipToDisc(o.material));
    tile.add(plane, layer);
    for (let i = 0; i < n; i++) {
      const c = i ? tile.clone(true) : tile;
      c.position.x = -R - L + i * L;
      belt.add(c);
    }
  } else {
    root.add(groundMesh(w.paint, w.over, rnd, R));
    const layer = new THREE.Group();
    const [hx, hz] = foot;
    // Big scenery stands on the back rim, just outside the machine.
    const rim = (deg, s, front) => {
      const a = THREE.MathUtils.degToRad(deg);
      const [sx, cz] = [Math.sin(a), front ? Math.cos(a) : -Math.cos(a)];
      return [sx * (R - 0.32 * s), cz * (R - 0.32 * s)];
    };
    const free = (x, z, m) => Math.abs(x) > hx + m || Math.abs(z) > hz + m;
    for (const [list, front] of [[w.back, false], [w.front ?? [], true]])
      for (const [name, deg, s] of list) {
        const [x, z] = rim(deg, Math.min(s, 1.6), front);
        if (free(x, z, 0.1)) put(layer, name, rnd, x, z, { s, ry: front ? 0 : -THREE.MathUtils.degToRad(deg) });
      }
    for (const [name, n, s] of w.scatter ?? [])
      for (let i = 0, tries = 0; i < n && tries < 80; tries++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * (R - 0.25);
        const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
        if (!free(x, z, 0.16 * s) || (["stool", "cactus", "pallet", "mailbox", "planter"].includes(name) && z > 0.4 * R)) continue;
        put(layer, name, rnd, x, z, { s: s * (0.85 + rnd() * 0.3), ry: rnd() * 6 });
        i++;
      }
    merge(layer);
    convertModel(layer);
    props.add(layer);
  }
  if (w.water) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1, 24, 1, true), ps1Mat({ color: "#2f88c0", transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }));
    const top = new THREE.Mesh(new THREE.CircleGeometry(R, 24), ps1Mat({ map: painting((g, S, r) => { fill(g, S, "#4aa8d8"); patches(g, S, r, "#6cc0e8", 14, 20); speckle(g, S, r, ["#d8f4ff"], 60, 5, 1); }, rnd), transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
    top.rotation.x = -Math.PI / 2;
    props.add(body, top);
    const school = [];
    for (let i = 0; i < 6; i++) {
      const f = node(`fish${i}`, null);
      put(f, "fish", rnd, 0, 0, { s: 1 + rnd() * 0.5 });
      merge(f);
      convertModel(f);
      props.add(f);
      school.push(f);
    }
    movers.push((t) => {
      const h = 2.1;
      body.scale.y = h;
      body.position.y = h / 2;
      top.position.y = h;
      school.forEach((f, i) => {
        const a = t * (0.22 + i * 0.03) * (i % 2 ? 1 : -1) + i * 1.1;
        const d = 2.5 + (i % 3) * 0.3;
        f.position.set(Math.cos(a) * d, 0.4 + (i % 4) * 0.2 + Math.sin(t * 1.3 + i) * 0.06, Math.sin(a) * d);
        f.rotation.y = -a + (i % 2 ? -Math.PI / 2 : Math.PI / 2);
      });
    });
    movers[0](0);
  }
  return {
    root, props, R,
    /** d: distance travelled, in stage units. */
    setMoving(d) { if (belt) belt.position.x = -(((d % w.moving) + w.moving) % w.moving); },
    update(t) { for (const m of movers) m(t); },
    /** Low scenery only (the ground) while parts are spread out for the build. */
    setScenery(on) {
      props.visible = on;
      belt?.children.forEach((tile) => { tile.children[1].visible = on; });
    },
  };
}
/** The same ground as a small disc, for the machine's pedestal at home. */
export function miniGround(id) {
  const kind = HOME_OF[id] ?? "factory";
  const w = WORLDS[kind];
  return groundMesh(w.moving ? STRIPS[w.strip] : w.paint, w.over, random(id + kind), 0.97);
}
export { DISC };
export { P as PROPS };
