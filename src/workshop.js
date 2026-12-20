// The low-poly workshop: floor, walls, benches, shelves and lamps, plus pedestals and the stage.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

export const LIME = "#39FF14";

function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function cyl(rt, rb, h, seg, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function buildWorkshop() {
  const g = new THREE.Group();
  const floorTex = pixelTexture("#1A1A22", { size: 32, noise: 6, line: "#2a2a36", every: 16, repeat: 14, seed: 2 });
  const wallTex = pixelTexture("#23232d", { size: 32, noise: 5, line: "#1a1a22", every: 16, repeat: 1, seed: 3 });
  wallTex.repeat.set(12, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), ps1Mat({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  g.add(floor);

  const wallMat = ps1Mat({ map: wallTex });
  box(36, 9, 0.4, wallMat, 0, 4.5, -9, g);
  // The side walls are one-way panels facing into the room: they look the same from inside, and
  // the camera can glide out through them to the next world.
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(13 * side, 4.5, 2);
    pivot.rotation.y = -0.18 * side;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), wallMat);
    panel.position.x = -0.2 * side;
    panel.rotation.y = (-Math.PI / 2) * side;
    pivot.add(panel);
    g.add(pivot);
  }

  const charcoal = ps1Mat({ color: "#2b2b35" });
  const warm = ps1Mat({ map: pixelTexture("#7E766C", { noise: 8, seed: 4 }) });
  const light = ps1Mat({ map: pixelTexture("#B3AA9D", { noise: 7, seed: 5 }) });
  const white = ps1Mat({ map: pixelTexture("#E6E0D2", { noise: 6, seed: 6 }) });
  const dark = ps1Mat({ color: "#3A3834" });

  // Pegboard with tool silhouettes on the back wall.
  const peg = box(7, 3, 0.1, ps1Mat({ map: pixelTexture("#4a4438", { size: 16, noise: 4, line: "#2e2a24", every: 4, repeat: 1, seed: 7 }) }), -6, 4.2, -8.75, g);
  peg.material.map.repeat.set(7, 3);
  box(0.12, 1.2, 0.06, light, -8.6, 4.4, -8.65, g); // screwdriver
  box(0.4, 0.12, 0.06, dark, -8.6, 5.0, -8.65, g);
  box(0.14, 1.4, 0.06, warm, -7.4, 4.3, -8.65, g); // wrench
  box(0.5, 0.2, 0.06, warm, -7.4, 5.0, -8.65, g);
  box(0.16, 1.1, 0.06, dark, -6.2, 4.2, -8.65, g); // hammer
  box(0.7, 0.3, 0.06, light, -6.2, 4.8, -8.65, g);
  box(1.4, 0.12, 0.06, light, -4.5, 4.9, -8.65, g); // saw
  box(1.2, 0.5, 0.06, white, -4.6, 4.5, -8.65, g);
  box(0.4, 0.4, 0.06, ps1Mat({ color: "#8a2a1a" }), -3.4, 3.6, -8.65, g);

  // Workbench under the pegboard.
  box(7.5, 0.25, 1.6, warm, -6, 1.6, -7.8, g);
  for (const x of [-9.5, -2.5]) for (const z of [-8.4, -7.2]) box(0.2, 1.5, 0.2, charcoal, x, 0.75, z, g);
  box(0.8, 0.5, 0.6, dark, -8.5, 2.0, -7.7, g); // vice
  box(0.5, 0.3, 0.9, light, -8.5, 2.35, -7.7, g);
  box(1.2, 0.4, 0.8, ps1Mat({ color: "#5a1f18" }), -4, 1.93, -7.7, g); // toolbox
  box(1.0, 0.12, 0.6, white, -6.2, 1.79, -7.8, g); // plans

  // Shelves with crates on the right.
  for (const y of [1.2, 2.6, 4.0]) box(5, 0.15, 1.2, charcoal, 6.5, y, -8.2, g);
  for (const x of [4.3, 8.7]) box(0.15, 4.6, 1.2, charcoal, x, 2.3, -8.2, g);
  const crates = [[5, 1.6, warm], [6.3, 1.55, light], [8, 1.7, dark], [5.5, 3.0, white], [7.4, 3.05, warm], [6.2, 4.4, light]];
  for (const [x, y, m] of crates) box(0.9 + (x % 1) * 0.3, 0.7, 0.9, m, x, y, -8.2, g);

  // Scrap pile and a drum in the corners.
  cyl(0.6, 0.6, 1.4, 8, ps1Mat({ color: "#4b5a3a" }), 10.5, 0.7, -5.5, g);
  cyl(0.55, 0.55, 1.2, 8, dark, -10.6, 0.6, -5, g);
  box(1.2, 0.3, 0.8, light, -10.4, 1.35, -5, g);
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.2, 4, 8), ps1Mat({ color: "#16161c" }));
  tire.position.set(10.4, 1.5, -5.5);
  tire.rotation.x = Math.PI / 2;
  g.add(tire);

  // Hanging lamps (emissive bulbs; the real light comes from the rig below).
  const bulb = ps1Basic({ color: "#fff2c8" });
  for (const x of [-6, 0, 6]) {
    cyl(0.02, 0.02, 2.4, 4, charcoal, x, 7.6, -1, g);
    cyl(0.25, 0.9, 0.6, 6, dark, x, 6.2, -1, g);
    const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), bulb);
    b.position.set(x, 5.85, -1);
    g.add(b);
  }
  return g;
}

