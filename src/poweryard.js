// The Power Yard: an electrical yard at night, the home of the power machines. Gravel ground with a
// lit cable trench that runs from pedestal to pedestal in the order power really flows (make it,
// move it, store it, use it), a substation of insulators and busbars behind a fence, a line of big
// pylons carrying wires across the back, a power station with a cooling tower and chimney on the
// horizon, distant wind turbines, rows of solar panels, warning signs and floodlights. Same PS1
// style as the other worlds; no text or logos.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";

/** Pedestal spots for the seven machines, in the same wide curve as the Civil Yard (x, z). */
export const POWER_PEDESTALS = [[-8.4, -4.0], [-5.7, -1.7], [-2.9, -0.3], [0, 0.3], [2.9, -0.3], [5.7, -1.7], [8.4, -4.0]];
export const POWER_PED_SCALE = 1.2;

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
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
// A sagging wire between two points, as a few straight pieces.
function wire(a, b, sag, mat, parent, n = 6) {
  const p = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k];
  for (let i = 0; i < n; i++) rod(p(i / n), p((i + 1) / n), 0.04, mat, parent);
}

/** A lattice pylon (also used far away at small scale): tapering legs, cross-bracing, three arms. */
function pylon(parent, x, z, s, mat, insMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  parent.add(g);
  const H = 10;
  const leg = (k) => 1.4 * (1 - k) + 0.35 * k; // half-width at height fraction k
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod([sx * leg(0), 0, sz * leg(0)], [sx * leg(1), H, sz * leg(1)], 0.14, mat, g);
  for (let i = 0; i < 5; i++) {
    const k0 = i / 5;
    const k1 = (i + 1) / 5;
    for (const sz of [-1, 1]) {
      rod([-leg(k0), H * k0, sz * leg(k0)], [leg(k1), H * k1, sz * leg(k1)], 0.07, mat, g);
      rod([leg(k0), H * k0, sz * leg(k0)], [-leg(k1), H * k1, sz * leg(k1)], 0.07, mat, g);
    }
  }
  // Cross-arms carrying the three wires, with hanging insulators.
  for (const [y, w] of [[H - 0.2, 2.6], [H - 1.8, 3.2]]) {
    box(2 * w, 0.18, 0.3, mat, 0, y, 0, g);
    for (const sx of [-1, 1]) {
      box(0.16, 0.6, 0.16, insMat, sx * (w - 0.2), y - 0.4, 0, g);
    }
  }
  box(0.12, 1.4, 0.12, mat, 0, H + 0.7, 0, g); // earth-wire peak
  return g;
}

