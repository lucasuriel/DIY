// The Parts Bench: a maker lab where machines are taken down to the parts that make them go.
// Plank floor, a pegboard back wall hung with tools, a long workbench with a vice, a bench drill
// and a soldering station, walls of small-parts drawers, spools of coloured wire, a big gear
// mounted on the wall and a chalkboard of plain shapes. A lime line joins the six pedestals.
// Same PS1 style as the other worlds; no text or logos.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the six parts (x, z), in the same arc as the other worlds. */
export const PARTS_PEDESTALS = [[-7.2, -2], [-4.4, -0.3], [-1.5, 0.6], [1.5, 0.6], [4.4, -0.3], [7.2, -2]];
export const PARTS_PED_SCALE = 1.4;

function box(w, h, d, mat, x, y, z, parent, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  parent.add(m);
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z, parent, axis = "y") {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  if (axis === "x") m.rotation.z = Math.PI / 2;
  if (axis === "z") m.rotation.x = Math.PI / 2;
  parent.add(m);
  return m;
}

export function buildPartsBench() {
  const g = new THREE.Group();
  const planks = pixelTexture("#8a6440", { size: 32, noise: 7, line: "#6f4f30", every: 6, seed: 301, repeat: 16 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: planks }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  g.add(floor);

  const M = {
    wall: ps1Mat({ map: pixelTexture("#c9bfa8", { size: 32, noise: 5, seed: 302 }) }),
    lower: ps1Mat({ map: pixelTexture("#4a5a6a", { noise: 5, seed: 303 }) }),
    peg: ps1Mat({ map: pixelTexture("#b08a5a", { size: 16, noise: 3, line: "#7a5e3a", every: 4, seed: 304, repeat: 6 }) }),
    bench: ps1Mat({ map: pixelTexture("#a87a48", { noise: 6, line: "#8a6236", every: 5, seed: 305 }) }),
    steel: ps1Mat({ map: pixelTexture("#9aa3a8", { noise: 4, seed: 306 }) }),
    drawer: ps1Mat({ map: pixelTexture("#3a6a9a", { noise: 4, line: "#2c5478", every: 4, seed: 307 }) }),
    dark: ps1Mat({ color: "#2b2b35" }),
    red: ps1Mat({ color: "#c8402e" }),
    yellow: ps1Mat({ color: "#e0b040" }),
    green: ps1Mat({ color: "#3a8a5a" }),
    blue: ps1Mat({ color: "#3a60c0" }),
    copper: ps1Mat({ color: "#c27a3a" }),
    chalk: ps1Mat({ map: pixelTexture("#2f4a3a", { noise: 4, seed: 308 }) }),
  };
  const lime = ps1Basic({ color: "#39FF14" });
  const lamp = ps1Basic({ color: "#f2f0e6" });
  const chalkLine = ps1Basic({ color: "#E6E0D2" });

  // The lime line joining the pedestals.
  const P = PARTS_PEDESTALS;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, z0] = P[i];
    const [x1, z1] = P[i + 1];
    box(Math.hypot(x1 - x0, z1 - z0), 0.02, 0.14, lime, (x0 + x1) / 2, 0.01, (z0 + z1) / 2 + 1.9, g, -Math.atan2(z1 - z0, x1 - x0));
  }

  // Ceiling with beams, side walls and the back wall: plaster over a blue-grey skirting.
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), ps1Basic({ map: pixelTexture("#6a5a48", { size: 32, noise: 4, line: "#56483a", every: 4, seed: 309, repeat: 10 }) }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 7.4, 0);
  g.add(ceil);
  for (const x of [-15, -5, 5, 15]) box(0.4, 0.4, 26, M.bench, x, 7.2, 0, g);
  for (const s of [-1, 1]) {
    box(0.3, 1.2, 26, M.lower, s * 21.8, 0.6, 0, g);
    box(0.3, 6.2, 26, M.wall, s * 21.8, 4.3, 0, g);
  }
  const BZ = -12;
  box(44, 1.2, 0.3, M.lower, 0, 0.6, BZ, g);
  box(44, 6.2, 0.3, M.wall, 0, 4.3, BZ, g);

  // The pegboard behind the bench, hung with tools: spanners, a hammer, screwdrivers, a saw.
  box(14, 3.4, 0.12, M.peg, 0, 3.7, BZ + 0.22, g);
  for (let k = 0; k < 6; k++) {
    const x = -6 + k * 0.5;
    box(0.12, 0.9 - k * 0.08, 0.05, M.steel, x, 4.4, BZ + 0.32, g);
  }
  box(0.14, 1.0, 0.06, M.bench, -2.2, 4.3, BZ + 0.32, g);
  box(0.6, 0.22, 0.12, M.steel, -2.2, 4.9, BZ + 0.32, g);
  for (let k = 0; k < 5; k++) {
    box(0.08, 0.7, 0.06, [M.red, M.yellow, M.blue, M.green, M.red][k], 0 + k * 0.4, 4.0, BZ + 0.32, g);
    box(0.03, 0.5, 0.03, M.steel, 0 + k * 0.4, 3.45, BZ + 0.32, g);
  }
  box(1.8, 0.5, 0.04, M.steel, 4.2, 4.6, BZ + 0.32, g);
  box(0.5, 0.16, 0.08, M.bench, 3.1, 4.6, BZ + 0.32, g);

  // The long workbench with a vice, a bench drill and a soldering station.
  box(14, 0.18, 2.2, M.bench, 0, 1.4, BZ + 1.4, g);
  for (const x of [-6.6, 0, 6.6]) for (const z of [BZ + 0.5, BZ + 2.3]) box(0.2, 1.4, 0.2, M.bench, x, 0.7, z, g);
  box(14, 0.12, 2.0, M.bench, 0, 0.35, BZ + 1.4, g);
  box(0.6, 0.35, 0.5, M.blue, -4.5, 1.68, BZ + 2.0, g); // vice
  box(0.08, 0.08, 0.7, M.steel, -4.5, 1.7, BZ + 2.5, g);
  box(0.9, 0.12, 0.9, M.dark, 4.5, 1.55, BZ + 1.3, g); // drill
  cyl(0.08, 0.08, 1.6, 8, M.steel, 4.5, 2.4, BZ + 0.95, g);
  box(0.7, 0.5, 0.8, M.red, 4.5, 3.0, BZ + 1.15, g);
  cyl(0.05, 0.05, 0.4, 6, M.steel, 4.5, 2.6, BZ + 1.45, g);
  box(0.8, 0.3, 0.5, M.dark, 1.5, 1.64, BZ + 1.8, g); // soldering station
  box(0.3, 0.12, 0.02, lime, 1.4, 1.68, BZ + 2.06, g);
  cyl(0.15, 0.15, 0.1, 8, M.yellow, 2.3, 1.55, BZ + 1.8, g);
  // Little parts lying on the bench: a gear, a motor, a battery.
  cyl(0.35, 0.35, 0.08, 12, M.steel, -1.6, 1.53, BZ + 1.6, g);
  cyl(0.18, 0.18, 0.5, 10, M.steel, -0.6, 1.66, BZ + 1.5, g, "x");
  cyl(0.1, 0.1, 0.4, 8, M.green, -0.1, 1.6, BZ + 2.0, g, "x");

  // Walls of small-parts drawers on both sides of the bench.
  for (const x0 of [-13.5, 9.5]) {
    box(4, 4.6, 1.0, M.steel, x0 + 2, 2.3, BZ + 0.7, g);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
      box(0.55, 0.42, 0.06, M.drawer, x0 + 0.5 + c * 0.6, 0.45 + r * 0.53, BZ + 1.22, g);
      box(0.2, 0.05, 0.05, M.steel, x0 + 0.5 + c * 0.6, 0.45 + r * 0.53, BZ + 1.27, g);
    }
  }

  // Spools of coloured wire on a rod.
  box(0.1, 0.1, 3.0, M.steel, -18.5, 2.2, -7.5, g);
  for (const s of [-1, 1]) box(0.12, 2.2, 0.12, M.steel, -18.5, 1.1, -7.5 + s * 1.5, g);
  [M.red, M.dark, M.yellow, M.blue, M.copper].forEach((m, k) => cyl(0.38, 0.38, 0.42, 10, m, -18.5, 2.2, -8.6 + k * 0.55, g, "z"));

  // A big gear mounted high on the left wall, and a chalkboard of plain shapes (a lever on a
  // triangle, two meshing circles, a zigzag spring) on the right.
  const gear = new THREE.Group();
  gear.position.set(-21.55, 4.6, -3);
  gear.rotation.z = Math.PI / 2;
  g.add(gear);
  cyl(1.4, 1.4, 0.2, 16, M.steel, 0, 0, 0, gear);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const t = box(0.32, 0.2, 0.36, M.steel, Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55, gear);
    t.rotation.y = -a;
  }
  cyl(0.3, 0.3, 0.3, 8, M.dark, 0, 0, 0, gear);
  box(0.1, 3.0, 5.0, M.bench, 21.6, 4.2, -3, g);
  box(0.06, 2.6, 4.6, M.chalk, 21.52, 4.2, -3, g);
  box(0.02, 0.06, 2.0, chalkLine, 21.48, 4.4, -3.6, g).rotation.x = 0.25;
  box(0.02, 0.5, 0.06, chalkLine, 21.48, 4.0, -3.6, g);
  for (const dz of [-0.5, 0.4]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42 - (dz > 0 ? 0.12 : 0), 0.03, 4, 12), chalkLine);
    ring.position.set(21.48, 4.6, -1.6 + dz * 1.4);
    ring.rotation.y = Math.PI / 2;
    g.add(ring);
  }
  for (let k = 0; k < 6; k++) box(0.02, 0.06, 0.35, chalkLine, 21.48, 3.5 + (k % 2) * 0.2, -2.2 + k * 0.28, g).rotation.x = k % 2 ? 0.6 : -0.6;

  // A stool and a toolbox in front, for scale.
  cyl(0.45, 0.45, 0.1, 10, M.red, -15, 1.4, 2.5, g);
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) box(0.07, 1.4, 0.07, M.dark, -15 + dx, 0.7, 2.5 + dz, g);
  box(1.4, 0.7, 0.7, M.red, 15, 0.35, 2.6, g);
  box(1.4, 0.06, 0.7, M.dark, 15, 0.72, 2.6, g);
  box(0.6, 0.08, 0.08, M.dark, 15, 0.85, 2.6, g);

  // Hanging lamps and real lights.
  for (const x of [-12, -4, 4, 12]) for (const z of [-6, 0]) {
    box(0.04, 1.0, 0.04, M.dark, x, 6.9, z, g);
    cyl(0.55, 0.2, 0.35, 10, M.green, x, 6.25, z, g);
    cyl(0.5, 0.5, 0.03, 10, lamp, x, 6.07, z, g);
  }
  for (const [x, z] of [[-8, -3], [0, -4], [8, -3]]) {
    const s = new THREE.SpotLight("#fff0d8", 42, 24, 0.9, 0.6, 1.2);
    s.position.set(x, 6.8, z);
    s.target.position.set(x * 0.6, 0, z + 6);
    g.add(s, s.target);
  }
  return g;
}
