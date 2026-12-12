// Scrap Build Guide: a cardboard and popsicle-stick model house on a card base. 1 unit = 10 cm.
// Like the real house in the Civil Yard, the front is left open so the inside can be seen.
// Words are in text/en.json under game.house.tut.* and game.house.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const STICK = "#c9b48a";
const ROOF = "#8a7a6a";
const PAPER = "#d8c8a0";
const STRAW = "#5ab0d8";
const STRING = "#c84a3a";

const BX = 1.0; // half the footprint along x
const BZ = 0.7; // half the footprint along z
const Y0 = 0.19; // floor slab top
const Y1 = 1.19; // wall top
const YR = 1.79; // ridge

// A wall panel of card with one rectangular hole, along x (at z) or along z (at x).
function panel(k, axis, c, a, b, y0, y1, hole) {
  const put = (u0, u1, v0, v1) => {
    if (u1 - u0 < 0.005 || v1 - v0 < 0.005) return;
    if (axis === "x") k.box(u1 - u0, v1 - v0, 0.03, CARD, (u0 + u1) / 2, (v0 + v1) / 2, c);
    else k.box(0.03, v1 - v0, u1 - u0, CARD, c, (v0 + v1) / 2, (u0 + u1) / 2);
  };
  if (!hole) return put(a, b, y0, y1);
  const [h0, h1, hb, ht] = hole;
  put(a, h0, y0, y1);
  put(h1, b, y0, y1);
  put(h0, h1, y0, hb);
  put(h0, h1, ht, y1);
}
const BACK_HOLES = [[-0.6, -0.2, 0.55, 0.9], [0.2, 0.6, 0.55, 0.9]];
const RIGHT_HOLE = [-0.25, 0.25, 0.55, 0.9];
const DOOR = [-0.2, 0.2, Y0, 0.85];

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(3.0, 0.05, 2.4, CARD, 0, 0.025, 0)),
  },
  footing: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const z of [-BZ + 0.075, BZ - 0.075]) k.box(2 * BX, 0.1, 0.15, CARD, 0, 0.1, z);
      for (const x of [-BX + 0.075, BX - 0.075]) k.box(0.15, 0.1, 2 * BZ - 0.3, CARD, x, 0.1, 0);
    }),
  },
  slab: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(2 * BX, 0.04, 2 * BZ, "#a89c88", 0, 0.17, 0)),
  },
  longWalls: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const z of [-BZ + 0.05, BZ - 0.05]) {
        k.box(2 * BX, 0.06, 0.1, STICK, 0, Y0 + 0.03, z);
        k.box(2 * BX, 0.06, 0.1, STICK, 0, Y1 - 0.03, z);
        for (const x of [-0.95, -0.5, 0, 0.5, 0.95]) k.box(0.1, Y1 - Y0 - 0.12, 0.03, STICK, x, (Y0 + Y1) / 2, z);
      }
    }),
  },
  shortWalls: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const x of [-BX + 0.05, BX - 0.05]) {
        k.box(0.1, 0.06, 2 * BZ - 0.2, STICK, x, Y0 + 0.03, 0);
        k.box(0.1, 0.06, 2 * BZ - 0.2, STICK, x, Y1 - 0.03, 0);
        for (const z of [-0.5, 0, 0.5]) k.box(0.03, Y1 - Y0 - 0.12, 0.1, STICK, x, (Y0 + Y1) / 2, z);
      }
    }),
  },
  trusses: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) {
        k.bar([x, Y1 + 0.03, -BZ - 0.1], [x, Y1 + 0.03, BZ + 0.1], 0.03, 0.08, STICK);
        k.bar([x, Y1 + 0.03, -BZ - 0.1], [x, YR, 0], 0.03, 0.08, STICK);
        k.bar([x, Y1 + 0.03, BZ + 0.1], [x, YR, 0], 0.03, 0.08, STICK);
        k.bar([x, Y1 + 0.06, 0], [x, YR - 0.04, 0], 0.03, 0.08, STICK);
      }
    }),
  },
  roof: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) k.bar([0, YR + 0.05, 0], [0, Y1 - 0.01, s * (BZ + 0.2)], 2.3, 0.03, ROOF);
    }),
  },
  cladding: {
    from: [0, 0, -0.7],
    build: () => make((k) => {
      // Back wall with two windows (split into two halves, one hole each).
      panel(k, "x", -BZ - 0.02, -BX - 0.03, 0, Y0, Y1, BACK_HOLES[0]);
      panel(k, "x", -BZ - 0.02, 0, BX + 0.03, Y0, Y1, BACK_HOLES[1]);
      panel(k, "z", BX + 0.02, -BZ, BZ, Y0, Y1, RIGHT_HOLE);
      panel(k, "z", -BX - 0.02, -BZ, BZ, Y0, Y1, DOOR);
      // Gable triangles above the side walls, as stepped card strips.
      for (const x of [-BX - 0.02, BX + 0.02]) {
        for (let i = 0; i < 5; i++) {
          const y = Y1 + 0.06 + i * 0.12;
          const w = 2 * BZ * (1 - (i + 0.5) / 5.3);
          k.box(0.03, 0.12, w, CARD, x, y, 0);
        }
      }
    }),
  },
  windows: {
    from: [0, 0, -0.6],
    build: () => make((k) => {
      for (const [a, b, c, d] of BACK_HOLES) k.glass(k.box(b - a + 0.06, d - c + 0.06, 0.01, C.glass, (a + b) / 2, (c + d) / 2, -BZ + 0.0));
      k.glass(k.box(0.01, RIGHT_HOLE[3] - RIGHT_HOLE[2] + 0.06, 0.56, C.glass, BX - 0.0, 0.725, 0));
      k.box(0.02, DOOR[3] - DOOR[2], 0.4, "#6b4a2e", -BX - 0.05, (DOOR[2] + DOOR[3]) / 2, 0);
    }),
  },
  services: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.path([[-0.8, Y0, -0.6], [-0.8, 1.05, -0.6], [-0.3, 1.05, -0.6]], 0.03, STRAW, 6);
      k.path([[0.9, 1.12, 0.55], [0.9, 1.12, -0.6], [-0.9, 1.12, -0.6], [-0.9, 0.5, -0.6]], 0.012, STRING, 4);
      k.box(0.1, 0.14, 0.03, C.white, -0.9, 0.45, -0.6);
    }),
  },
  finishes: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(1.88, 0.01, 1.3, PAPER, 0, Y0 + 0.006, 0);
      for (const [a, b, c, d] of BACK_HOLES) {
        k.box(b - a + 0.08, 0.03, 0.03, C.white, (a + b) / 2, c - 0.02, -BZ - 0.05);
        k.box(b - a + 0.08, 0.03, 0.03, C.white, (a + b) / 2, d + 0.02, -BZ - 0.05);
      }
      k.box(0.03, 0.03, 0.58, C.white, BX + 0.05, RIGHT_HOLE[2] - 0.02, 0);
      k.box(0.03, 0.03, 0.58, C.white, BX + 0.05, RIGHT_HOLE[3] + 0.02, 0);
      k.box(0.5, 0.2, 0.3, "#3d5a80", 0.5, Y0 + 0.11, -0.4);
    }),
  },
};

