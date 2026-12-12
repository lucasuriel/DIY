// The Med Lab: a hospital engineering lab at night, the home of the biomedical machines. A tiled
// floor, a back wall of glass-fronted rooms (a ward with beds behind curtains, a scanner room and a
// workshop bench where engineers test equipment), ceiling light panels, an anatomy chart of the
// heart, lungs and kidneys on the wall, oxygen outlets, cabinets and a crash cart. A teal line on
// the floor joins the five pedestals, like the coloured guide lines in a hospital corridor.
// Same PS1 style as the other worlds; no text, logos or protected emblems.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the five projects (x, z), in the same arc as the Space Port. */
export const MED_PEDESTALS = [[-6.4, -1.6], [-3.2, 0.1], [0, 0.7], [3.2, 0.1], [6.4, -1.6]];
export const MED_PED_SCALE = 1.4;

function box(w, h, d, mat, x, y, z, parent, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  parent.add(m);
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** A hospital bed with a mattress, pillow, rails and a blanket. */
function bed(parent, x, z, M) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  box(1.1, 0.1, 2.2, M.steel, 0, 0.6, 0, g);
  for (const [dx, dz] of [[-0.5, -1.0], [0.5, -1.0], [-0.5, 1.0], [0.5, 1.0]]) box(0.06, 0.6, 0.06, M.steel, dx, 0.3, dz, g);
  box(1.0, 0.18, 2.1, M.sheet, 0, 0.74, 0, g);
  box(0.7, 0.14, 0.35, M.sheet, 0, 0.9, -0.82, g);
  box(1.02, 0.06, 1.2, M.blanket, 0, 0.86, 0.35, g);
  box(1.1, 0.6, 0.06, M.steel, 0, 1.0, -1.1, g);
  for (const s of [-1, 1]) box(0.04, 0.22, 0.9, M.steel, s * 0.56, 0.95, 0.2, g);
  return g;
}

