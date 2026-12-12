// Scrap Build Guide: the scrap go-kart. 1 unit = 0.5 m, front is +x, the frame is 1.5 m x 0.8 m.
// Words are in text/en.json under game.car.tut.* and game.car.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const RAIL = 0.55; // frame tube height
const AXLE = [-1.3, 0.4]; // rear axle x, y
const FRONT = 1.3;
const WR = 0.4; // wheel radius
const S = [-1.2, 1.0]; // engine clutch centre x, y
const CHAIN_Z = 0.62;
const RED = "#8f3b32";

function wheel(k, x, y, z) {
  k.cyl(WR, 0.26, C.rubber, x, y, z, "z", 12);
  k.cyl(WR * 0.55, 0.28, C.light, x, y, z, "z", 8);
  k.cyl(0.06, 0.3, C.char, x, y, z, "z", 6);
}
function frameRails(k) {
  const y = RAIL;
  const T = 0.045;
  k.path([[-1.5, y, -0.8], [1.5, y, -0.8], [1.5, y, 0.8], [-1.5, y, 0.8], [-1.5, y, -0.8]], T, C.steel, 6);
  for (const x of [1.0, 0.1, -0.6]) k.rod([x, y, -0.8], [x, y, 0.8], T, C.steel, 6);
}
function seat(k) {
  k.box(0.85, 0.12, 0.85, C.char, -0.25, RAIL + 0.15, 0);
  k.box(0.12, 0.8, 0.85, C.char, -0.75, RAIL + 0.5, 0, [0, 0, -0.25]);
  for (const [x, z] of [[0.05, 0.35], [0.05, -0.35], [-0.55, 0.35], [-0.55, -0.35]]) k.box(0.06, 0.1, 0.06, C.dark, x, RAIL + 0.06, z);
}
function engine(k) {
  k.box(0.5, 0.06, 0.75, C.steel, -1.2, 0.74, 0.3);
  for (const [x, z] of [[-1.42, -0.05], [-1.42, 0.62], [-0.98, -0.05], [-0.98, 0.62]]) k.box(0.05, 0.18, 0.05, C.steel, x, 0.64, z);
  k.box(0.5, 0.55, 0.45, RED, -1.2, 1.05, 0.28);
  k.box(0.32, 0.18, 0.3, C.dark, -1.2, 1.42, 0.2);
  k.cyl(0.18, 0.1, C.char, -1.2, 1.05, 0.0, "z", 8);
  k.cyl(0.05, 0.3, C.steel, -0.92, 1.1, 0.35, "x", 5);
  k.cyl(0.035, 0.18, C.steel, S[0], S[1], 0.55, "z", 5);
}
function chain(k) {
  const z = CHAIN_Z;
  k.cyl(0.1, 0.08, C.dark, S[0], S[1], z, "z", 8);
  k.path([[-1.29, 1.02, z], [-1.58, 0.42, z], [-1.5, 0.2, z], [-1.3, 0.12, z], [-1.1, 0.2, z], [-1.02, 0.42, z], [-1.11, 1.02, z], [-1.2, 1.1, z], [-1.29, 1.02, z]], 0.018, C.char, 4);
}

