// Scrap Build Guide: the tendon robot hand on a desk. 1 unit = 3 cm; the fingers point to +x,
// the forearm runs back along -x. Words are in text/en.json under game.prosthetic.tut.* and .guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BLUE = "#3d5a80";
const PVC = "#E6E0D2";
const LINE = "#7fc8d8";
const BAND = "#b5652e";
const SKIN = "#b08a6e";
const Y = 1.3; // hand and forearm axis height
const FR = 0.28; // finger tube radius
const ROOTS = [[3.0, -1.05], [3.0, -0.35], [3.0, 0.35], [3.0, 1.05]];
const SEGS = [0.95, 0.75, 0.6];
const SERVO_X = [-1.3, -2.1, -2.9, -3.7, -4.5];

// Finger rays: [root x, z, direction x, direction z, segments].
function rays() {
  const r = ROOTS.map(([x, z]) => [x, z, 1, 0, SEGS]);
  r.push([1.0, 1.45, 0.6, 0.8, [0.8, 0.65]]);
  return r;
}
function fingers(k) {
  for (const [x0, z0, dx, dz, segs] of rays()) {
    let s = 0.05;
    for (const len of segs) {
      const a = [x0 + dx * s, Y, z0 + dz * s];
      const b = [x0 + dx * (s + len), Y, z0 + dz * (s + len)];
      k.rod(a, b, FR, PVC, 7);
      const h = s + len + 0.04;
      k.box(0.14, 0.04, 0.3, C.char, x0 + dx * h, Y + FR, z0 + dz * h, [0, Math.atan2(-dz, dx), 0]);
      s += len + 0.08;
    }
  }
}
function tip(x0, z0, dx, dz, segs) {
  const L = segs.reduce((a, b) => a + b + 0.08, 0.05) - 0.08;
  return [x0 + dx * L, z0 + dz * L];
}
function servo(k) {
  k.box(0.77, 0.4, 0.73, BLUE, 0, 0, 0);
  k.box(1.07, 0.07, 0.73, BLUE, 0, 0.12, 0);
  k.cyl(0.17, 0.12, C.white, 0.2, 0.26, 0, "y", 6);
  k.box(0.12, 0.04, 0.65, C.white, 0.2, 0.33, 0);
}