export function buildMedLab() {
  const g = new THREE.Group();
  const tiles = pixelTexture("#c9c6bd", { size: 32, noise: 5, line: "#9e9a90", every: 8, seed: 101, repeat: 24 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: tiles }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  g.add(floor);

  const M = {
    wall: ps1Mat({ map: pixelTexture("#d8d4ca", { noise: 5, seed: 102 }) }),
    lower: ps1Mat({ map: pixelTexture("#4f8a8a", { noise: 5, seed: 103 }) }),
    steel: ps1Mat({ map: pixelTexture("#9aa3a8", { noise: 4, seed: 104 }) }),
    dark: ps1Mat({ color: "#2b2b35" }),
    glass: ps1Mat({ color: "#7fb8c8", transparent: true, opacity: 0.25 }),
    sheet: ps1Mat({ color: "#E6E0D2" }),
    blanket: ps1Mat({ map: pixelTexture("#5a8aa8", { noise: 4, seed: 105 }) }),
    curtain: ps1Mat({ map: pixelTexture("#7aa8a0", { size: 16, noise: 4, line: "#5f8a84", every: 2, seed: 106 }) }),
    cabinet: ps1Mat({ map: pixelTexture("#B3AA9D", { noise: 5, seed: 107 }) }),
    wood: ps1Mat({ map: pixelTexture("#8B7B66", { noise: 6, seed: 108 }) }),
    red: ps1Mat({ color: "#c8402e" }),
    green: ps1Mat({ color: "#3a8a5a" }),
    oxygen: ps1Mat({ color: "#E6E0D2" }),
  };
  const panel = ps1Basic({ color: "#f2f0e6" });
  const screen = ps1Basic({ color: "#1f4a6e" });
  const lime = ps1Basic({ color: "#39FF14" });
  const teal = ps1Basic({ color: "#3ab8a8" });

  // The teal guide line joining the pedestals, from the first to the last.
  const P = MED_PEDESTALS;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, z0] = P[i];
    const [x1, z1] = P[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    box(len, 0.02, 0.18, teal, (x0 + x1) / 2, 0.01, (z0 + z1) / 2 + 1.9, g, -Math.atan2(z1 - z0, x1 - x0));
  }

  // The room itself: a ceiling and side walls, so it feels indoors.
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), ps1Basic({ map: pixelTexture("#6a6c6c", { size: 32, noise: 4, line: "#5a5c5c", every: 8, seed: 109, repeat: 10 }) }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 7.2, 0);
  g.add(ceil);
  for (const s of [-1, 1]) {
    box(0.3, 1.2, 26, M.lower, s * 21.8, 0.6, 0, g);
    box(0.3, 6.0, 26, M.wall, s * 21.8, 4.2, 0, g);
  }

  // The back wall: teal below, pale above, with three glass-fronted rooms.
  const BZ = -12;
  box(44, 1.2, 0.3, M.lower, 0, 0.6, BZ, g);
  box(44, 6.0, 0.3, M.wall, 0, 4.2, BZ, g);
  for (const [x, w] of [[-11, 7], [0, 7], [11, 7]]) {
    box(w, 3.2, 0.05, M.glass, x, 2.6, BZ + 0.2, g).renderOrder = 1;
    box(w + 0.2, 0.15, 0.15, M.steel, x, 4.25, BZ + 0.2, g);
    box(w + 0.2, 0.15, 0.15, M.steel, x, 1.0, BZ + 0.2, g);
    for (const dx of [-w / 2, 0, w / 2]) box(0.12, 3.3, 0.12, M.steel, x + dx, 2.6, BZ + 0.2, g);
  }
  // Behind the left glass: the ward, beds and a curtain.
  const room = new THREE.Group();
  room.position.z = BZ - 3;
  g.add(room);
  box(40, 0.02, 6, M.sheet, 0, 0.0, 0, room);
  // The rooms are lit inside: a bright back wall and ceiling glow seen through the glass.
  box(40, 6, 0.1, ps1Basic({ color: "#cfd8d4" }), 0, 3, -3, room);
  for (const x of [-11, 0, 11]) box(5, 0.05, 2, ps1Basic({ color: "#f2f0e6" }), x, 4.5, -1, room);
  for (const x of [-14.6, -7.4, -3.6, 3.6, 7.4, 14.6]) box(0.2, 4.6, 6, M.wall, x, 2.3, 0, room);
  for (const x of [-13.5, -9]) bed(room, x, 0.4, M);
  box(0.05, 2.6, 3.4, M.curtain, -11.2, 1.6, 0.4, room);
  box(0.6, 0.5, 0.2, screen, -13.5, 2.0, -1.9, room);
  // The middle room: a scanner ring and its table.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.45, 8, 16), M.sheet);
  ring.position.set(0, 1.8, -0.6);
  room.add(ring);
  box(0.8, 0.7, 3.2, M.sheet, 0, 0.7, 0.8, room);
  box(0.6, 0.1, 3.4, M.blanket, 0, 1.1, 0.8, room);
  // The right room: the engineering bench with test gear.
  box(5, 0.1, 1.2, M.wood, 11, 1.0, -0.6, room);
  for (const x of [8.8, 13.2]) box(0.1, 1.0, 1.0, M.steel, x, 0.5, -0.6, room);
  box(0.8, 0.5, 0.5, M.dark, 9.6, 1.3, -0.8, room);
  box(0.6, 0.3, 0.02, screen, 9.6, 1.35, -0.54, room);
  box(1.2, 0.4, 0.6, M.cabinet, 11.4, 1.25, -0.7, room);
  box(0.5, 0.7, 0.4, M.steel, 12.8, 1.4, -0.7, room);

  // On the wall: an anatomy chart (heart, lungs, kidneys as simple shapes) and a clock.
  box(2.6, 3.2, 0.05, M.sheet, 17.5, 3.6, BZ + 0.18, g);
  for (const s of [-1, 1]) box(0.6, 1.1, 0.04, ps1Basic({ color: "#c88a9a" }), 17.5 + s * 0.45, 4.3, BZ + 0.22, g); // lungs
  box(0.4, 0.45, 0.04, ps1Basic({ color: "#c8402e" }), 17.5, 3.9, BZ + 0.23, g); // heart
  for (const s of [-1, 1]) box(0.25, 0.45, 0.04, ps1Basic({ color: "#8a4a3a" }), 17.5 + s * 0.4, 2.8, BZ + 0.22, g); // kidneys
  cyl(0.45, 0.45, 0.06, 16, M.sheet, -17.5, 4.6, BZ + 0.2, g).rotation.x = Math.PI / 2;
  box(0.04, 0.35, 0.03, M.dark, -17.5, 4.72, BZ + 0.25, g);
  box(0.25, 0.04, 0.03, M.dark, -17.4, 4.6, BZ + 0.25, g);

  // Along the wall: oxygen outlets (white) and suction (dark) with green signs, cabinets, a crash
  // cart with a red top, and a sink.
  for (const x of [-15, -5, 5, 15]) {
    box(0.5, 0.25, 0.06, M.oxygen, x, 1.6, BZ + 0.2, g);
    box(0.2, 0.15, 0.06, M.green, x - 0.1, 1.95, BZ + 0.2, g);
    box(0.25, 0.25, 0.06, M.dark, x + 0.4, 1.6, BZ + 0.2, g);
  }
  for (const x of [-19, -6.5, 6.5]) {
    box(2.2, 2.2, 0.7, M.cabinet, x, 1.1, BZ + 0.55, g);
    for (const dx of [-0.55, 0.55]) box(1.0, 2.0, 0.02, M.wall, x + dx, 1.1, BZ + 0.91, g);
  }
  box(1.0, 1.1, 0.7, M.red, 20, 0.6, -6, g);
  box(1.05, 0.08, 0.75, M.dark, 20, 1.18, -6, g);
  for (let k = 0; k < 4; k++) box(0.95, 0.03, 0.02, M.dark, 20, 0.3 + k * 0.22, -5.64, g);
  box(1.6, 0.9, 0.6, M.steel, -20, 0.45, -6, g);
  cyl(0.04, 0.04, 0.5, 6, M.steel, -20, 1.15, -6.1, g);

  // Ceiling light panels, and real lights.
  for (const x of [-12, 0, 12]) for (const z of [-8, -2]) box(3, 0.08, 1.2, panel, x, 7.0, z, g);
  for (const [x, z] of [[-8, -3], [0, -4], [8, -3]]) {
    const s = new THREE.SpotLight("#f4f8ff", 40, 24, 0.9, 0.6, 1.2);
    s.position.set(x, 7, z);
    s.target.position.set(x * 0.6, 0, z + 6);
    g.add(s, s.target);
  }

  // A patient monitor on a stand near the front left, and a small trolley right, for scale.
  cyl(0.05, 0.05, 1.5, 6, M.steel, -14, 0.75, 2, g);
  box(0.8, 0.55, 0.15, M.dark, -14, 1.7, 2, g);
  box(0.65, 0.4, 0.02, screen, -14, 1.7, 2.08, g);
  box(0.5, 0.04, 0.02, lime, -14, 1.75, 2.1, g);
  box(1.2, 0.06, 0.7, M.steel, 14, 0.9, 2, g);
  box(1.2, 0.06, 0.7, M.steel, 14, 0.4, 2, g);
  for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) box(0.05, 0.9, 0.05, M.steel, 14 + dx, 0.45, 2 + dz, g);
  box(0.4, 0.2, 0.3, M.sheet, 13.8, 1.03, 2, g);
  return g;
}