const pieces = {
  tubes: {
    temp: true,
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (let i = 0; i < 2; i++) k.rod([-1.5, 0.05, -0.5 + i * 0.14], [1.5, 0.05, -0.5 + i * 0.14], 0.045, C.steel, 6);
      for (let i = 0; i < 5; i++) k.rod([-0.8, 0.05, 0.1 + i * 0.14], [0.8, 0.05, 0.1 + i * 0.14], 0.045, C.steel, 6);
    }),
  },
  frame: { from: [0, 0.8, 0], build: () => make(frameRails) },
  axle: {
    from: [0, 0, 1.6],
    build: () => make((k) => {
      for (const z of [-0.6, 0.6]) {
        k.box(0.2, 0.1, 0.32, C.char, AXLE[0], RAIL - 0.08, z);
        k.box(0.14, 0.14, 0.14, C.char, AXLE[0], AXLE[1] + 0.05, z);
      }
      k.cyl(0.05, 2.3, C.steel, AXLE[0], AXLE[1], 0, "z", 6);
    }),
  },
  sprocket: {
    from: [0, 0, 0.8],
    build: () => make((k) => {
      k.cyl(0.28, 0.03, C.brass, AXLE[0], AXLE[1], CHAIN_Z, "z", 14);
      k.cyl(0.08, 0.08, C.char, AXLE[0], AXLE[1], CHAIN_Z, "z", 6);
    }),
  },
  brake: {
    from: [0, 0, -0.8],
    build: () => make((k) => {
      k.cyl(0.2, 0.02, C.light, AXLE[0], AXLE[1], -0.35, "z", 12);
      k.box(0.12, 0.16, 0.1, C.dark, AXLE[0] + 0.02, AXLE[1] + 0.2, -0.35);
      k.box(0.06, 0.2, 0.06, C.steel, AXLE[0] + 0.02, RAIL - 0.1, -0.35);
    }),
  },
  spindles: {
    from: [0.8, 0, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        k.box(0.14, 0.1, 0.16, C.steel, FRONT, RAIL, 0.84 * s);
        k.cyl(0.04, 0.3, C.char, FRONT, 0.47, 0.86 * s, "y", 6);
        k.cyl(0.035, 0.26, C.steel, FRONT, WR, 0.98 * s, "z", 5);
        k.rod([FRONT, 0.42, 0.86 * s], [FRONT - 0.25, 0.42, 0.72 * s], 0.025, C.steel, 4);
      }
    }),
  },
  tierods: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        k.rod([FRONT - 0.25, 0.42, 0.72 * s], [0.95, 0.42, 0.05 * s], 0.022, C.light, 5);
        k.sphere(0.035, C.char, FRONT - 0.25, 0.42, 0.72 * s, 5);
      }
    }),
  },
  steering: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(0.12, 0.08, 0.16, C.char, 0.95, 0.42, 0);
      k.rod([0.95, 0.42, 0], [0.4, 1.3, 0], 0.03, C.steel, 6);
      k.box(0.12, 0.08, 0.12, C.char, 0.8, RAIL + 0.12, 0);
      const w = k.frame([0.4, 1.3, 0], [0.85, 0.53, 0], [-0.53, 0.85, 0]);
      w.cyl(0.26, 0.04, C.rubber, 0, 0, 0, "y", 10);
      w.cyl(0.07, 0.06, C.char, 0, 0, 0, "y", 6);
      w.box(0.5, 0.02, 0.04, C.char, 0, 0, 0);
    }),
  },
  seat: { from: [0, 0.9, 0], build: () => make(seat) },
  engine: { from: [0, 0.9, 0], build: () => make(engine) },
  chain: { from: [0, 0, 0.7], build: () => make(chain) },
  pedals: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(0.06, 0.3, 0.14, C.char, 1.22, RAIL + 0.12, 0.25, [0, 0, -0.35]);
      k.box(0.06, 0.3, 0.14, C.char, 1.22, RAIL + 0.12, -0.25, [0, 0, -0.35]);
      k.path([[1.2, RAIL + 0.05, 0.25], [0.6, RAIL + 0.02, 0.72], [-0.9, RAIL + 0.02, 0.72], [-1.0, 1.0, 0.55], [-1.0, 1.4, 0.32]], 0.015, C.dark, 4);
      k.path([[1.2, RAIL + 0.05, -0.25], [0.6, RAIL + 0.02, -0.72], [-1.1, RAIL + 0.02, -0.72], [-1.28, AXLE[1] + 0.25, -0.38]], 0.015, C.dark, 4);
    }),
  },
  wheelsL: {
    from: [0, 0, 0.8],
    build: () => make((k) => { wheel(k, AXLE[0], AXLE[1], 1.05); wheel(k, FRONT, WR, 1.05); }),
  },
  wheelsR: {
    from: [0, 0, -0.8],
    build: () => make((k) => { wheel(k, AXLE[0], AXLE[1], -1.05); wheel(k, FRONT, WR, -1.05); }),
  },
  helmet: {
    temp: true,
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.sphere(0.28, RED, 0.6, 0.0, 1.7, 8, true);
      k.box(0.06, 0.1, 0.38, C.char, 0.85, 0.12, 1.7, [0, 0, 0.3]);
    }),
  },
};

