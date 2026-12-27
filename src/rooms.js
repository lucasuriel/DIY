// The newer worlds, built from one recipe so they match the first seven: a pixel floor, walls or a
// skyline at the back, a few big props that say where you are, hanging or street lights, and a lime
// line joining the pedestals. Same PS1 materials, no text or logos.
//   depot  - a railway and bus station: platform edge, rails, a canopy, benches
//   home   - a house: kitchen counter, sofa, window, rug, door
//   tech   - an electronics lab: desks with screens, a server rack, a whiteboard
//   water  - a waterworks by a river: a water tower, pipes, reeds, a well
//   access - an accessible maker space: a ramp with handrails, tactile paving, wide doors
//   city   - a street corner: building fronts, a crossing, lamps, a bus stop
//   mill   - an old mill and museum: stone floor, timber beams, millstones, sacks
import * as THREE from "three";
import { pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";
import { PROPS } from "./diorama.js";

/** n pedestal spots in the same gentle arc as the other worlds. */
export function arc(n) {
  const w = n <= 4 ? 3.4 : n <= 5 ? 3.2 : 2.9;
  return [...Array(n)].map((_, i) => {
    const x = (i - (n - 1) / 2) * w;
    return [x, 0.7 - (x * x) / 26];
  });
}

const mats = new Map();
const T = (color, o = {}) => {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, ps1Mat({ map: pixelTexture(color, { noise: 5, seed: 500 + mats.size, ...o }) }));
  return mats.get(key);
};
const C = (color) => T(color, { noise: 0 });
const B = (color) => ps1Basic({ color });

function box(g, w, h, d, m, x, y, z, ry = 0) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.position.set(x, y, z);
  me.rotation.y = ry;
  g.add(me);
  return me;
}
function cyl(g, r, h, m, x, y, z, axis = "y", seg = 10, rTop = r) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, seg), m);
  me.position.set(x, y, z);
  if (axis === "x") me.rotation.z = Math.PI / 2;
  if (axis === "z") me.rotation.x = Math.PI / 2;
  g.add(me);
  return me;
}
/** A diorama prop (about 1 unit tall) at full world size. */
function prop(g, name, x, z, s = 2, ry = 0) {
  const p = new THREE.Group();
  PROPS[name](p, () => 0.5);
  p.position.set(x, 0, z);
  p.scale.setScalar(s);
  p.rotation.y = ry;
  g.add(p);
  return p;
}
function floorOf(g, color, o) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(52, 40), ps1Mat({ map: pixelTexture(color, { size: 32, repeat: 16, ...o }) }));
  f.rotation.x = -Math.PI / 2;
  f.position.y = -0.02;
  g.add(f);
}
function walls(g, wall, low, h = 6.4) {
  const BZ = -12;
  box(g, 44, 1.2, 0.3, low, 0, 0.6, BZ);
  box(g, 44, h - 1.2, 0.3, wall, 0, 1.2 + (h - 1.2) / 2, BZ);
  for (const s of [-1, 1]) {
    box(g, 0.3, 1.2, 26, low, s * 21.8, 0.6, 0);
    box(g, 0.3, h - 1.2, 26, wall, s * 21.8, 1.2 + (h - 1.2) / 2, 0);
  }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), B("#3a3a44"));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, h + 0.8, 0);
  g.add(ceil);
}
function lights(g, outdoor, warm = "#fff0d8") {
  const dark = C("#2b2b35");
  for (const x of [-12, -4, 4, 12]) for (const z of [-6, 0]) {
    if (outdoor) continue;
    box(g, 0.04, 1.0, 0.04, dark, x, 6.6, z);
    cyl(g, 0.5, 0.3, dark, x, 6.0, z, "y", 10, 0.2);
    cyl(g, 0.45, 0.03, B("#f2f0e6"), x, 5.84, z);
  }
  for (const [x, z] of [[-8, -3], [0, -4], [8, -3]]) {
    const s = new THREE.SpotLight(warm, outdoor ? 55 : 42, 26, 0.9, 0.6, 1.2);
    s.position.set(x, 7.2, z);
    s.target.position.set(x * 0.6, 0, z + 6);
    g.add(s, s.target);
  }
}
function line(g, spots, color = "#39FF14") {
  const m = B(color);
  for (let i = 0; i < spots.length - 1; i++) {
    const [x0, z0] = spots[i];
    const [x1, z1] = spots[i + 1];
    box(g, Math.hypot(x1 - x0, z1 - z0), 0.02, 0.14, m, (x0 + x1) / 2, 0.01, (z0 + z1) / 2 + 1.9, -Math.atan2(z1 - z0, x1 - x0));
  }
}
/** A row of simple building fronts along the back, for the outdoor worlds. */
function skyline(g, z, colors) {
  let x = -22;
  let k = 0;
  while (x < 22) {
    const w = 3 + ((k * 37) % 4);
    const h = 4 + ((k * 53) % 6);
    const m = T(colors[k % colors.length], { line: "#00000022", every: 8 });
    box(g, w, h, 2, m, x + w / 2, h / 2, z - ((k * 13) % 3) * 0.6);
    const win = B(k % 3 ? "#ffd98a" : "#9ac8e8");
    for (let r = 1; r < h - 0.6; r += 1.3) for (let c = 0.7; c < w - 0.4; c += 1.1) if ((r * 7 + c * 3 + k) % 5 > 1) box(g, 0.5, 0.6, 0.05, win, x + c, r, z + 1.02 - ((k * 13) % 3) * 0.6);
    x += w + 0.3;
    k++;
  }
}

