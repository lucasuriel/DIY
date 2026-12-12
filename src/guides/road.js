// Scrap Build Guide: a road in a clear plastic box, layer by layer: firm soil, gravel, sand and a
// dark top of coffee grounds and glue, shaped with a hump, then curbs, drains and lane lines.
// 1 unit = 10 cm. The road runs along x; the long sides of the box (z) are its edges.
// Words are in text/en.json under game.road.tut.* and game.road.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const SOIL = "#5a4330";
const GRAVEL = "#9a9284";
const SAND = "#d8c08a";
const TOP = "#2e2a28";
const STICK = "#c9b48a";
const STRAW = "#5ab0d8";
const PAPER = "#E6E0D2";

const BX = 1.5; // half the box length
const BZ = 1.0; // half the box width
const H = 1.2; // box height
const Y_SOIL = 0.42;
const Y_GRAVEL = 0.72;
const Y_SAND = 0.92;
const CROWN = 1.03; // top of the dark layer in the middle
const EDGE = 0.96; // top of the dark layer at the sides
const DX = 1.0; // the drain gaps, near one end of each long side
const yTop = (z) => CROWN - (CROWN - EDGE) * Math.abs(z) / BZ;

const pieces = {
  container: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.glass(k.box(2 * BX, 0.02, 2 * BZ, C.glass, 0, 0.01, 0), 0.35);
      for (const s of [-1, 1]) {
        k.glass(k.box(2 * BX, H, 0.02, C.glass, 0, H / 2, s * BZ), 0.22);
        k.glass(k.box(0.02, H, 2 * BZ, C.glass, s * BX, H / 2, 0), 0.22);
      }
    }),
  },
  holes: {
    from: [0, 0, 0.8],
    build: () => make((k) => {
      for (const s of [-1, 1]) k.cyl(0.05, 0.03, C.char, DX, EDGE + 0.02, s * (BZ + 0.012), "z", 8);
    }),
  },
  soil: {
    from: [0, 0.8, 0],
    build: () => make((k) => k.box(2 * BX - 0.04, Y_SOIL - 0.02, 2 * BZ - 0.04, SOIL, 0, (Y_SOIL + 0.02) / 2, 0)),
  },
  gravel: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(2 * BX - 0.04, Y_GRAVEL - Y_SOIL, 2 * BZ - 0.04, GRAVEL, 0, (Y_SOIL + Y_GRAVEL) / 2, 0);
      // A few stones showing through the front wall.
      for (let i = 0; i < 9; i++) k.box(0.09, 0.07, 0.04, i % 2 ? "#7e776b" : "#b3aa9d", -1.3 + i * 0.32, Y_SOIL + 0.08 + (i % 3) * 0.08, BZ - 0.03);
    }),
  },
  sand: {
    from: [0, 0.8, 0],
    build: () => make((k) => k.box(2 * BX - 0.04, Y_SAND - Y_GRAVEL, 2 * BZ - 0.04, SAND, 0, (Y_GRAVEL + Y_SAND) / 2, 0)),
  },
  top: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      // Two gently sloping halves, high in the middle: the hump.
      for (const s of [-1, 1]) k.bar([0, (CROWN + Y_SAND) / 2, 0], [0, (EDGE + Y_SAND) / 2 - 0.01, s * (BZ - 0.02)], 2 * BX - 0.04, CROWN - Y_SAND, TOP);
    }),
  },
  curbs: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      // Sticks on edge along both long sides, with a gap at each drain.
      for (const s of [-1, 1]) {
        const z = s * (BZ - 0.04);
        const y = EDGE + 0.05;
        k.box(DX - 0.1 + BX - 0.02, 0.12, 0.025, STICK, (-BX + 0.02 + DX - 0.1) / 2, y, z);
        k.box(BX - 0.02 - DX - 0.1, 0.12, 0.025, STICK, (DX + 0.1 + BX - 0.02) / 2, y, z);
      }
    }),
  },
  drains: {
    from: [0, 0, 0.8],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        k.cyl(0.04, 0.4, STRAW, DX, EDGE + 0.02, s * (BZ + 0.14), "z", 6);
        k.cyl(0.2, 0.4, C.white, DX, 0.2, s * (BZ + 0.45), "y", 8, 0.24);
        k.cyl(0.17, 0.02, C.char, DX, 0.41, s * (BZ + 0.45), "y", 8);
      }
    }),
  },
  markings: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of [-1.15, -0.55, 0.05, 0.65]) k.box(0.35, 0.01, 0.05, PAPER, x, CROWN + 0.006, 0);
      for (const s of [-1, 1]) k.box(2 * BX - 0.1, 0.01, 0.04, PAPER, 0, yTop(0.8) + 0.006, s * 0.8, [s * 0.07, 0, 0]);
    }),
  },
};

export default {
  id: "road",
  level: "beginner",
  pieces,
  parts: [
    { key: "box", icon: () => make((k) => k.glass(k.box(1.4, 0.8, 1.0, C.glass, 0, 0, 0), 0.4)) },
    { key: "soil", icon: () => make((k) => { k.box(1.2, 0.3, 0.9, SOIL, 0, 0, 0); k.box(0.6, 0.2, 0.5, SOIL, 0.1, 0.22, 0); }) },
    { key: "gravel", icon: () => make((k) => { for (let i = 0; i < 9; i++) k.box(0.28, 0.2, 0.26, i % 2 ? "#7e776b" : GRAVEL, -0.4 + (i % 3) * 0.4, (i > 5 ? 0.2 : 0), -0.3 + Math.floor(i / 3) * 0.3, [0, i * 0.5, 0]); }) },
    { key: "sand", icon: () => make((k) => { k.cyl(0.6, 0.3, SAND, 0, 0, 0, "y", 8, 0.2); }) },
    { key: "coffee", icon: () => make((k) => { k.cyl(0.35, 0.5, C.steel, 0, 0, 0, "y", 8); k.cyl(0.33, 0.05, TOP, 0, 0.25, 0, "y", 8); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "straw", icon: () => make((k) => k.cyl(0.05, 1.4, STRAW, 0, 0, 0, "x", 6)) },
    { key: "paper", icon: () => make((k) => { k.box(1.2, 0.02, 0.8, PAPER, 0, 0, 0); k.box(1.0, 0.03, 0.08, C.light, 0, 0.02, 0.2); }) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "pva", icon: () => make((k) => { k.cyl(0.25, 0.8, C.white, 0, 0, 0, "y", 8); k.cone(0.12, 0.3, C.warm, 0, 0.55, 0, "y", 6); }) },
    { key: "gloves", icon: TOOLS.gloves },
    { key: "jug", icon: TOOLS.jug },
  ],
  overview: 6,
  steps: [
    { add: ["container"], parts: [["box", 1], ["ruler", 1]], tip: true },
    { add: ["holes"], parts: [["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["soil"], parts: [["soil", 1], ["gloves", 1]], tip: true, warn: true },
    { add: ["gravel"], parts: [["gravel", 1], ["gloves", 1]], tip: true },
    { add: ["sand"], parts: [["sand", 1], ["ruler", 1]], tip: true },
    { add: ["top"], parts: [["coffee", 1], ["pva", 1], ["gloves", 1]], tip: true, warn: true },
    { add: ["curbs"], parts: [["stick", 8], ["pva", 1]], tip: true },
    { add: ["drains"], parts: [["straw", 2], ["knife", 1]], tip: true, warn: true },
    { add: ["markings"], parts: [["paper", 1], ["pva", 1]], tip: true },
    { add: [], parts: [["jug", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