export default {
  id: "car",
  level: "advanced",
  pieces,
  parts: [
    { key: "tube", icon: () => make((k) => { for (let i = 0; i < 3; i++) k.rod([-0.8, i * 0.1, i * 0.12], [0.8, i * 0.1, i * 0.12], 0.05, C.steel, 6); }) },
    { key: "engine", icon: () => make((k) => {
      k.box(0.5, 0.55, 0.45, RED, 0, 0.27, 0);
      k.box(0.32, 0.18, 0.3, C.dark, 0, 0.64, -0.08);
      k.cyl(0.18, 0.1, C.char, 0, 0.27, -0.27, "z", 8);
    }) },
    { key: "clutch", buy: true, icon: () => make((k) => {
      k.cyl(0.3, 0.25, C.char, 0, 0, 0, "z", 10);
      k.cyl(0.18, 0.1, C.brass, 0, 0, 0.17, "z", 12);
    }) },
    { key: "chain", icon: () => make((k) => {
      k.path([[-0.5, 0.15, 0], [0.5, 0.25, 0], [0.6, 0, 0], [0.5, -0.25, 0], [-0.5, -0.15, 0], [-0.6, 0, 0], [-0.5, 0.15, 0]], 0.03, C.char, 4);
    }) },
    { key: "axle", buy: true, icon: () => make((k) => {
      k.cyl(0.05, 2.0, C.steel, 0, 0, 0, "x", 6);
      for (const x of [-0.5, 0.5]) k.box(0.15, 0.2, 0.3, C.char, x, 0, 0);
    }) },
    { key: "wheel", icon: () => make((k) => wheel(k, 0, 0, 0)) },
    { key: "steer", buy: true, icon: () => pieces.steering.build() },
    { key: "brake", buy: true, icon: () => make((k) => {
      k.cyl(0.4, 0.03, C.light, 0, 0, 0, "z", 12);
      k.box(0.22, 0.3, 0.16, C.dark, 0.05, 0.35, 0);
    }) },
    { key: "seat", icon: () => make((k) => seat(k)) },
  ],
  tools: [
    { key: "grinder", icon: TOOLS.grinder },
    { key: "drill", icon: TOOLS.drill },
    { key: "wrench", icon: TOOLS.wrench },
    { key: "welder", icon: TOOLS.welder },
    { key: "tape", icon: TOOLS.tape },
    { key: "file", icon: TOOLS.file },
    { key: "safety", icon: TOOLS.safety },
    { key: "helmet", icon: TOOLS.helmet },
  ],
  extraIcons: {
    bearing: () => make((k) => { k.box(0.3, 0.12, 0.6, C.char, 0, 0, 0); k.cyl(0.14, 0.26, C.char, 0, 0.15, 0, "z", 8); }),
    sprocket: () => make((k) => { k.cyl(0.4, 0.04, C.brass, 0, 0, 0, "z", 14); k.cyl(0.1, 0.1, C.char, 0, 0, 0, "z", 6); }),
    tierod: () => make((k) => { k.rod([-0.6, 0, 0], [0.6, 0, 0], 0.03, C.light, 5); k.sphere(0.06, C.char, -0.6, 0, 0, 5); k.sphere(0.06, C.char, 0.6, 0, 0, 5); }),
    spindle: () => make((k) => { k.cyl(0.05, 0.4, C.char, 0, 0, 0, "y", 6); k.cyl(0.04, 0.4, C.steel, 0.2, -0.1, 0, "x", 5); }),
    cable: () => make((k) => k.path([[-0.6, 0, 0], [-0.2, 0.3, 0], [0.2, -0.2, 0], [0.6, 0.1, 0]], 0.025, C.dark, 4)),
    bolts: () => make((k) => { for (let i = 0; i < 3; i++) { k.cyl(0.06, 0.4, C.steel, i * 0.25 - 0.25, 0, 0, "y", 6); k.cyl(0.1, 0.06, C.steel, i * 0.25 - 0.25, 0.22, 0, "y", 6); } }),
  },
  overview: 6,
  steps: [
    { add: ["tubes"], parts: [["tube", 1], ["grinder", 1], ["file", 1]], tip: true, warn: true },
    { add: ["frame"], parts: [["welder", 1], ["safety", 1]], tip: true, warn: true },
    { add: ["axle"], parts: [["axle", 1], ["bearing", 2], ["wrench", 1]], tip: true },
    { add: ["sprocket"], parts: [["sprocket", 1], ["wrench", 1]], tip: true },
    { add: ["brake"], parts: [["brake", 1], ["wrench", 1]], warn: true },
    { add: ["spindles"], parts: [["spindle", 2], ["drill", 1]], tip: true },
    { add: ["steering"], parts: [["steer", 1], ["drill", 1]] },
    { add: ["tierods"], parts: [["tierod", 2], ["wrench", 1]], tip: true },
    { add: ["seat"], parts: [["seat", 1], ["drill", 1]], tip: true },
    { add: ["engine"], parts: [["engine", 1], ["bolts", 4]], warn: true },
    { add: ["chain"], parts: [["clutch", 1], ["chain", 1]], tip: true, warn: true },
    { add: ["pedals"], parts: [["cable", 2]], tip: true, warn: true },
    { add: ["wheelsL", "wheelsR"], parts: [["wheel", 4], ["wrench", 1]], tip: true },
    { add: ["helmet"], parts: [["helmet", 1], ["wrench", 1]], warn: true },
  ],
  tests: 4,
};
