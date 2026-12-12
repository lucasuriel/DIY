// The Space Port: a launch site at night, the home of the space projects. A concrete apron with
// grid lines and hazard stripes, a lattice launch tower with its gantry arm, two round fuel tanks,
// a hangar with lit windows, a tracking radar, floodlights, a crawler road and a sky of pixel stars
// with a crescent moon. Same PS1 style as the Workshop and the Civil Yard; no text or logos.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the five projects, in the Workshop's wide curve (x, z). */
export const SPACE_PEDESTALS = [[-6.4, -1.6], [-3.2, 0.1], [0, 0.7], [3.2, 0.1], [6.4, -1.6]];
export const SPACE_PED_SCALE = 1.4;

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
// A small repeatable random so the stars land in the same places every time.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function buildSpaceport() {
  const g = new THREE.Group();
  // Concrete apron: grey slabs with joints. A hair lower than the Civil Yard's dirt where they meet.
  const slab = pixelTexture("#3a3b42", { size: 32, noise: 7, line: "#2c2d33", every: 16, repeat: 18, seed: 61 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: slab }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  g.add(ground);

  const charcoal = ps1Mat({ color: "#2b2b35" });
  const dark = ps1Mat({ color: "#3A3834" });
  const steel = ps1Mat({ map: pixelTexture("#5a6068", { noise: 6, seed: 62 }) });
  const red = ps1Mat({ map: pixelTexture("#a8402e", { noise: 6, seed: 63 }) });
  const white = ps1Mat({ map: pixelTexture("#d8d4ca", { noise: 6, seed: 64 }) });
  const concrete = ps1Mat({ map: pixelTexture("#8f8a80", { noise: 8, seed: 65 }) });
  const hangarMat = ps1Mat({ map: pixelTexture("#6f7680", { size: 16, noise: 5, line: "#5a6068", every: 4, seed: 66 }) });
  const amber = ps1Mat({ color: "#ffb34a" });
  const lit = ps1Basic({ color: "#ffe9a8" });
  const blue = ps1Basic({ color: "#7fd8ff" });
  const bulb = ps1Basic({ color: "#fff2c8" });

  // A painted landing circle behind the pedestals.
  const circle = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.2, 24), amber);
  circle.rotation.x = -Math.PI / 2;
  circle.position.set(0, 0.006, -3.6);
  g.add(circle);

  // Crawler road: two pale gravel lanes from the front to the launch tower at the back.
  for (const x of [11.2, 13.8]) box(1.6, 0.02, 22, ps1Mat({ map: pixelTexture("#8a857a", { noise: 10, seed: 67 }) }), x, 0.008, -3, g);

  // Launch tower at the back right: a tall red lattice, a gantry arm, a lightning mast and a pad.
  const lt = new THREE.Group();
  lt.position.set(12.5, 0, -9.5);
  g.add(lt);
  box(6, 0.8, 6, concrete, 0, 0.4, 0, lt);
  const H = 16;
  const W = 0.9;
  for (const [x, z] of [[-W, -W], [W, -W], [W, W], [-W, W]]) box(0.16, H, 0.16, red, x, 0.8 + H / 2, z, lt);
  for (let y = 0.8; y < H; y += 1.6) {
    for (const z of [-W, W]) rod([-W, y, z], [W, y + 1.6, z], 0.08, red, lt);
    for (const x of [-W, W]) rod([x, y, -W], [x, y + 1.6, W], 0.08, red, lt);
    box(2 * W + 0.1, 0.1, 2 * W + 0.1, steel, 0, y + 1.6, 0, lt);
  }
  box(4.2, 0.18, 0.6, steel, -2.6, 12.6, 0, lt); // gantry arm reaching to where a rocket would stand
  box(0.5, 0.3, 0.5, dark, -4.6, 12.4, 0, lt);
  box(0.12, 4, 0.12, steel, 0, 0.8 + H + 2, 0, lt); // lightning mast
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), ps1Basic({ color: "#ff4a2a" }));
  beacon.position.set(0, 0.8 + H + 4.1, 0);
  lt.add(beacon);
  // A small rocket stands at the tower, white with a red band, ready for launch.
  const rk = new THREE.Group();
  rk.position.set(-6.2, 0.8, 0);
  lt.add(rk);
  cyl(0.55, 0.55, 11, 10, white, 0, 6.2, 0, rk);
  cyl(0.56, 0.56, 0.5, 10, red, 0, 9.5, 0, rk);
  cyl(0.01, 0.55, 2.2, 10, white, 0, 12.8, 0, rk);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const f = box(0.08, 1.2, 0.8, red, Math.cos(a) * 0.6, 1.2, Math.sin(a) * 0.6, rk);
    f.rotation.y = -a;
  }
  cyl(0.3, 0.45, 0.6, 8, dark, 0, 0.45, 0, rk);

  // Two round fuel tanks on legs at the back left, joined by a pipe.
  for (const [x, z, r] of [[-14, -8, 1.8], [-10, -9, 1.5]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 7), white);
    s.position.set(x, r + 1.4, z);
    g.add(s);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      rod([x + Math.cos(a) * r * 0.7, 0, z + Math.sin(a) * r * 0.7], [x + Math.cos(a) * r * 0.6, r + 1.2, z + Math.sin(a) * r * 0.6], 0.14, steel, g);
    }
    cyl(0.5, 0.5, 0.3, 8, red, x, r * 2 + 1.5, z, g);
  }
  rod([-14, 1.0, -8], [-10, 1.0, -9], 0.22, steel, g);
  rod([-10, 1.0, -9], [-3, 0.4, -9], 0.22, steel, g);

  // Hangar at the back middle: a long low building with a big closed door and lit windows.
  box(12, 5, 4, hangarMat, -2, 2.5, -11.5, g);
  box(12.3, 0.25, 4.3, charcoal, -2, 5.1, -11.5, g);
  box(5, 4.2, 0.06, steel, -4, 2.1, -9.47, g);
  for (let y = 0.5; y < 4.2; y += 0.6) box(5, 0.04, 0.08, charcoal, -4, y, -9.42, g);
  for (const x of [1.0, 2.5, 4.0]) box(1.0, 0.7, 0.05, lit, x, 3.4, -9.47, g);
  box(0.9, 2.0, 0.05, dark, 2.5, 1.0, -9.47, g);
  // Mission control screens glow blue through one window.
  box(1.0, 0.7, 0.05, blue, 0.0, 1.8, -9.47, g);

  // Tracking radar on a short mast, front left.
  const rd = new THREE.Group();
  rd.position.set(-16, 0, 1);
  g.add(rd);
  box(1.6, 0.4, 1.6, concrete, 0, 0.2, 0, rd);
  cyl(0.18, 0.26, 3.2, 6, steel, 0, 2.0, 0, rd);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 5, 0, Math.PI * 2, 0, 0.9), white);
  dish.material.side = THREE.DoubleSide;
  dish.rotation.x = Math.PI * 0.62;
  dish.position.set(0, 3.8, 0.2);
  rd.add(dish);
  rod([0, 3.8, 0.2], [0, 4.5, 1.35], 0.05, steel, rd);

  // Floodlights: tall poles with lamp heads; real light comes from spot lights aimed at the apron.
  for (const [x, z] of [[-11, -5], [0, -7.8], [9, -5]]) {
    cyl(0.08, 0.12, 6.5, 6, steel, x, 3.25, z, g);
    const head = box(1.4, 0.5, 0.3, dark, x, 6.4, z + 0.15, g);
    head.rotation.x = -0.4;
    for (const dx of [-0.4, 0, 0.4]) {
      const b = box(0.3, 0.25, 0.05, bulb, x + dx, 6.35, z + 0.33, g);
      b.rotation.x = -0.4;
    }
    const s = new THREE.SpotLight("#dfe8ff", 38, 26, 0.75, 0.6, 1.3);
    s.position.set(x, 6.4, z + 0.3);
    s.target.position.set(x * 0.4, 0, z + 9);
    g.add(s, s.target);
  }

  // Low blast walls and equipment carts along the sides.
  for (const [x, z, r] of [[-15.5, 4.5, 0.2], [15.5, 4.5, -0.2]]) {
    const b = box(2.4, 0.9, 0.6, concrete, x, 0.45, z, g, r);
    for (const dx of [-0.8, 0, 0.8]) {
      const s = box(0.3, 0.2, 0.62, amber, 0, 0.18, 0, b);
      s.position.x = dx;
    }
  }
  for (const [x, z] of [[-11.5, 2.2], [10.8, 2.0]]) {
    box(1.6, 0.6, 0.9, white, x, 0.55, z, g);
    for (const dx of [-0.6, 0.6]) for (const dz of [-0.35, 0.35]) cyl(0.18, 0.18, 0.12, 8, charcoal, x + dx, 0.18, z + dz, g).rotation.x = Math.PI / 2;
    box(0.6, 0.5, 0.5, red, x - 0.3, 1.1, z, g);
  }

  // The sky: pixel stars on a far dome behind the site, and a crescent moon.
  const rand = rng(7);
  const starMat = ps1Basic({ color: "#E6E0D2" });
  const dimMat = ps1Basic({ color: "#7E766C" });
  for (let i = 0; i < 140; i++) {
    const a = -1.25 + rand() * 2.5; // across the back
    const h = 7 + rand() * 18;
    const r = 30;
    const s = 0.12 + rand() * 0.16;
    box(s, s, s, rand() < 0.3 ? dimMat : starMat, Math.sin(a) * r, h, -Math.cos(a) * r * 0.75 - 4, g);
  }
  const moon = new THREE.Group();
  moon.position.set(-9, 19, -26);
  g.add(moon);
  const mm = new THREE.Mesh(new THREE.CircleGeometry(1.6, 12), ps1Basic({ color: "#fff1c8" }));
  moon.add(mm);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(1.45, 12), ps1Basic({ color: "#0c0c11" }));
  shade.position.set(0.75, 0.35, 0.01);
  moon.add(shade);
  return g;
}