export default {
  id: "house",
  level: "beginner",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "plastic", icon: () => make((k) => k.glass(k.box(1.0, 0.02, 0.8, C.glass, 0, 0, 0), 0.5)) },
    { key: "straw", icon: () => make((k) => k.cyl(0.05, 1.4, STRAW, 0, 0, 0, "x", 6)) },
    { key: "string", icon: () => make((k) => k.path([[-0.6, 0, 0], [-0.2, 0, 0.3], [0.2, 0, -0.2], [0.6, 0, 0.2]], 0.03, STRING, 4)) },
    { key: "paint", icon: () => make((k) => { k.cyl(0.35, 0.45, C.steel, 0, 0, 0, "y", 8); k.cyl(0.33, 0.05, "#3d5a80", 0, 0.23, 0, "y", 8); }) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "tape", icon: TOOLS.tape },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["card", 1], ["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["footing"], parts: [["card", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["slab"], parts: [["card", 1], ["glue", 1]], tip: true },
    { add: ["longWalls"], parts: [["stick", 18], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["shortWalls"], parts: [["stick", 10], ["glue", 1]], tip: true },
    { add: ["trusses"], parts: [["stick", 20], ["glue", 1]], tip: true },
    { add: ["roof"], parts: [["card", 1], ["ruler", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["cladding"], parts: [["card", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["windows"], parts: [["plastic", 1], ["scissors", 1], ["tape", 1]], tip: true },
    { add: ["services"], parts: [["straw", 1], ["string", 1], ["glue", 1]], tip: true },
    { add: ["finishes"], parts: [["paint", 1], ["card", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
