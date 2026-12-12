// The Civil Yard: an evening construction site, the home of the structures. Dirt ground with grid
// lines, a site fence, work lights, a small tower crane, barriers, stacked materials and a site
// cabin, in the workshop's PS1 style. No text or logos anywhere.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the seven structures, in a wide curve (x, z), like the workshop's. */
export const YARD_PEDESTALS = [[-8.4, -4.0], [-5.7, -1.7], [-2.9, -0.3], [0, 0.3], [2.9, -0.3], [5.7, -1.7], [8.4, -4.0]];
export const YARD_PED_SCALE = 1.2;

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
function rod(a, b, r, mat, parent) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.BoxGeometry(r, A.distanceTo(B), r), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  parent.add(m);
  return m;
}

export function buildYard() {
  const g = new THREE.Group();
  const dirt = pixelTexture("#2e2720", { size: 32, noise: 9, line: "#3a3128", every: 16, repeat: 18, seed: 41 });
  // Wide enough to meet the workshop floor, a hair lower so the two never flicker where they touch.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: dirt }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  g.add(ground);

  const charcoal = ps1Mat({ color: "#2b2b35" });
  const dark = ps1Mat({ color: "#3A3834" });
  const warm = ps1Mat({ map: pixelTexture("#7E766C", { noise: 8, seed: 42 }) });
  const light = ps1Mat({ map: pixelTexture("#B3AA9D", { noise: 7, seed: 43 }) });
  const concrete = ps1Mat({ map: pixelTexture("#8f8a80", { noise: 8, seed: 44 }) });
  const amber = ps1Mat({ color: "#ffb34a" });
  const crane = ps1Mat({ map: pixelTexture("#c9a227", { noise: 8, seed: 45 }) });
  const brick = ps1Mat({ map: pixelTexture("#7a3b2c", { size: 16, noise: 8, line: "#5a2a20", every: 4, seed: 46 }) });
  const wood = ps1Mat({ map: pixelTexture("#8B6B4A", { noise: 8, seed: 47 }) });
  const sand = ps1Mat({ map: pixelTexture("#a8895a", { noise: 10, seed: 48 }) });
  const steel = ps1Mat({ map: pixelTexture("#5a6068", { noise: 6, seed: 49 }) });
  const bulb = ps1Basic({ color: "#fff2c8" });

  // Site fence along the back: posts and mesh panels.
  const mesh = pixelTexture("#3a3f4a", { size: 16, noise: 4, line: "#5a6068", every: 4, seed: 50 });
  mesh.repeat.set(3, 1);
  const fenceMat = ps1Mat({ map: mesh, transparent: true, opacity: 0.85 });
  for (let x = -18; x <= 18; x += 3) {
    box(0.12, 2.4, 0.12, charcoal, x, 1.2, -10, g);
    if (x < 18) box(3, 2.1, 0.04, fenceMat, x + 1.5, 1.15, -10, g);
  }

  // Work lights: tall poles with lamp heads; real light comes from spot lights aimed at the yard.
  for (const [x, z] of [[-12, -6], [0, -8.5], [12, -6]]) {
    cyl(0.08, 0.12, 6.5, 6, steel, x, 3.25, z, g);
    const head = box(1.4, 0.5, 0.3, dark, x, 6.4, z + 0.15, g);
    head.rotation.x = -0.4;
    for (const dx of [-0.4, 0, 0.4]) {
      const b = box(0.3, 0.25, 0.05, bulb, x + dx, 6.35, z + 0.33, g);
      b.rotation.x = -0.4;
    }
    const s = new THREE.SpotLight("#ffe7b0", 40, 26, 0.75, 0.6, 1.3);
    s.position.set(x, 6.4, z + 0.3);
    s.target.position.set(x * 0.4, 0, z + 9);
    g.add(s, s.target);
  }

  // A small tower crane at the back right: lattice mast, jib, counter-jib, cab and hook.
  const cr = new THREE.Group();
  cr.position.set(13, 0, -7.5);
  g.add(cr);
  box(2.4, 0.6, 2.4, concrete, 0, 0.3, 0, cr);
  const H = 12;
  for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) box(0.1, H, 0.1, crane, x, 0.6 + H / 2, z, cr);
  for (let y = 0.6; y < H; y += 1.2) {
    rod([-0.45, y, 0.45], [0.45, y + 1.2, 0.45], 0.06, crane, cr);
    rod([-0.45, y, -0.45], [0.45, y + 1.2, -0.45], 0.06, crane, cr);
    rod([0.45, y, -0.45], [0.45, y + 1.2, 0.45], 0.06, crane, cr);
    rod([-0.45, y, 0.45], [-0.45, y + 1.2, -0.45], 0.06, crane, cr);
  }
  const top = 0.6 + H;
  box(1.1, 0.9, 1.1, dark, 0.4, top + 0.45, 0.5, cr);
  box(0.6, 0.5, 0.05, ps1Basic({ color: "#ffe9a8" }), 0.4, top + 0.55, 1.06, cr);
  for (const z of [-0.35, 0.35]) {
    box(10, 0.1, 0.1, crane, -4.5, top + 1.1, z, cr);
    rod([-9.5, top + 1.1, z], [0, top + 2.6, z], 0.07, crane, cr);
    box(3.5, 0.1, 0.1, crane, 1.75, top + 1.1, z, cr);
  }
  for (let x = -9; x < 0; x += 1) rod([x, top + 1.1, -0.35], [x + 1, top + 1.1, 0.35], 0.05, crane, cr);
  rod([0, top + 0.9, 0], [0, top + 2.8, 0], 0.12, crane, cr);
  box(1.2, 0.9, 1.0, concrete, 3.0, top + 0.7, 0, cr);
  rod([-6.5, top + 1.05, 0], [-6.5, 4.2, 0], 0.03, charcoal, cr);
  box(0.35, 0.3, 0.35, amber, -6.5, 4.05, 0, cr);
  const warn = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), ps1Basic({ color: "#ff4a2a" }));
  warn.position.set(0, top + 2.95, 0);
  cr.add(warn);

  // Site cabin at the back left.
  box(5, 2.6, 2.4, warm, -13, 1.4, -7.4, g);
  box(5.2, 0.15, 2.6, charcoal, -13, 2.78, -7.4, g);
  box(1.2, 0.8, 0.05, ps1Basic({ color: "#ffd27a" }), -14.2, 1.7, -6.18, g);
  box(1.2, 0.8, 0.05, ps1Basic({ color: "#ffd27a" }), -12.4, 1.7, -6.18, g);
  box(0.9, 2.0, 0.05, dark, -10.9, 1.1, -6.18, g);
  for (const x of [-15, -11]) box(0.3, 0.12, 2.4, concrete, x, 0.06, -7.4, g);

  // Barriers: low concrete blocks with amber stripes, in a line along the front.
  for (const [x, z, r] of [[-15.5, 4.5, 0.2], [-13, 5.0, 0.05], [13, 5.0, -0.05], [15.5, 4.5, -0.2]]) {
    const b = box(2.2, 0.75, 0.55, concrete, x, 0.38, z, g, r);
    for (const dx of [-0.7, 0, 0.7]) {
      const s = box(0.3, 0.2, 0.57, amber, 0, 0.12, 0, b);
      s.position.x = dx;
    }
  }
  // Traffic cones.
  for (const [x, z] of [[-10.5, 2.8], [10.5, 2.8], [-11.2, 1.4], [11.2, 1.4]]) {
    cyl(0.03, 0.3, 0.75, 6, amber, x, 0.38, z, g);
    box(0.6, 0.06, 0.6, charcoal, x, 0.03, z, g);
  }

  // Stacked materials: a brick pallet, steel beams, concrete pipes, timber, a sand pile, cement bags.
  box(1.4, 0.15, 1.1, wood, -9.5, 0.08, -5.4, g);
  box(1.3, 0.9, 1.0, brick, -9.5, 0.6, -5.4, g);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) box(4.5, 0.28, 0.22, steel, 8.5, 0.14 + i * 0.28, -5.2 + j * 0.3 + i * 0.15, g);
  for (const [x, y, z] of [[-16, 0.6, -2.5], [-14.7, 0.6, -2.5], [-15.35, 1.72, -2.5]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 8, 1, true), concrete);
    p.material.side = THREE.DoubleSide;
    p.rotation.x = Math.PI / 2;
    p.position.set(x, y, z);
    g.add(p);
  }
  for (let i = 0; i < 4; i++) box(3.6, 0.18, 0.35, wood, 15.5, 0.09 + i * 0.18, -2.2 + (i % 2) * 0.1, g, 0.1);
  const pile = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.4, 7), sand);
  pile.position.set(16.5, 0.7, -4.8);
  g.add(pile);
  for (let i = 0; i < 6; i++) box(0.7, 0.2, 0.45, light, -6.5 + (i % 3) * 0.72, 0.1 + Math.floor(i / 3) * 0.2, -7.2, g);
  return g;
}