export function buildLights() {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight("#9aa3c0", "#2a2630", 1.4));
  const key = new THREE.DirectionalLight("#ffe2b8", 2.2);
  key.position.set(3, 10, 6);
  g.add(key);
  const fill = new THREE.DirectionalLight("#8fa0ff", 0.6);
  fill.position.set(-6, 4, -2);
  g.add(fill);
  return g;
}

/** A hexagonal pedestal with a glowing lime ring. */
export function makePedestal() {
  const g = new THREE.Group();
  cyl(0.95, 1.1, 0.7, 6, ps1Mat({ map: pixelTexture("#24242e", { noise: 6, seed: 9 }) }), 0, 0.35, 0, g);
  cyl(1.0, 1.0, 0.12, 6, ps1Mat({ map: pixelTexture("#7E766C", { noise: 8, seed: 10 }) }), 0, 0.76, 0, g);
  const ringMat = ps1Basic({ color: LIME });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.05, 3, 6), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.rotation.z = Math.PI / 6;
  ring.position.y = 0.72;
  g.add(ring);
  const glow = new THREE.PointLight(LIME, 2, 4.5, 1.5);
  glow.position.y = 1.4;
  g.add(glow);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3.2, 6), new THREE.MeshBasicNodeMaterial());
  hit.position.y = 1.6;
  hit.visible = false;
  g.add(hit);
  g.userData = { ring, glow, hit };
  return g;
}

/** A tarp-covered crate for a machine not built yet. */
export function makeCrate() {
  const g = new THREE.Group();
  const crate = ps1Mat({ map: pixelTexture("#5c4a34", { size: 16, noise: 6, line: "#3b2f22", every: 8, seed: 11 }) });
  box(1.1, 1.0, 1.1, crate, 0, 0.5, 0, g);
  const tarp = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.8, 5), ps1Mat({ color: "#3a3f4a" }));
  tarp.position.y = 1.3;
  g.add(tarp);
  return g;
}

/** The machine screen's turntable. */
export function makeStage() {
  const g = new THREE.Group();
  g.name = "stage";
  cyl(3.6, 3.8, 0.25, 24, ps1Mat({ map: pixelTexture("#22222b", { noise: 5, line: "#2f2f3a", every: 8, seed: 12 }) }), 0, 0.12, 0, g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.05, 4, 24), ps1Basic({ color: LIME }));
  ring.rotation.x = Math.PI / 2;
  ring.rotation.z = Math.PI / 8;
  ring.position.y = 0.26;
  g.add(ring);
  // A long machine (a runway, a bridge) gets a wider circle.
  const base = g.children[0];
  g.userData.setRadius = (R) => {
    base.scale.set(R / 3.6, 1, R / 3.6);
    ring.scale.set(R / 3.6, R / 3.6, 1);
  };
  return g;
}
