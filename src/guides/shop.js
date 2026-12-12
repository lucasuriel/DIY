// Scrap Build Guide: a cardboard-box shop with drinking-straw columns and a clear plastic
// shopfront, on a card base. 1 unit = 10 cm. Like the real shop in the Civil Yard, the straw
// columns stand only round the edge and the card beams span across, so the floor is open inside.
// Words are in text/en.json under game.shop.tut.* and game.shop.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const SLAB = "#a89c88";
const STRAW = "#5ab0d8";
const STRING = "#c84a3a";
const DECK = "#8a7a6a";
const FASCIA = "#2f6f73";
const GOODS = ["#c8693a", "#3d5a80", "#e0c050", "#5a8a5a"];

const BX = 1.4; // half the footprint along x
const BZ = 0.9; // half the footprint along z
const Y0 = 0.1; // slab top
const Y1 = 1.1; // straw tops
const YW = 1.3; // wall panel tops
const YF = 0.85; // top of the plastic shopfront
const XS = [-1.35, -0.45, 0.45, 1.35]; // straw column lines
const ZS = [-0.85, 0.85];
const DOOR = [-0.2, 0.2];

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(3.2, 0.05, 2.6, CARD, 0, 0.025, 0)),
  },
  slab: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(2 * BX, 0.025, 2 * BZ, CARD, 0, 0.0625, 0);
      k.box(2 * BX, 0.025, 2 * BZ, SLAB, 0, 0.0875, 0);
    }),
  },
  columns: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const x of XS) for (const z of ZS) k.cyl(0.035, Y1 - Y0, STRAW, x, (Y0 + Y1) / 2, z, "y", 6);
    }),
  },
  beams: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const x of XS) k.box(0.1, 0.06, 2 * BZ, CARD, x, Y1 + 0.03, 0);
      for (const z of ZS) k.box(2 * BX, 0.06, 0.1, CARD, 0, Y1 + 0.03, z);
    }),
  },
  bracing: {
    from: [0, 0, -0.6],
    build: () => make((k) => {
      k.path([[-0.45, Y0 + 0.05, -0.87], [0.45, Y1 - 0.05, -0.87]], 0.012, STRING, 4);
      k.path([[0.45, Y0 + 0.05, -0.87], [-0.45, Y1 - 0.05, -0.87]], 0.012, STRING, 4);
      for (const s of [-1, 1]) {
        k.path([[s * 1.37, Y0 + 0.05, -0.85], [s * 1.37, Y1 - 0.05, 0.85]], 0.012, STRING, 4);
        k.path([[s * 1.37, Y0 + 0.05, 0.85], [s * 1.37, Y1 - 0.05, -0.85]], 0.012, STRING, 4);
      }
    }),
  },
  roof: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(2 * BX + 0.06, 0.03, 2 * BZ + 0.06, DECK, 0, Y1 + 0.075, 0);
      for (let x = -1.35; x <= 1.36; x += 0.15) k.box(0.04, 0.02, 2 * BZ + 0.04, CARD, x, Y1 + 0.1, 0);
    }),
  },
  walls: {
    from: [0, 0, -0.7],
    build: () => make((k) => {
      k.box(2 * BX + 0.08, YW - Y0, 0.03, CARD, 0, (Y0 + YW) / 2, -BZ - 0.03);
      for (const s of [-1, 1]) k.box(0.03, YW - Y0, 2 * BZ + 0.06, CARD, s * (BX + 0.03), (Y0 + YW) / 2, 0);
      k.box(2 * BX + 0.08, YW - YF, 0.03, CARD, 0, (YF + YW) / 2, BZ + 0.03);
      k.box(2 * BX + 0.08, 0.08, 0.01, FASCIA, 0, 1.05, BZ + 0.05);
    }),
  },
  shopfront: {
    from: [0, 0, 0.7],
    build: () => make((k) => {
      for (const [a, b] of [[-BX, DOOR[0]], [DOOR[1], BX]]) k.glass(k.box(b - a, YF - Y0, 0.01, C.glass, (a + b) / 2, (Y0 + YF) / 2, BZ + 0.01), 0.35);
      k.glass(k.box(DOOR[1] - DOOR[0], YF - 0.6, 0.01, C.glass, 0, (0.6 + YF) / 2, BZ + 0.01), 0.35);
      for (const x of [-1.0, -0.6, DOOR[0], DOOR[1], 0.6, 1.0]) k.box(0.03, YF - Y0, 0.02, C.white, x, (Y0 + YF) / 2, BZ + 0.025);
      k.box(DOOR[1] - DOOR[0], 0.03, 0.02, C.white, 0, 0.6, BZ + 0.025);
    }),
  },
  shelves: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of [-0.9, -0.3, 0.3]) {
        k.box(0.14, 0.35, 0.7, CARD, x, Y0 + 0.175, -0.25);
        for (const y of [0.18, 0.3, 0.42]) k.box(0.2, 0.015, 0.7, C.white, x, y, -0.25);
      }
      k.box(2.2, 0.4, 0.1, CARD, 0, Y0 + 0.2, -0.8);
    }),
  },
  counter: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(0.15, 0.22, 0.45, "#8B6B4A", 1.0, Y0 + 0.11, 0.4);
      k.box(0.08, 0.05, 0.08, C.char, 1.0, Y0 + 0.245, 0.4);
      let i = 0;
      for (const x of [-0.9, -0.3, 0.3]) for (const y of [0.2, 0.32, 0.44]) for (const z of [-0.5, -0.25, 0]) k.box(0.18, 0.06, 0.1, GOODS[i++ % 4], x, y + 0.02, z);
    }),
  },
};

export default {
  id: "shop",
  level: "beginner",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.4, 0.9, 1.0, CARD, 0, 0, 0); k.box(1.42, 0.04, 0.2, "#c9b48a", 0, 0.45, 0); }) },
    { key: "straw", icon: () => make((k) => { k.cyl(0.05, 1.4, STRAW, 0, 0, 0, "x", 6); k.cyl(0.05, 1.4, STRAW, 0, 0.12, 0.1, "x", 6); }) },
    { key: "plastic", icon: () => make((k) => k.glass(k.box(1.0, 0.02, 0.8, C.glass, 0, 0, 0), 0.5)) },
    { key: "string", icon: () => make((k) => k.path([[-0.6, 0, 0], [-0.2, 0, 0.3], [0.2, 0, -0.2], [0.6, 0, 0.2]], 0.03, STRING, 4)) },
    { key: "paint", icon: () => make((k) => { k.cyl(0.35, 0.45, C.steel, 0, 0, 0, "y", 8); k.cyl(0.33, 0.05, FASCIA, 0, 0.23, 0, "y", 8); }) },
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
    { add: ["slab"], parts: [["card", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["columns"], parts: [["straw", 8], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["beams"], parts: [["card", 1], ["ruler", 1], ["glue", 1]], tip: true },
    { add: ["bracing"], parts: [["string", 1], ["tape", 1]], tip: true },
    { add: ["roof"], parts: [["card", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["walls"], parts: [["card", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["shopfront"], parts: [["plastic", 1], ["scissors", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["shelves"], parts: [["card", 1], ["glue", 1]], tip: true },
    { add: ["counter"], parts: [["card", 1], ["paint", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