const pieces = {
  segments: {
    temp: true,
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (let i = 0; i < 14; i++) {
        const len = SEGS[i % 3] ?? 0.7;
        k.rod([0.2 + (i % 5) * 0.9, FR, -3.4 - Math.floor(i / 5) * 0.7], [0.2 + (i % 5) * 0.9 + len, FR, -3.4 - Math.floor(i / 5) * 0.7], FR, PVC, 7);
      }
    }),
  },
  palm: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(3.0, 0.4, 2.9, PVC, 1.5, Y, 0);
      for (const [x, z] of ROOTS) k.cyl(0.06, 0.42, C.char, 2.8, Y, z, "y", 5);
    }),
  },
  fingersLoose: {
    temp: true,
    from: [0, 0.6, 0],
    build: () => make((k) => fingers(k.sub(-0.5, -Y + FR, -4.2))),
  },
  fingers: { from: [0.7, 0, 0], build: () => make(fingers) },
  tendons: {
    noArrow: true,
    build: () => make((k) => {
      for (const r of rays()) {
        const [tx, tz] = tip(...r);
        k.path([[tx, Y - FR - 0.02, tz], [r[0], Y - FR - 0.02, r[1]], [0.2, Y - 0.25, r[1] * 0.5], [-0.3, Y - 0.25, r[1] * 0.3]], 0.02, LINE, 4);
      }
    }),
  },
  bands: {
    noArrow: true,
    build: () => make((k) => {
      for (const r of rays()) {
        const [tx, tz] = tip(...r);
        k.path([[r[0] - 0.4, Y + 0.22, r[1]], [r[0], Y + FR + 0.02, r[1]], [tx, Y + FR + 0.02, tz]], 0.04, BAND, 4);
      }
    }),
  },
  forearm: {
    from: [-0.9, 0, 0],
    build: () => make((k) => {
      const R = 1.2;
      for (const deg of [-72, -36, 0, 36, 72]) {
        const s = k.sub(-3.0, Y, 0, (deg * Math.PI) / 180, 0, 0);
        s.box(6.0, 0.1, 0.76, PVC, 0, -R, 0);
      }
      k.box(0.12, 1.2, 2.0, PVC, 0, Y - 0.25, 0);
    }),
  },
  servos: {
    from: [0, 0.9, 0],
    build: () => make((k) => {
      k.box(4.2, 0.08, 0.9, C.wood, -2.9, 0.42, 0);
      for (const x of SERVO_X) servo(k.sub(x, 0.67, 0));
    }),
  },
  tendonsIn: {
    noArrow: true,
    build: () => make((k) => {
      const zs = [-1.05, -0.35, 0.35, 1.05, 1.45];
      zs.forEach((z, i) => {
        const x = SERVO_X[i] + 0.2;
        k.path([[-0.3, Y - 0.25, z * 0.3], [-0.8, Y - 0.05, z * 0.15], [x + 0.25, 1.05, 0.05 * (i - 2)], [x, 1.0, 0.3]], 0.02, LINE, 4);
      });
    }),
  },
  brain: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(1.5, 0.12, 0.6, "#2f6f73", -5.4, 0.55, 0);
      k.box(0.3, 0.12, 0.25, C.steel, -6.1, 0.6, 0);
      k.box(2.0, 0.6, 1.9, C.char, -2.2, 0.3, -2.4);
      for (let i = 0; i < 4; i++) k.cyl(0.24, 1.7, "#5a7a3a", -2.2, 0.36, -3.1 + i * 0.47, "x", 6);
      k.box(2.2, 0.5, 1.1, C.dark, -5.0, 0.25, -2.4);
      k.path([[-5.0, 0.3, -1.85], [-5.8, 0.4, -1.0], [-6.15, 0.6, -0.1]], 0.04, C.char, 4);
    }),
  },
  wires: {
    noArrow: true,
    build: () => make((k) => {
      const W = "#c8693a";
      for (const x of SERVO_X) k.path([[x - 0.45, 0.75, -0.2], [x - 0.6, 0.6, -0.45], [-4.9, 0.66, -0.2]], 0.025, W, 4);
      k.path([[-2.2, 0.6, -1.45], [-2.6, 0.5, -0.7], [-3.0, 0.5, -0.4]], 0.03, "#8f3b32", 4);
    }),
  },
  sensor: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(0.9, 0.08, 0.7, "#8f3b32", -6.6, 0.05, 1.6);
      k.path([[-6.3, 0.1, 1.3], [-5.9, 0.5, 0.6], [-5.4, 0.66, 0.2]], 0.025, "#c8693a", 4);
    }),
  },
  pads: {
    temp: true,
    noArrow: true,
    build: () => make((k) => {
      for (let i = 0; i < 3; i++) {
        k.cyl(0.3, 0.04, C.white, -7.6 - i * 0.75, 0.02, 2.4, "y", 8);
        k.path([[-6.9, 0.08, 1.75], [-7.3 - i * 0.4, 0.06, 2.1], [-7.6 - i * 0.75, 0.06, 2.4]], 0.02, C.char, 4);
      }
    }),
  },
  userArm: {
    temp: true,
    from: [0, 0, 0.8],
    build: () => make((k) => {
      k.rod([-11.5, 0.55, 3.2], [-6.8, 0.55, 3.2], 0.55, SKIN, 8);
      k.sphere(0.55, SKIN, -6.8, 0.55, 3.2, 6);
      for (let i = 0; i < 3; i++) {
        k.cyl(0.3, 0.06, C.white, -7.6 - i * 0.75, 1.1, 3.2, "y", 8);
        k.path([[-6.9, 0.08, 1.75], [-7.3 - i * 0.4, 0.6, 2.6], [-7.6 - i * 0.75, 1.12, 3.0]], 0.02, C.char, 4);
      }
    }),
  },
};

