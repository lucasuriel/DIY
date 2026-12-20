// The Chem Plant: a pilot-plant hall where chemical engineers try out new processes before they're
// built full size. Steel grating floor with yellow walkway lines, a corrugated back wall, a pipe
// rack overhead carrying coloured pipes (each colour is a different fluid, like real plant pipe
// codes), two storage tanks, a tall column rising through a skylight, a control panel full of
// gauges, a fume hood, an emergency shower, drums on a pallet and a small forklift. A yellow
// walkway line joins the six pedestals. Same PS1 style as the other worlds; no text or logos.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the six projects (x, z), in the same arc as the other worlds. */
export const CHEM_PEDESTALS = [[-7.2, -2], [-4.4, -0.3], [-1.5, 0.6], [1.5, 0.6], [4.4, -0.3], [7.2, -2]];
export const CHEM_PED_SCALE = 1.4;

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

export function buildChemPlant() {
  const g = new THREE.Group();
  const grate = pixelTexture("#5d6266", { size: 32, noise: 5, line: "#4a4e52", every: 8, seed: 201, repeat: 18 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: grate }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  g.add(floor);

  const M = {
    wall: ps1Mat({ map: pixelTexture("#8a8f8a", { size: 32, noise: 5, line: "#727772", every: 3, seed: 202 }) }),
    lower: ps1Mat({ map: pixelTexture("#4a5a4e", { noise: 5, seed: 203 }) }),
    steel: ps1Mat({ map: pixelTexture("#9aa3a8", { noise: 4, seed: 204 }) }),
    tank: ps1Mat({ map: pixelTexture("#d8d4ca", { noise: 4, seed: 205 }) }),
    dark: ps1Mat({ color: "#2b2b35" }),
    rack: ps1Mat({ map: pixelTexture("#3a6a9a", { noise: 4, seed: 206 }) }),
    yellow: ps1Mat({ color: "#e0b040" }),
    red: ps1Mat({ color: "#c8402e" }),
    green: ps1Mat({ color: "#3a8a5a" }),
    blue: ps1Mat({ color: "#3a60c0" }),
    orange: ps1Mat({ color: "#d07a30" }),
    drum: ps1Mat({ map: pixelTexture("#2f6fb0", { noise: 5, line: "#24578a", every: 6, seed: 207 }) }),
    wood: ps1Mat({ map: pixelTexture("#8B7B66", { noise: 6, seed: 208 }) }),
    glass: ps1Mat({ color: "#9ac8d8", transparent: true, opacity: 0.3 }),
  };
  const sky = ps1Basic({ color: "#7a8ea8" });
  const panelLight = ps1Basic({ color: "#f2f0e6" });
  const gauge = ps1Basic({ color: "#E6E0D2" });
  const lime = ps1Basic({ color: "#39FF14" });
  const amber = ps1Basic({ color: "#ffb34a" });
  const yline = ps1Basic({ color: "#e0b040" });

  // The yellow walkway line joining the pedestals.
  const P = CHEM_PEDESTALS;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, z0] = P[i];
    const [x1, z1] = P[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    box(len, 0.02, 0.18, yline, (x0 + x1) / 2, 0.01, (z0 + z1) / 2 + 1.9, g, -Math.atan2(z1 - z0, x1 - x0));
  }
  // Walkway edges along the hall.
  for (const z of [5.5, 7.5]) box(40, 0.02, 0.12, yline, 0, 0.01, z, g);

  // Ceiling, with a skylight the column rises through, and side walls.
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), ps1Basic({ map: pixelTexture("#55595c", { size: 32, noise: 4, line: "#46494c", every: 4, seed: 209, repeat: 10 }) }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 8.2, 0);
  g.add(ceil);
  box(6, 0.05, 4, sky, 0, 8.15, -8, g);
  for (const s of [-1, 1]) {
    box(0.3, 1.2, 26, M.lower, s * 21.8, 0.6, 0, g);
    box(0.3, 7.0, 26, M.wall, s * 21.8, 4.7, 0, g);
  }
  // Roof trusses.
  for (const x of [-16, -8, 8, 16]) {
    box(0.25, 0.25, 26, M.rack, x, 7.9, 0, g);
  }

  // The back wall: corrugated steel above a dark green base.
  const BZ = -12;
  box(44, 1.2, 0.3, M.lower, 0, 0.6, BZ, g);
  box(44, 7.0, 0.3, M.wall, 0, 4.7, BZ, g);

  // The pipe rack: a blue steel frame along the back with coloured pipes on two levels.
  for (const x of [-18, -12, -6, 6, 12, 18]) {
    box(0.3, 5.6, 0.3, M.rack, x, 2.8, -9.5, g);
    box(0.3, 5.6, 0.3, M.rack, x, 2.8, -7.5, g);
    box(0.3, 0.3, 2.3, M.rack, x, 4.2, -8.5, g);
    box(0.3, 0.3, 2.3, M.rack, x, 5.5, -8.5, g);
  }
  const pipeMats = [M.green, M.yellow, M.blue, M.steel, M.red, M.orange];
  pipeMats.forEach((m, i) => {
    const y = i < 3 ? 4.45 : 5.75;
    const z = -9.1 + (i % 3) * 0.6;
    const p1 = cyl(0.17, 0.17, 15, 8, m, -12, y, z, g, "x");
    const p2 = cyl(0.17, 0.17, 15, 8, m, 12, y, z, g, "x");
    p1.userData.keep = p2.userData.keep = true;
  });
  // Flanges on the pipes, every few metres.
  for (const x of [-16, -10, -5, 5, 10, 16]) for (let i = 0; i < 6; i++) cyl(0.24, 0.24, 0.12, 8, M.steel, x, i < 3 ? 4.45 : 5.75, -9.1 + (i % 3) * 0.6, g, "x");

  // The tall column in the middle at the back, rising through the skylight, with a ladder and
  // platforms, fed by the pipe rack.
  cyl(1.0, 1.0, 9.0, 12, M.tank, 0, 4.5, -10.2, g);
  for (const y of [2.6, 5.2, 7.6]) {
    cyl(1.6, 1.6, 0.12, 12, M.steel, 0, y, -10.2, g);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      box(0.05, 0.9, 0.05, M.yellow, Math.cos(a) * 1.55, y + 0.45, -10.2 + Math.sin(a) * 1.55, g);
    }
  }
  for (let y = 0.3; y < 8; y += 0.35) box(0.5, 0.05, 0.05, M.steel, 1.15, y, -9.3, g);
  for (const s of [-1, 1]) box(0.05, 8, 0.05, M.steel, 1.15 + s * 0.25, 4, -9.3, g);
  cyl(0.15, 0.15, 3, 8, M.steel, -1.5, 6.6, -10.2, g, "x");

  // Two storage tanks on the left, with level gauges and a bund wall around them.
  for (const x of [-16.5, -12.5]) {
    cyl(1.6, 1.6, 4.6, 14, M.tank, x, 2.4, -6.8, g);
    cyl(1.6, 1.0, 0.5, 14, M.tank, x, 4.95, -6.8, g);
    box(0.12, 3.8, 0.05, M.dark, x + 1.0, 2.4, -5.25, g);
    box(0.14, 1.6, 0.06, lime, x + 1.0, 1.4, -5.22, g);
    cyl(0.16, 0.16, 1.2, 8, M.green, x, 0.6, -5.1, g, "z");
  }
  for (const [w, x, z, d] of [[9.6, -14.5, -4.6, 0.25], [9.6, -14.5, -9.0, 0.25]]) box(w, 0.6, d, M.lower, x, 0.3, z, g);
  box(0.25, 0.6, 4.4, M.lower, -19.3, 0.3, -6.8, g);
  box(0.25, 0.6, 4.4, M.lower, -9.7, 0.3, -6.8, g);

  // The control panel on the right: a wide console with gauges, lamps and a screen.
  box(5.6, 3.2, 0.8, M.steel, 12.5, 1.6, -11.2, g);
  box(5.0, 1.4, 0.05, M.dark, 12.5, 2.4, -10.78, g);
  for (let k = 0; k < 6; k++) {
    const x = 10.5 + k * 0.8;
    cyl(0.25, 0.25, 0.06, 12, gauge, x, 2.6, -10.72, g, "z");
    box(0.03, 0.2, 0.03, M.dark, x + 0.05, 2.66, -10.68, g).rotation.z = -0.6 + k * 0.3;
    box(0.12, 0.12, 0.05, k % 3 === 0 ? amber : lime, x, 2.0, -10.72, g);
  }
  box(1.8, 1.0, 0.05, ps1Basic({ color: "#1f4a6e" }), 12.5, 3.5, -10.76, g);
  box(1.5, 0.04, 0.03, lime, 12.5, 3.4, -10.72, g);
  box(5.6, 0.2, 1.4, M.steel, 12.5, 1.2, -10.4, g);

  // A fume hood on the right wall: a cabinet with a glass sash, lit inside.
  box(0.9, 1.0, 3.0, M.tank, 21.2, 0.5, -3, g);
  box(0.9, 1.6, 3.0, ps1Basic({ color: "#cfd8d4" }), 21.25, 1.8, -3, g);
  box(0.05, 1.0, 2.8, M.glass, 20.8, 1.9, -3, g).renderOrder = 1;
  box(0.9, 0.8, 3.0, M.tank, 21.2, 3.0, -3, g);
  cyl(0.3, 0.3, 4.2, 8, M.steel, 21.2, 5.5, -3, g);

  // An emergency shower and eyewash: a green post with a big shower head and a pull handle.
  cyl(0.07, 0.07, 3.0, 8, M.green, -20.5, 1.5, 0, g);
  cyl(0.45, 0.2, 0.25, 10, M.green, -20.5, 3.0, 0.45, g);
  box(0.07, 0.07, 0.5, M.green, -20.5, 3.0, 0.2, g);
  box(0.04, 0.9, 0.04, M.yellow, -20.5, 2.3, 0.55, g);
  box(0.8, 0.02, 0.8, M.green, -20.5, 0.01, 0.4, g);

  // Drums on a pallet (left front), and a small forklift (right front), for scale.
  box(2.0, 0.2, 1.4, M.wood, -15, 0.1, 2.5, g);
  for (const [dx, dz] of [[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]]) cyl(0.32, 0.32, 0.95, 10, M.drum, -15 + dx, 0.68, 2.5 + dz, g);
  box(1.2, 1.0, 2.0, M.yellow, 15, 0.7, 2.6, g);
  box(1.1, 0.08, 1.0, M.dark, 15, 2.1, 2.2, g);
  for (const s of [-1, 1]) box(0.06, 1.9, 0.06, M.dark, 15 + s * 0.5, 1.6, 1.8, g);
  for (const s of [-1, 1]) box(0.08, 2.4, 0.08, M.dark, 15 + s * 0.4, 1.2, 1.5, g);
  for (const s of [-1, 1]) box(0.12, 0.05, 1.1, M.steel, 15 + s * 0.3, 0.15, 0.95, g);
  for (const [dx, dz] of [[-0.6, 2.0], [0.6, 2.0], [-0.6, 3.2], [0.6, 3.2]]) cyl(0.25, 0.25, 0.2, 10, M.dark, 15 + dx, 0.25, dz, g, "x");

  // Hanging lights and real lights.
  for (const x of [-12, -4, 4, 12]) for (const z of [-6, 0]) {
    box(0.04, 1.2, 0.04, M.dark, x, 7.6, z, g);
    cyl(0.5, 0.2, 0.3, 10, M.dark, x, 6.9, z, g);
    cyl(0.45, 0.45, 0.03, 10, panelLight, x, 6.74, z, g);
  }
  for (const [x, z] of [[-8, -3], [0, -4], [8, -3]]) {
    const s = new THREE.SpotLight("#fff4e0", 42, 26, 0.9, 0.6, 1.2);
    s.position.set(x, 7.5, z);
    s.target.position.set(x * 0.6, 0, z + 6);
    g.add(s, s.target);
  }
  return g;
}
