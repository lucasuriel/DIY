// Ziji: a small neon-green low-poly mascot with a floating orb, riding in the camera's corner.
import * as THREE from "three";
import { ps1Basic, ps1Mat } from "./ps1.js";

export function createZiji() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const lime = ps1Mat({ color: "#39FF14", emissive: "#1d8a0a" });
  const dark = ps1Mat({ color: "#1A1A22" });
  const eye = ps1Basic({ color: "#eaffdf" });

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), lime);
  body.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.12), dark);
  visor.position.set(0, 0.03, 0.27);
  body.add(visor);
  const eyes = [];
  for (const x of [-0.09, 0.09]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.02), eye);
    e.position.set(x, 0.04, 0.34);
    body.add(e);
    eyes.push(e);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 4), dark);
  stem.position.y = 0.42;
  body.add(stem);
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), eye);
  tip.position.y = 0.55;
  body.add(tip);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 5), lime);
  tail.position.y = -0.36;
  tail.rotation.x = Math.PI;
  body.add(tail);
  const orbMat = ps1Basic({ color: "#c8ffb8" });
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), orbMat);
  root.add(orb);
  const ORB = new THREE.Color("#c8ffb8");
  const GOLD = new THREE.Color("#fff1a6");

  // Gear the learner unlocks (cosmetic only), built once and shown when worn.
  const gear = {};
  const part = (geo, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  {
    const strap = ps1Mat({ color: "#24242c" });
    const lens = ps1Mat({ color: "#7fd8ff", emissive: "#1d5a70" });
    const g = new THREE.Group();
    const band = part(new THREE.TorusGeometry(0.31, 0.03, 3, 10), strap, 0, 0.17, 0, g);
    band.rotation.x = Math.PI / 2;
    for (const x of [-0.1, 0.1]) {
      const l = part(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 6), lens, x, 0.19, 0.27, g);
      l.rotation.x = Math.PI / 2 - 0.35;
    }
    gear.goggles = g;
  }
  {
    const yellow = ps1Mat({ color: "#ffcc22", emissive: "#5a4200" });
    const g = new THREE.Group();
    part(new THREE.SphereGeometry(0.3, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), yellow, 0, 0.2, 0, g);
    part(new THREE.CylinderGeometry(0.4, 0.4, 0.035, 9), yellow, 0, 0.2, 0.03, g);
    part(new THREE.BoxGeometry(0.05, 0.08, 0.5), yellow, 0, 0.47, 0, g);
    gear.hardhat = g;
  }
  {
    const brown = ps1Mat({ color: "#7a4a24" });
    const steel = ps1Mat({ color: "#B3AA9D" });
    const g = new THREE.Group();
    const belt = part(new THREE.TorusGeometry(0.22, 0.035, 3, 9), brown, 0, -0.24, 0, g);
    belt.rotation.x = Math.PI / 2;
    part(new THREE.BoxGeometry(0.1, 0.12, 0.08), brown, 0.17, -0.3, 0.12, g);
    part(new THREE.BoxGeometry(0.1, 0.12, 0.08), brown, -0.17, -0.3, 0.12, g);
    part(new THREE.BoxGeometry(0.02, 0.16, 0.02), steel, -0.17, -0.2, 0.12, g);
    part(new THREE.BoxGeometry(0.06, 0.03, 0.03), steel, -0.17, -0.13, 0.12, g);
    gear.belt = g;
  }
  {
    const gold = ps1Mat({ color: "#ffd34d", emissive: "#8a6400" });
    const g = new THREE.Group();
    part(new THREE.BoxGeometry(0.05, 0.34, 0.03), gold, 0, 0, 0, g);
    const jaw = part(new THREE.TorusGeometry(0.06, 0.025, 3, 6, Math.PI * 1.4), gold, 0, 0.2, 0, g);
    jaw.rotation.z = -Math.PI * 0.2;
    part(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 6), gold, 0, -0.18, 0, g).rotation.x = Math.PI / 2;
    g.position.set(-0.5, 0.05, 0.1);
    g.rotation.z = 0.5;
    gear.wrench = g;
  }
  for (const [id, g] of Object.entries(gear)) {
    g.visible = false;
    (id === "wrench" ? root : body).add(g);
  }
  let cheerT = 0;

  let mood = "idle";
  let moodT = 0;
  let talkT = 0;
  let blinkT = 2;
  let time = 0;
  return {
    root,
    talk() { talkT = 0.6; },
    celebrate() { mood = "celebrate"; moodT = 2.4; },
    /** A short hop with the orb flashing white-gold: a real-world task done. */
    cheer() { cheerT = 1.1; },
    /** Shows the worn gear: { goggles, hardhat, belt, wrench } (true = on). */
    setGear(worn) { for (const [id, g] of Object.entries(gear)) g.visible = !!worn?.[id]; },
    gearPiece: (id) => gear[id],
    shake() { mood = "shake"; moodT = 0.6; },
    update(dt) {
      time += dt;
      moodT = Math.max(0, moodT - dt);
      if (moodT === 0) mood = "idle";
      talkT = Math.max(0, talkT - dt);
      blinkT -= dt;
      const blink = blinkT < 0.12;
      if (blinkT < 0) blinkT = 2 + Math.random() * 3;
      for (const e of eyes) e.scale.y = blink ? 0.2 : 1;
      body.position.y = Math.sin(time * 2.2) * 0.05;
      body.rotation.set(0, Math.sin(time * 0.9) * 0.25, 0);
      body.scale.setScalar(1 + Math.sin(talkT * 30) * 0.04 * (talkT > 0 ? 1 : 0));
      if (mood === "celebrate") {
        body.position.y += Math.abs(Math.sin(time * 9)) * 0.25;
        body.rotation.y = time * 8;
      } else if (mood === "shake") {
        body.rotation.y = Math.sin(time * 40) * 0.5;
      }
      if (cheerT > 0) {
        cheerT = Math.max(0, cheerT - dt);
        const k = 1 - cheerT / 1.1;
        body.position.y += Math.sin(Math.min(1, k / 0.55) * Math.PI) * 0.32;
        body.rotation.y += Math.sin(k * Math.PI) * Math.PI * 2 * (k < 0.55 ? 1 : 0);
      }
      const flash = cheerT > 0 ? 0.5 + 0.5 * Math.sin(cheerT * 28) : 0;
      orbMat.color.copy(ORB).lerp(GOLD, cheerT > 0 ? 0.6 + flash * 0.4 : 0);
      orb.scale.setScalar(1 + flash * 0.7);
      const a = time * (mood === "celebrate" || cheerT > 0 ? 6 : 1.8);
      orb.position.set(Math.cos(a) * 0.55, 0.15 + Math.sin(time * 3) * 0.08, Math.sin(a) * 0.55);
      orb.rotation.y = time * 3;
      if (gear.wrench.visible) gear.wrench.rotation.y = Math.sin(time * 1.5) * 0.6;
    },
  };
}
