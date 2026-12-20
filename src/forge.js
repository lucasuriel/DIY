// The Bot Forge: a robotics lab, the home of the robots. A test cell with an industrial arm, a netted
// drone cage, a treadmill and steps for walking robots, work benches, a charging dock, a server rack
// and a big screen of live traces. A green line on the floor joins the seven pedestals.
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";
export const FORGE_PEDESTALS = [
  [-8.4, -4],
  [-5.7, -1.7],
  [-2.9, -0.3],
  [0, 0.3],
  [2.9, -0.3],
  [5.7, -1.7],
  [8.4, -4],
];
export const FORGE_PED_SCALE = 1.2;
function box(e, t, n, r, i, a, o, s, c = 0) {
  const l = new THREE.Mesh(new THREE.BoxGeometry(e, t, n), r);
  l.position.set(i, a, o);
  l.rotation.y = c;
  s.add(l);
  return l;
}
function cyl(e, t, n, r, i, a, o, s, c, l = "y") {
  const u = new THREE.Mesh(new THREE.CylinderGeometry(e, t, n, r), i);
  u.position.set(a, o, s);
  if (l === "x") u.rotation.z = Math.PI / 2;
  if (l === "z") u.rotation.x = Math.PI / 2;
  c.add(u);
  return u;
}
function floorLine(e, t, n, r, i, a, o = 0.14) {
  box(Math.hypot(i - n, a - r), 0.02, o, t, (n + i) / 2, 0.012, (r + a) / 2, e, -Math.atan2(a - r, i - n));
}
export function buildForge() {
  const e = new THREE.Group();
  const t = pixelTexture("#2c3036", {
    size: 32,
    noise: 3,
    line: "#353a41",
    every: 16,
    seed: 301,
    repeat: 14,
  });
  const n = new THREE.Mesh(
    new THREE.PlaneGeometry(52, 40),
    ps1Mat({
      map: t,
    }),
  );
  n.rotation.x = -Math.PI / 2;
  n.position.y = -0.02;
  e.add(n);
  const r = {
    panel: ps1Mat({
      map: pixelTexture("#9aa0a6", {
        size: 32,
        noise: 3,
        line: "#868c92",
        every: 16,
        seed: 302,
      }),
    }),
    lower: ps1Mat({
      color: "#3a3f46",
    }),
    steel: ps1Mat({
      color: "#b3b8bd",
    }),
    dark: ps1Mat({
      color: "#22252b",
    }),
    bench: ps1Mat({
      color: "#5a6068",
    }),
    top: ps1Mat({
      color: "#d8d4ca",
    }),
    yellow: ps1Mat({
      color: "#e0b040",
    }),
    black: ps1Mat({
      color: "#1c1c22",
    }),
    orange: ps1Mat({
      color: "#e07a20",
    }),
    blue: ps1Mat({
      color: "#3a60c0",
    }),
    red: ps1Mat({
      color: "#c8402e",
    }),
    green: ps1Mat({
      color: "#3a8a5a",
    }),
    rubber: ps1Mat({
      color: "#2b2b35",
    }),
    net: ps1Mat({
      color: "#7a8088",
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      side: 2,
    }),
    glass: ps1Mat({
      color: "#9ac8d8",
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  };
  const i = ps1Basic({
    color: "#39FF14",
  });
  const a = ps1Basic({
    color: "#5ad8ff",
  });
  const o = ps1Basic({
    color: "#ffb34a",
  });
  const s = ps1Basic({
    color: "#14243a",
  });
  const c = ps1Basic({
    color: "#f2f0e6",
  });
  const l = ps1Basic({
    color: "#e0b040",
  });
  const u = FORGE_PEDESTALS;
  for (let t = 0; t < u.length - 1; t++)
    floorLine(e, i, u[t][0], u[t][1] + 1.9, u[t + 1][0], u[t + 1][1] + 1.9, 0.08);
  for (const t of [5.5, 7.5]) box(40, 0.02, 0.12, l, 0, 0.01, t, e);
  const d = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 26),
    ps1Basic({
      color: "#3a3e44",
    }),
  );
  d.rotation.x = Math.PI / 2;
  d.position.set(0, 8.2, 0);
  e.add(d);
  for (const t of [-7, 1]) box(40, 0.25, 0.25, r.steel, 0, 7.6, t, e);
  for (const t of [-18, -9, 0, 9, 18]) box(0.25, 0.25, 8.3, r.steel, t, 7.6, -3, e);
  for (const t of [-15, -6, 6, 15])
    for (const n of [-7, 1]) {
      box(0.35, 0.25, 0.35, r.black, t, 7.3, n, e);
      cyl(
        0.12,
        0.12,
        0.04,
        12,
        ps1Basic({
          color: "#ff3a2a",
        }),
        t,
        7.3,
        n + 0.18,
        e,
        "z",
      );
    }
  for (const t of [-1, 1]) {
    box(0.3, 1.2, 26, r.lower, t * 21.8, 0.6, 0, e);
    box(0.3, 7, 26, r.panel, t * 21.8, 4.7, 0, e);
  }
  box(44, 1.2, 0.3, r.lower, 0, 0.6, -12, e);
  box(44, 7, 0.3, r.panel, 0, 4.7, -12, e);
  const f = 12.5;
  box(9, 3.6, 0.15, r.dark, f, 4.6, -11.75, e);
  box(8.6, 3.2, 0.05, s, f, 4.6, -11.65, e);
  for (let t = 0; t < 3; t++) {
    let n = 8.6;
    let r = 5.6 - t * 0.8;
    for (let s = 1; s <= 16; s++) {
      const c = 8.6 + s * 0.28;
      const l = 5.6 - t * 0.8 + Math.sin(s * (0.9 + t * 0.4)) * 0.18;
      const u = box(Math.hypot(c - n, l - r), 0.04, 0.02, [i, a, o][t], (n + c) / 2, (r + l) / 2, -11.61, e);
      u.rotation.z = Math.atan2(l - r, c - n);
      n = c;
      r = l;
    }
  }
  for (const [t, n, r, i] of [
    [0.4, 0.4, 2.8, 5.9],
    [0.5, 0.9, 2.8, 5.2],
    [0.12, 0.9, 2.6, 4.3],
    [0.12, 0.9, 3, 4.3],
    [0.1, 0.8, 2.4, 5.2],
    [0.1, 0.8, 3.2, 5.2],
  ])
    box(t, n, 0.02, a, f + r, i, -11.61, e);
  for (const [t, n] of [
    [-3, -2.5],
    [3, -2.5],
    [-3, 2.5],
    [3, 2.5],
  ])
    box(0.12, 2.2, 0.12, r.yellow, -14 + t, 1.1, -8 + n, e);
  for (const [t, n, i, a] of [
    [6, 0.04, 0, -2.5],
    [6, 0.04, 0, 2.5],
    [0.04, 5, -3, 0],
  ])
    box(t, 2, n, r.net, -14 + i, 1.1, -8 + a, e);
  box(0.04, 2, 3.4, r.net, -11, 1.1, -8.8, e);
  floorLine(e, r.yellow, -17.3, -5.2, -10.7, -5.2, 0.2);
  for (let t = 0; t < 12; t++) box(0.25, 0.021, 0.2, r.black, -17 + t * 0.55, 0.013, -5.2, e, 0.6);
  cyl(0.5, 0.6, 0.4, 16, r.orange, -14, 0.2, -8, e);
  cyl(0.35, 0.35, 0.5, 16, r.orange, -14, 0.65, -8, e);
  const p = box(0.35, 1.8, 0.35, r.orange, -13.7, 1.6, -8, e);
  p.rotation.z = -0.35;
  const m = box(0.28, 1.4, 0.28, r.orange, -13.1, 2.3, -8, e);
  m.rotation.z = 1.2;
  box(0.3, 0.3, 0.4, r.dark, -12.5, 2, -8, e);
  box(1.2, 0.9, 0.9, r.steel, -12.4, 0.45, -6.8, e);
  for (const [t, n] of [
    [-3, -2.5],
    [3, -2.5],
    [-3, 2.5],
    [3, 2.5],
  ])
    box(0.1, 5, 0.1, r.steel, 14 + t, 2.5, -8 + n, e);
  for (const [t, n, i, a] of [
    [6, 0.03, 0, -2.5],
    [6, 0.03, 0, 2.5],
    [0.03, 5, -3, 0],
    [0.03, 5, 3, 0],
  ])
    box(t, 4.9, n, r.net, 14 + i, 2.5, -8 + a, e);
  box(6, 0.03, 5, r.net, 14, 5, -8, e);
  cyl(0.9, 0.9, 0.05, 24, r.dark, 14, 0.03, -8, e);
  cyl(0.6, 0.6, 0.06, 24, r.yellow, 14, 0.04, -8, e);
  cyl(0.45, 0.45, 0.07, 24, r.dark, 14, 0.045, -8, e);
  box(5.5, 0.08, 1.6, r.rubber, -15, 0.04, 1.5, e);
  for (let t = 0; t < 4; t++)
    box(0.6, 0.15 * (t + 1), 1.6, r.bench, -11.6 + t * 0.6, 0.075 * (t + 1), 1.5, e);
  for (let t = 0; t < 14; t++)
    box(0.18, 0.08, 0.18, r.steel, -17 + (t % 7) * 0.5, 0.08, 1.1 + Math.floor(t / 7) * 0.8, e, t);
  for (const t of [0.6, 2.4]) floorLine(e, r.yellow, -17.8, t, -9.2, t, 0.12);
  for (const t of [11, 15.5]) {
    box(4, 0.1, 1.2, r.top, t, 0.95, 2.2, e);
    for (const n of [-1, 1]) box(0.1, 0.95, 1.1, r.bench, t + n * 1.9, 0.475, 2.2, e);
    for (let n = 0; n < 6; n++)
      box(
        0.5,
        0.25,
        0.35,
        [r.blue, r.red, r.yellow, r.green, r.blue, r.orange][n],
        t - 1.4 + (n % 3) * 0.6,
        1.15 + Math.floor(n / 3) * 0.3,
        1.8,
        e,
      );
  }
  box(0.6, 0.03, 0.4, r.dark, 15.5, 1.02, 2.5, e);
  const h = box(0.6, 0.4, 0.03, s, 15.5, 1.22, 2.3, e);
  h.rotation.x = -0.2;
  box(0.3, 0.15, 0.25, r.black, 10.5, 1.08, 2.5, e);
  box(0.04, 0.04, 0.03, o, 10.5, 1.12, 2.63, e);
  box(1.4, 0.15, 1.2, r.dark, -19.6, 0.075, -2, e);
  box(0.3, 1, 1, r.dark, -20.4, 0.55, -2, e);
  for (const t of [0.7, 0.9]) box(0.05, 0.08, 0.6, i, -20.22, t, -2, e);
  box(0.6, 2.4, 2.4, r.steel, -20.9, 1.2, 3, e);
  for (let t = 0; t < 4; t++)
    for (let n = 0; n < 4; n++) {
      box(0.4, 0.3, 0.45, r.black, -20.6, 0.5 + t * 0.55, 2 + n * 0.6, e);
      box(0.02, 0.06, 0.1, n % 3 == 0 ? o : i, -20.39, 0.55 + t * 0.55, 2 + n * 0.6, e);
    }
  for (const t of [-12, -4, 4, 12])
    for (const n of [-5, 3]) {
      box(1.8, 0.08, 0.4, r.dark, t, 7.3, n, e);
      box(1.7, 0.03, 0.3, c, t, 7.25, n, e);
    }
  for (const [t, n] of [
    [-8, -3],
    [0, -4],
    [8, -3],
  ]) {
    const r = new THREE.SpotLight("#eef4ff", 42, 26, 0.9, 0.6, 1.2);
    r.position.set(t, 7.5, n);
    r.target.position.set(t * 0.6, 0, n + 6);
    e.add(r, r.target);
  }
  return e;
}