const THEMES = {
  depot(g) {
    floorOf(g, "#5a5e66", { noise: 6, line: "#4c5058", every: 8 });
    const platform = T("#a49c8c", { line: "#8a8274", every: 8 });
    box(g, 46, 0.6, 9, platform, 0, 0.3 - 0.62, -3.5); // a raised platform under the pedestals' backs
    box(g, 46, 0.04, 0.4, C("#e0b040"), 0, 0.01, -7.6); // yellow edge line
    for (let k = 0; k < 46; k += 1.2) box(g, 0.14, 0.03, 0.4, C("#d8d0b0"), -23 + k, 0.03, -7.2); // tactile edge strip
    // Rails: sleepers and two shining rails at the back.
    for (let x = -23; x < 23; x += 0.9) box(g, 0.3, 0.12, 2.6, T("#5a4632"), x, 0.06, -9.6);
    for (const z of [-10.3, -8.9]) box(g, 46, 0.14, 0.12, C("#b8c0c8"), 0, 0.18, z);
    // Canopy on posts, benches, a clock post and a timetable board.
    for (const x of [-15, -5, 5, 15]) box(g, 0.25, 5.2, 0.25, C("#3a60c0"), x, 2.6, -6.4);
    box(g, 44, 0.25, 4, T("#3a60c0"), 0, 5.3, -6.2);
    for (const x of [-11, 9]) { prop(g, "bench", x, -5.2, 2.2); }
    cyl(g, 0.08, 3.4, C("#2b2b35"), 0, 1.7, -6.4);
    cyl(g, 0.45, 0.12, C("#f2f0e6"), 0, 3.6, -6.3, "z", 16);
    box(g, 3.4, 1.4, 0.15, C("#1f2a3a"), -18, 2.6, -6.2);
    for (let r = 0; r < 4; r++) box(g, 2.6, 0.08, 0.05, B(r % 2 ? "#ffb34a" : "#39FF14"), -18, 2.2 + r * 0.26, -6.1);
    skyline(g, -14, ["#6a6458", "#7a6a5a", "#5a5e66"]);
    prop(g, "lamp", -20, -2, 3); prop(g, "lamp", 20, -2, 3);
    return true;
  },
  home(g) {
    floorOf(g, "#9a7448", { noise: 6, line: "#7d5c36", every: 4 });
    walls(g, T("#d8c8a0", { line: "#c8b890", every: 6 }), C("#6a8a7a"));
    const BZ = -11.8;
    // Kitchen counter with cupboards, a sink and a kettle on the left.
    box(g, 9, 1.4, 1.2, T("#f2ece0"), -12, 0.7, BZ + 0.6);
    box(g, 9, 0.1, 1.3, T("#6a6058"), -12, 1.45, BZ + 0.65);
    for (let k = 0; k < 6; k++) box(g, 1.3, 1.1, 0.05, T("#e8e0d2"), -15.7 + k * 1.5, 0.7, BZ + 1.22);
    for (let k = 0; k < 4; k++) box(g, 2.0, 1.2, 0.6, T("#e8e0d2"), -15 + k * 2.1, 3.6, BZ + 0.3);
    box(g, 1.2, 0.1, 0.8, C("#9aa3a8"), -10, 1.52, BZ + 0.6);
    cyl(g, 0.22, 0.4, C("#c8402e"), -14, 1.7, BZ + 0.6);
    // A window with a view, curtains, a sofa, a rug, a lamp, a door, plants.
    box(g, 5, 3, 0.1, B("#8ec4e8"), 3, 3.4, BZ + 0.05);
    box(g, 5.4, 0.2, 0.2, C("#f2f0e6"), 3, 1.9, BZ + 0.1);
    box(g, 0.1, 3, 0.12, C("#f2f0e6"), 3, 3.4, BZ + 0.1);
    for (const s of [-1, 1]) box(g, 0.8, 3.4, 0.1, T("#c8603a"), 3 + s * 3, 3.3, BZ + 0.2);
    box(g, 6, 0.9, 1.6, T("#3a6a8a"), 3, 0.45, BZ + 2.4);
    box(g, 6, 1.2, 0.5, T("#3a6a8a"), 3, 1.0, BZ + 1.75);
    for (const s of [-1, 1]) box(g, 0.5, 1.2, 1.6, T("#2f5a78"), 3 + s * 3.2, 0.6, BZ + 2.4);
    box(g, 9, 0.03, 5, T("#b8504a", { line: "#e0b040", every: 3 }), 2, 0.01, -5);
    box(g, 2.2, 4.6, 0.12, T("#8a5a34"), 14, 2.3, BZ + 0.1);
    cyl(g, 0.08, 0.08, C("#e0b040"), 13.2, 2.3, BZ + 0.2, "z");
    prop(g, "plant", -6, BZ + 1.2, 2.4); prop(g, "plant", 18, -6, 2.6);
    prop(g, "lamp", 8, BZ + 1.6, 2.6);
    prop(g, "table", -18, -4, 2.2);
    lights(g, false, "#ffe8c8");
  },
  tech(g) {
    floorOf(g, "#3a4450", { noise: 4, line: "#2f3842", every: 8 });
    walls(g, T("#5a6878", { line: "#4e5a68", every: 8 }), C("#2b2b35"));
    const BZ = -11.8;
    for (const x0 of [-14, 6]) {
      box(g, 8, 0.12, 1.8, T("#d8d4ca"), x0 + 4, 1.4, BZ + 1.2);
      for (const x of [x0 + 0.3, x0 + 7.7]) box(g, 0.12, 1.4, 1.6, C("#2b2b35"), x, 0.7, BZ + 1.2);
      for (let k = 0; k < 3; k++) {
        box(g, 1.8, 1.1, 0.08, C("#1a1a22"), x0 + 1.4 + k * 2.6, 2.2, BZ + 0.7);
        box(g, 1.6, 0.9, 0.02, B(["#1f4a6e", "#2a5a3a", "#4a2a5e"][k]), x0 + 1.4 + k * 2.6, 2.2, BZ + 0.75);
        box(g, 1.2, 0.04, 0.02, B("#39FF14"), x0 + 1.4 + k * 2.6, 2.0, BZ + 0.77);
        box(g, 0.1, 0.5, 0.1, C("#2b2b35"), x0 + 1.4 + k * 2.6, 1.6, BZ + 0.7);
      }
      prop(g, "pcb", x0 + 3, BZ + 1.6, 1.6);
      prop(g, "spool", x0 + 6.4, BZ + 1.7, 1.4);
    }
    // A server rack with blinking lights, a whiteboard and shelves of boxes.
    box(g, 1.6, 4.6, 1.2, C("#1a1a22"), 0, 2.3, BZ + 0.6);
    for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) box(g, 0.12, 0.08, 0.04, B(["#39FF14", "#ffb34a", "#39FF14", "#4ab0ff"][(r + c) % 4]), -0.5 + c * 0.3, 0.5 + r * 0.3, BZ + 1.22);
    box(g, 6, 2.6, 0.08, C("#f2f0e6"), 0, 4.2, BZ + 0.12).position.x = -8.5;
    for (let k = 0; k < 4; k++) box(g, 2 + k * 0.4, 0.06, 0.03, B(["#3a60c0", "#c8402e", "#2a8a4a", "#3a60c0"][k]), -9, 4.9 - k * 0.45, BZ + 0.18);
    for (let r = 0; r < 3; r++) {
      box(g, 4, 0.1, 0.8, C("#9aa3a8"), 16, 1 + r * 1.3, -6);
      for (let k = 0; k < 4; k++) box(g, 0.8, 0.8, 0.6, T(["#a87a48", "#3a60c0", "#a87a48", "#2b2b35"][(k + r) % 4]), 14.6 + k * 0.95, 1.45 + r * 1.3, -6);
    }
    prop(g, "stool", -10, -5, 2); prop(g, "stool", 10, -5, 2);
    lights(g, false, "#e8f0ff");
  },
  water(g) {
    floorOf(g, "#4f7a3a", { noise: 9, line: "#466e34", every: 12 });
    // A river along the back, with sandy banks and reeds.
    box(g, 50, 0.04, 5, B("#3a80b0"), 0, 0.0, -11);
    for (let k = 0; k < 40; k++) box(g, 0.8, 0.02, 0.08, B("#7ac0e8"), -24 + ((k * 37) % 48), 0.03, -12.5 + ((k * 13) % 30) / 10);
    box(g, 50, 0.03, 1, T("#c8b080"), 0, 0.01, -8.1);
    for (let x = -22; x < 22; x += 3.1) prop(g, "reeds", x, -8.4 + ((x * 7) % 3) / 5, 2.2);
    // A water tower on legs, pipes running along, a stone well and a tank.
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.25, 6, 0.25, C("#8a8f94"), 15 + dx * 1.4, 3, -6 + dz * 1.4);
    cyl(g, 2.2, 2.6, T("#d8d4ca", { line: "#c8c4ba", every: 4 }), 15, 7.2, -6, "y", 16);
    cyl(g, 2.4, 0.8, C("#7a7e80"), 15, 8.9, -6, "y", 16, 0.2);
    for (const z of [-7, -6.4]) box(g, 30, 0.35, 0.35, C(z < -6.8 ? "#3a60c0" : "#9aa3a8"), -2, 0.4, z);
    cyl(g, 1.2, 1.0, T("#8a8274", { line: "#6e675c", every: 3 }), -17, 0.5, -4.5, "y", 14);
    box(g, 2.8, 0.16, 0.16, T("#6b4a2e"), -17, 2.4, -4.5);
    for (const s of [-1, 1]) box(g, 0.16, 2.4, 0.16, T("#6b4a2e"), -17 + s * 1.3, 1.2, -4.5);
    prop(g, "tree", -20, -2, 3); prop(g, "pine", 20, -2, 3.2); prop(g, "tree", 9, -8, 2.6); prop(g, "bush", -8, -7.2, 2.4);
    prop(g, "tank", -11, -6.5, 2.4);
    return true;
  },
  access(g) {
    floorOf(g, "#c8c0b0", { noise: 3, line: "#b8b0a0", every: 8 });
    walls(g, T("#e8e0d0"), C("#3a8a7a"));
    const BZ = -11.8;
    // A ramp with handrails up to a wide doorway, and yellow tactile paving leading to it.
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 2.4), T("#9aa3a8"));
    ramp.position.set(-12, 0.45, BZ + 2);
    ramp.rotation.z = 0.11;
    g.add(ramp);
    box(g, 3, 0.9, 2.4, T("#9aa3a8"), -6.6, 0.45, BZ + 2);
    for (const z of [BZ + 0.85, BZ + 3.15]) {
      const r = box(g, 8.2, 0.08, 0.08, C("#e0b040"), -12, 1.4, z);
      r.rotation.z = 0.11;
      for (let x = -15.5; x < -8; x += 2.3) box(g, 0.07, 1.0, 0.07, C("#9aa3a8"), x, 0.9 + (x + 12) * 0.11, z);
    }
    box(g, 3.2, 4.6, 0.1, T("#8a5a34"), -6.6, 3.2, BZ + 0.1);
    box(g, 1, 0.06, 0.06, C("#e0b040"), -7.6, 3.0, BZ + 0.2);
    for (let k = 0; k < 18; k++) for (let j = 0; j < 3; j++) cyl(g, 0.07, 0.04, C("#e0b040"), -4 + k * 0.4, 0.02, -3 + j * 0.4, "y", 6);
    // Wide shelves with big, clear labels (plain colour blocks), a desk at wheelchair height, plants.
    for (let r = 0; r < 3; r++) {
      box(g, 6, 0.1, 0.9, C("#f2f0e6"), 6, 1 + r * 1.2, BZ + 0.6);
      for (let k = 0; k < 5; k++) box(g, 0.9, 0.7, 0.6, T(["#3a60c0", "#e0b040", "#2a8a4a", "#c8402e", "#7a4aa8"][(k + r) % 5]), 3.8 + k * 1.1, 1.4 + r * 1.2, BZ + 0.6);
    }
    box(g, 5, 0.12, 1.8, T("#d8d4ca"), 16, 1.5, -6);
    for (const s of [-1, 1]) box(g, 0.12, 1.5, 1.6, C("#9aa3a8"), 16 + s * 2.3, 0.75, -6);
    box(g, 4, 3, 0.1, B("#9ac8e8"), 15, 3.6, BZ + 0.06);
    prop(g, "plant", 1.5, BZ + 1.2, 2.4); prop(g, "plant", 20, -2, 2.6); prop(g, "books", 16, -6, 1.4);
    lights(g, false, "#fff4e0");
  },
  city(g) {
    floorOf(g, "#3f4248", { noise: 5 });
    box(g, 50, 0.2, 6, T("#a09a90", { line: "#8a847a", every: 6 }), 0, 0.1 - 0.12, -9);
    for (let k = 0; k < 8; k++) box(g, 0.9, 0.03, 4, C("#e8e4d8"), -18 + k * 1.5, 0.01, -3.2); // zebra crossing
    for (let x = -22; x < 22; x += 4) box(g, 2, 0.03, 0.18, C("#e8e4d8"), x, 0.01, -5.4);
    skyline(g, -13, ["#8a6a5a", "#6a6e74", "#9a8a6a", "#5a6a7a", "#7a5a4a"]);
    for (const x of [-20, -8, 8, 20]) prop(g, "lamp", x, -7, 3.2);
    for (const x of [-14, 14]) prop(g, "tree", x, -7.6, 2.8);
    prop(g, "bench", 0, -7.4, 2.2); prop(g, "hydrant", -4, -7, 2.2); prop(g, "planter", 4, -7.2, 2.2);
    // A bus-stop shelter.
    for (const s of [-1, 1]) box(g, 0.1, 2.8, 0.1, C("#3a60c0"), 17 + s * 1.6, 1.4, -8.5);
    box(g, 3.6, 0.12, 1.4, C("#3a60c0"), 17, 2.85, -8.8);
    box(g, 3.2, 2.0, 0.05, ps1Mat({ color: "#9ac8d8", transparent: true, opacity: 0.4 }), 17, 1.5, -9.4);
    return true;
  },
  mill(g) {
    floorOf(g, "#8a8274", { noise: 8, line: "#6e675c", every: 4 });
    walls(g, T("#b8a888", { line: "#9a8a6c", every: 4 }), T("#6a5a48"));
    const BZ = -11.8;
    const wood = T("#7a5634", { line: "#5e4026", every: 5 });
    for (const x of [-15, -5, 5, 15]) { box(g, 0.5, 6.6, 0.5, wood, x, 3.3, BZ + 0.4); box(g, 0.5, 0.5, 26, wood, x, 6.9, 0); }
    box(g, 44, 0.5, 0.5, wood, 0, 4.6, BZ + 0.4);
    // Millstones, sacks of flour, a cart wheel on the wall, barrels, lanterns.
    for (const [x, y] of [[-12, 0.3], [-12, 0.75]]) cyl(g, 1.4, 0.4, T("#9a948a", { line: "#7e786e", every: 3 }), x, y, BZ + 2.6, "y", 16);
    for (let k = 0; k < 5; k++) cyl(g, 0.45, 1.0, T("#e8dcc0"), -6 + (k % 3) * 0.9, 0.5 + Math.floor(k / 3) * 0.9, BZ + 1.2 + (k % 2) * 0.3, "y", 8, 0.35);
    const wheel = new THREE.Group();
    wheel.position.set(8, 3, BZ + 0.3);
    g.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.1, 4, 16), wood);
    wheel.add(rim);
    for (let k = 0; k < 8; k++) { const s = box(wheel, 0.08, 2.8, 0.08, wood, 0, 0, 0); s.rotation.z = (k / 8) * Math.PI; }
    prop(g, "barrel", 14, BZ + 1.8, 2.4); prop(g, "barrel", 16, BZ + 1.6, 2.2); prop(g, "hay", -18, -6, 2.4); prop(g, "crate", 18, -5, 2.4);
    lights(g, false, "#ffd8a0");
  },
};

/** One of the newer worlds, by theme name; spots are its pedestal places. */
export function buildRoom(theme, spots) {
  const g = new THREE.Group();
  const outdoor = THEMES[theme](g);
  if (outdoor) lights(g, true);
  line(g, spots);
  return g;
}