export function buildPowerYard() {
  const g = new THREE.Group();
  const gravel = pixelTexture("#3d3a36", { size: 32, noise: 12, seed: 81, repeat: 18 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: gravel }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  g.add(ground);

  const charcoal = ps1Mat({ color: "#2b2b35" });
  const dark = ps1Mat({ color: "#3A3834" });
  const steel = ps1Mat({ map: pixelTexture("#6f7a80", { noise: 6, seed: 82 }) });
  const galv = ps1Mat({ map: pixelTexture("#8a949a", { noise: 5, seed: 83 }) });
  const concrete = ps1Mat({ map: pixelTexture("#8f8a80", { noise: 8, seed: 84 }) });
  const brick = ps1Mat({ map: pixelTexture("#6a4a3a", { size: 16, noise: 6, line: "#4a3428", every: 4, seed: 85 }) });
  const tower = ps1Mat({ map: pixelTexture("#9a968c", { noise: 7, seed: 86 }) });
  const insul = ps1Mat({ map: pixelTexture("#7a5a40", { noise: 4, seed: 87 }) });
  const panel = ps1Mat({ map: pixelTexture("#2a4a8a", { size: 16, noise: 3, line: "#7fa8d8", every: 4, seed: 88 }) });
  const amber = ps1Mat({ color: "#ffb34a" });
  const yellow = ps1Mat({ color: "#ffcc22" });
  const lit = ps1Basic({ color: "#ffe9a8" });
  const bulb = ps1Basic({ color: "#fff2c8" });
  const cableGlow = ps1Basic({ color: "#ffb34a" });
  const wireMat = ps1Mat({ color: "#1c1c22" });

  // The cable trench: a dark channel with a glowing cable linking the pedestals in order, so the
  // seven machines read as one grid. It starts at the generator and ends at the motor.
  const P = POWER_PEDESTALS;
  for (let i = 0; i < P.length - 1; i++) {
    const a = [P[i][0], 0.01, P[i][1] + 1.6];
    const b = [P[i + 1][0], 0.01, P[i + 1][1] + 1.6];
    const t = rod(a, b, 0.5, charcoal, g);
    t.scale.z = 0.12;
    rod([a[0], 0.05, a[2]], [b[0], 0.05, b[2]], 0.1, cableGlow, g);
  }
  for (const [x, z] of P) box(0.5, 0.25, 0.5, dark, x, 0.12, z + 1.6, g); // junction boxes

  // The substation behind the pedestals: a fenced yard of insulator posts, busbars and a breaker
  // row, fed by the pylon line overhead.
  const ss = new THREE.Group();
  ss.position.set(0, 0, -10);
  g.add(ss);
  box(16, 0.12, 6, concrete, 0, 0.06, 0, ss);
  for (let x = -6.5; x <= 6.5; x += 2.6) {
    for (const z of [-1.6, 0, 1.6]) {
      box(0.25, 2.2, 0.25, galv, x, 1.1, z, ss);
      for (let k = 0; k < 4; k++) cyl(0.22, 0.22, 0.12, 8, insul, x, 2.3 + k * 0.18, z, ss);
    }
  }
  for (const z of [-1.6, 0, 1.6]) box(13.6, 0.12, 0.12, galv, 0, 3.05, z, ss); // busbars
  for (const x of [-4, 0, 4]) {
    box(1.4, 1.6, 1.0, steel, x, 0.92, 2.6, ss); // breakers
    box(0.3, 0.2, 0.05, ps1Basic({ color: "#39FF14" }), x, 1.4, 3.12, ss);
  }
  // Chain-link fence round it: posts and a grey mesh band.
  const fence = ps1Mat({ map: pixelTexture("#6f7a80", { size: 8, noise: 2, line: "#3a3a40", every: 2, seed: 89 }), transparent: true, opacity: 0.55 });
  for (const [x0, z0, x1, z1] of [[-8.5, 3.6, 8.5, 3.6], [-8.5, -3.4, -8.5, 3.6], [8.5, -3.4, 8.5, 3.6]]) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const m = box(len, 2.2, 0.03, fence, (x0 + x1) / 2, 1.1, (z0 + z1) / 2, ss, Math.atan2(-(z1 - z0), x1 - x0));
    m.renderOrder = 1;
    for (let k = 0; k <= Math.round(len / 2.4); k++) {
      const f = k / Math.round(len / 2.4);
      box(0.1, 2.4, 0.1, galv, x0 + (x1 - x0) * f, 1.2, z0 + (z1 - z0) * f, ss);
    }
  }
  // Yellow warning signs on the fence.
  for (const x of [-5, 0, 5]) {
    const sg = new THREE.Mesh(new THREE.CircleGeometry(0.35, 3), yellow);
    sg.position.set(x, 1.5, 3.64);
    sg.rotation.z = Math.PI / 2;
    ss.add(sg);
    box(0.08, 0.3, 0.02, charcoal, x, 1.48, 3.66, ss).rotation.z = 0.4;
  }

  // The pylon line across the back, its wires sagging into the substation's gantry.
  const pyl = [[-20, -16], [-9, -17], [9, -17], [20, -16]];
  for (const [x, z] of pyl) pylon(g, x, z, 1.0, galv, insul);
  for (let i = 0; i < pyl.length - 1; i++) {
    for (const [dx, y] of [[-2.4, 9.4], [2.4, 9.4], [-3.0, 7.8], [3.0, 7.8]]) {
      wire([pyl[i][0] + dx, y, pyl[i][1]], [pyl[i + 1][0] + dx, y, pyl[i + 1][1]], 1.2, wireMat, g, 8);
    }
  }
  // Drops from the line down to the substation gantry.
  box(0.25, 6, 0.25, galv, -6.5, 3, -13.2, g);
  box(0.25, 6, 0.25, galv, 6.5, 3, -13.2, g);
  box(13.2, 0.25, 0.25, galv, 0, 6, -13.2, g);
  for (const x of [-3, 0, 3]) wire([x, 6, -13.2], [x * 2.5, 7.8, -17], 0.4, wireMat, g, 4);

  // The power station on the horizon: a hall, a chimney with a red light, and a cooling tower.
  box(10, 6, 5, brick, -16, 3, -24, g);
  box(10.3, 0.3, 5.3, charcoal, -16, 6.1, -24, g);
  for (const x of [-19, -16, -13]) box(1.2, 1.4, 0.05, lit, x, 4, -21.47, g);
  cyl(0.6, 0.9, 16, 8, concrete, -11, 8, -25, g);
  box(0.3, 0.3, 0.3, ps1Basic({ color: "#ff4a2a" }), -11, 16.2, -25, g);
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 9, 12, 1, true), tower);
  ct.position.set(-23, 4.5, -27);
  g.add(ct);
  cyl(2.4, 2.6, 2, 12, tower, -23, 10, -27, g);

  // Distant wind turbines on the right, small against the sky.
  for (const [x, z, s, a] of [[16, -26, 1, 0.3], [22, -24, 0.8, 1.2], [27, -27, 0.9, 2.0]]) {
    const w = new THREE.Group();
    w.position.set(x, 0, z);
    w.scale.setScalar(s);
    g.add(w);
    cyl(0.25, 0.45, 14, 6, tower, 0, 7, 0, w);
    box(0.8, 0.6, 1.4, tower, 0, 14.2, 0, w);
    for (let k = 0; k < 3; k++) {
      const b = box(0.3, 6, 0.1, tower, 0, 14.2, 0.75, w);
      b.geometry.translate(0, 3, 0);
      b.rotation.z = a + (k * Math.PI * 2) / 3;
    }
  }

  // Solar rows on the left, tilted to the sky.
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const p = box(2.2, 0.06, 1.2, panel, -21 + c * 2.4, 1.0, -4 - r * 2.2, g);
      p.rotation.x = -0.5;
      box(0.08, 0.9, 0.08, steel, -21 + c * 2.4, 0.45, -4 - r * 2.2, g);
    }
  }
  // A small control hut and cable drums on the right.
  box(4, 2.6, 3, ps1Mat({ map: pixelTexture("#B3AA9D", { noise: 6, seed: 90 }) }), 17, 1.3, -4, g);
  box(4.3, 0.2, 3.3, charcoal, 17, 2.7, -4, g);
  box(1.0, 0.7, 0.05, lit, 16.2, 1.6, -2.47, g);
  box(0.8, 1.9, 0.05, dark, 17.8, 0.95, -2.47, g);
  for (const [x, z] of [[14.5, 1.5], [16.2, 2.4]]) {
    const d = cyl(0.8, 0.8, 0.7, 10, ps1Mat({ map: pixelTexture("#8B7B66", { noise: 6, seed: 91 }) }), x, 0.8, z, g);
    d.rotation.x = Math.PI / 2;
    const core = cyl(0.45, 0.45, 0.72, 10, wireMat, x, 0.8, z, g);
    core.rotation.x = Math.PI / 2;
  }

  // Floodlights, as in the other yards.
  for (const [x, z] of [[-11, -5], [0, -6.5], [11, -5]]) {
    cyl(0.08, 0.12, 6.5, 6, steel, x, 3.25, z, g);
    const head = box(1.4, 0.5, 0.3, dark, x, 6.4, z + 0.15, g);
    head.rotation.x = -0.4;
    for (const dx of [-0.4, 0, 0.4]) {
      const b = box(0.3, 0.25, 0.05, bulb, x + dx, 6.35, z + 0.33, g);
      b.rotation.x = -0.4;
    }
    const s = new THREE.SpotLight("#ffe9c8", 36, 26, 0.75, 0.6, 1.3);
    s.position.set(x, 6.4, z + 0.3);
    s.target.position.set(x * 0.4, 0, z + 9);
    g.add(s, s.target);
  }
  // Amber marker posts along the front edge.
  for (const x of [-15, -12, 12, 15]) {
    box(0.15, 0.8, 0.15, yellow, x, 0.4, 5, g);
    box(0.17, 0.15, 0.17, amber, x, 0.82, 5, g);
  }

  // The sky: pixel stars.
  const rand = rng(11);
  const starMat = ps1Basic({ color: "#E6E0D2" });
  const dimMat = ps1Basic({ color: "#7E766C" });
  for (let i = 0; i < 120; i++) {
    const a = -1.25 + rand() * 2.5;
    const h = 9 + rand() * 16;
    const s = 0.12 + rand() * 0.16;
    box(s, s, s, rand() < 0.3 ? dimMat : starMat, Math.sin(a) * 30, h, -Math.cos(a) * 30 * 0.75 - 4, g);
  }
  return g;
}