export default {
  id: "prosthetic",
  level: "intermediate",
  pieces,
  parts: [
    { key: "pipe", icon: () => make((k) => { k.cyl(0.28, 1.6, PVC, 0, 0, 0, "x", 8); k.cyl(0.28, 0.6, PVC, 0.3, 0, 0.7, "x", 8); }) },
    { key: "line", icon: () => make((k) => { k.cyl(0.4, 0.3, LINE, 0, 0, 0, "z", 10); k.cyl(0.15, 0.34, C.char, 0, 0, 0, "z", 6); }) },
    { key: "band", icon: () => make((k) => { k.cyl(0.45, 0.06, BAND, 0, 0, 0, "y", 12); k.cyl(0.4, 0.07, "#262630", 0, 0, 0, "y", 12); }) },
    { key: "servo", icon: () => make((k) => servo(k)) },
    { key: "brain", buy: true, icon: () => make((k) => { k.box(1.5, 0.12, 0.6, "#2f6f73", 0, 0, 0); k.box(0.3, 0.12, 0.25, C.steel, -0.7, 0.05, 0); }) },
    { key: "emg", buy: true, icon: () => make((k) => {
      k.box(0.9, 0.08, 0.7, "#8f3b32", 0, 0, 0);
      for (let i = 0; i < 3; i++) k.cyl(0.25, 0.04, C.white, -0.8 + i * 0.6, -0.05, 0.9, "y", 8);
    }) },
    { key: "battery", icon: () => make((k) => {
      k.box(2.0, 0.6, 1.9, C.char, 0, 0, 0);
      for (let i = 0; i < 4; i++) k.cyl(0.24, 1.7, "#5a7a3a", 0, 0.1, -0.7 + i * 0.47, "x", 6);
      k.box(2.2, 0.5, 1.1, C.dark, 0, 0, 1.8);
    }) },
    { key: "forearm", icon: () => make((k) => { k.cyl(1.0, 3.0, PVC, 0, 0, 0, "x", 10); k.cyl(0.6, 0.3, PVC, 1.6, 0, 0, "x", 8); }) },
  ],
  tools: [
    { key: "hacksaw", icon: TOOLS.hacksaw },
    { key: "drill", icon: TOOLS.drill },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "dryer", icon: TOOLS.hairDryer },
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "scissors", icon: TOOLS.scissors },
  ],
  extraIcons: {
    sandpaper: TOOLS.sandpaper,
    tape: () => make((k) => { k.cyl(0.45, 0.25, C.light, 0, 0, 0, "z", 10); k.cyl(0.25, 0.27, C.warm, 0, 0, 0, "z", 8); }),
    palm: () => pieces.palm.build(),
    jumpers: TOOLS.jumpers,
  },
  overview: 6,
  steps: [
    { add: ["segments"], parts: [["pipe", 1], ["hacksaw", 1], ["sandpaper", 1]], tip: true, warn: true },
    { add: ["palm"], parts: [["pipe", 1], ["dryer", 1], ["drill", 1]], tip: true, warn: true },
    { add: ["fingersLoose"], parts: [["pipe", 14], ["tape", 1]], tip: true },
    { add: ["fingers"], parts: [["palm", 1], ["glue", 1]] },
    { add: ["tendons"], parts: [["line", 5], ["drill", 1]], tip: true },
    { add: ["bands"], parts: [["band", 5], ["glue", 1]], tip: true },
    { add: ["forearm"], parts: [["forearm", 1], ["hacksaw", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["servos"], parts: [["servo", 5], ["glue", 1]], tip: true },
    { add: ["tendonsIn"], parts: [["line", 5], ["scissors", 1]], tip: true },
    { add: ["brain"], parts: [["brain", 1], ["battery", 1]], tip: true },
    { add: ["wires"], parts: [["jumpers", 1], ["iron", 1]], tip: true, warn: true },
    { add: ["sensor", "pads"], parts: [["emg", 1]], tip: true, warn: true },
    { add: ["userArm"], parts: [["emg", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
