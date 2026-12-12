// Scrap Build Guide: a water bottle rocket. 1 unit = 10 cm. A 2 litre fizzy-drink bottle stands
// nose up on a stand of two bricks and a board, with card fins round its neck end, a cut bottle top
// as the nose (clay inside) over a payload bay holding a folded paper satellite, a bung with a ball needle in the neck, and a bike pump's hose clipped to
// the needle. Words are in text/en.json under game.rocket.tut.* and game.rocket.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOTTLE = "#a9c6d0";
const CARD = "#b08a5a";
const CLAY = "#d0503a";
const CORK = "#a07850";
const PUMP = "#2f6fb0";
const BRICK = "#a5523a";
const WOOD = "#8B7B66";
const WATER = "#3b8fe0";

const R = 0.5; // bottle radius
const NECK = 0.95; // where the neck meets the shoulder
const MOUTH = 0.55; // bottle mouth (bottom, upside down)
const TOP = 3.6; // bottle base, now the top
const BAY = 0.6; // payload bay height, between the bottle and the nose
const SAT = "#c9a227";
const CELL = "#2a4a8a";

function body(k) {
  k.glass(k.cyl(R, TOP - NECK - 0.35, BOTTLE, 0, NECK + 0.35 + (TOP - NECK - 0.35) / 2, 0, "y", 12), 0.45);
  k.glass(k.cyl(0.13, 0.35, BOTTLE, 0, NECK + 0.175, 0, "y", 12, R), 0.45);
  k.glass(k.cyl(0.13, NECK - MOUTH, BOTTLE, 0, (MOUTH + NECK) / 2, 0, "y", 8), 0.45);
}

const pieces = {
  stand: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(0.9, 0.5, 0.45, BRICK, -0.75, 0.25, 0);
      k.box(0.9, 0.5, 0.45, BRICK, 0.75, 0.25, 0);
      // The board across the bricks, with a slot the neck drops into.
      k.box(0.95, 0.06, 1.1, WOOD, -0.72, 0.53, 0);
      k.box(0.95, 0.06, 1.1, WOOD, 0.72, 0.53, 0);
      k.box(0.5, 0.06, 0.38, WOOD, 0, 0.53, 0.36);
      k.box(0.5, 0.06, 0.38, WOOD, 0, 0.53, -0.36);
    }),
  },
  body: {
    from: [0, 1.2, 0],
    build: () => make((k) => body(k)),
  },
  fins: {
    from: [0.9, 0.3, 0.9],
    build: () => make((k) => {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const s = k.sub(0, 0, 0, 0, -a, 0);
        // A swept fin: a tall strip on the bottle and a shorter strip at the tip, joined.
        s.box(0.42, 0.7, 0.05, CARD, R + 0.21, 1.6, 0);
        s.box(0.42, 0.35, 0.05, CARD, R + 0.21, 1.1, 0, [0, 0, 0.45]);
        s.box(0.08, 1.1, 0.07, "#c9b48a", R + 0.02, 1.45, 0);
      }
    }),
  },
  payload: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      // A ring cut from the second bottle's middle: the bay. Inside, a card satellite with its
      // panels folded flat against its sides, ready to swing open.
      k.glass(k.cyl(R, BAY, BOTTLE, 0, TOP + BAY / 2, 0, "y", 12), 0.35);
      k.cyl(R + 0.01, 0.1, "#c9b48a", 0, TOP + 0.02, 0, "y", 12);
      k.box(0.36, 0.36, 0.36, SAT, 0, TOP + 0.26, 0);
      for (const s of [-1, 1]) k.box(0.02, 0.32, 0.34, CELL, s * 0.2, TOP + 0.26, 0);
      k.cyl(0.03, 0.12, C.steel, 0, TOP + 0.5, 0, "y", 4);
    }),
  },
  nose: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.glass(k.cone(R, 1.0, BOTTLE, 0, TOP + BAY + 0.5, 0, "y", 12), 0.5);
      k.sphere(0.26, CLAY, 0, TOP + BAY + 0.3, 0, 6);
      k.cyl(R + 0.01, 0.1, "#c9b48a", 0, TOP + BAY + 0.02, 0, "y", 12);
    }),
  },
  bung: {
    from: [0, -0.5, 0.6],
    build: () => make((k) => {
      k.cyl(0.14, 0.25, CORK, 0, MOUTH - 0.05, 0, "y", 8, 0.12);
      k.cyl(0.02, 0.5, C.steel, 0, MOUTH - 0.05, 0, "y", 4);
    }),
  },
  water: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.glass(k.cyl(0.12, NECK - MOUTH - 0.05, WATER, 0, (MOUTH + 0.1 + NECK) / 2, 0, "y", 8), 0.65);
      k.glass(k.cyl(0.11, 0.33, WATER, 0, NECK + 0.17, 0, "y", 12, R - 0.03), 0.65);
      k.glass(k.cyl(R - 0.04, 0.7, WATER, 0, NECK + 0.35 + 0.35, 0, "y", 12), 0.65);
    }),
  },
  pump: {
    from: [0.8, 0, 0.8],
    build: () => make((k) => {
      k.path([[0, MOUTH - 0.3, 0], [0.1, 0.1, 0.5], [1.2, 0.06, 1.4], [2.0, 0.06, 1.4], [2.2, 0.3, 1.4]], 0.035, C.rubber, 5);
      k.box(0.8, 0.06, 0.25, PUMP, 2.2, 0.03, 1.4);
      k.cyl(0.16, 1.4, PUMP, 2.2, 0.75, 1.4, "y", 8);
      k.cyl(0.04, 0.4, C.steel, 2.2, 1.6, 1.4, "y", 5);
      k.box(0.7, 0.1, 0.1, C.char, 2.2, 1.82, 1.4);
      k.cyl(0.14, 0.05, C.white, 2.38, 0.55, 1.4, "x", 10);
    }),
  },
};

export default {
  id: "rocket",
  level: "beginner",
  pieces,
  parts: [
    { key: "bottle", icon: () => make((k) => { k.glass(k.cyl(0.35, 1.1, BOTTLE, 0, 0, 0, "y", 10), 0.5); k.glass(k.cyl(0.35, 0.3, BOTTLE, 0, 0.7, 0, "y", 10, 0.1), 0.5); k.cyl(0.11, 0.12, CLAY, 0, 0.9, 0, "y", 8); }) },
    { key: "top", icon: () => make((k) => k.glass(k.cone(0.4, 0.8, BOTTLE, 0, 0, 0, "y", 10), 0.5)) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "clay", icon: () => make((k) => { k.sphere(0.35, CLAY, -0.2, 0, 0, 6); k.sphere(0.25, CLAY, 0.3, -0.05, 0.1, 6); }) },
    { key: "bung", icon: () => make((k) => k.cyl(0.35, 0.5, CORK, 0, 0, 0, "y", 8, 0.28)) },
    { key: "needle", icon: () => make((k) => { k.cyl(0.03, 1.0, C.steel, 0.1, 0, 0, "x", 4); k.cyl(0.1, 0.2, C.brass, -0.45, 0, 0, "x", 6); }) },
    { key: "pump", icon: () => make((k) => { k.cyl(0.14, 1.2, PUMP, 0, 0, 0, "y", 8); k.box(0.6, 0.08, 0.08, C.char, 0, 0.66, 0); k.box(0.6, 0.06, 0.2, PUMP, 0, -0.62, 0); k.cyl(0.12, 0.04, C.white, 0.16, -0.2, 0, "x", 10); }) },
    { key: "cereal", icon: () => make((k) => { k.box(0.5, 0.5, 0.5, SAT, 0, 0, 0); for (const s of [-1, 1]) k.box(0.6, 0.45, 0.03, CELL, s * 0.55, 0, 0); }) },
    { key: "bricks", icon: () => make((k) => { k.box(0.9, 0.45, 0.45, BRICK, -0.5, 0, 0); k.box(0.9, 0.45, 0.45, BRICK, 0.5, 0, 0); k.box(2.0, 0.06, 0.6, WOOD, 0, 0.26, 0); }) },
  ],
  tools: [
    { key: "glasses", icon: TOOLS.safety },
    { key: "knife", icon: TOOLS.knife },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "tape", icon: TOOLS.tape },
    { key: "bucket", icon: TOOLS.jug },
  ],
  overview: 6,
  steps: [
    { add: ["body"], parts: [["bottle", 1]], tip: true, warn: true },
    { add: ["fins"], parts: [["card", 1], ["knife", 1], ["glue", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["payload"], parts: [["top", 1], ["cereal", 1], ["scissors", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["nose"], parts: [["top", 1], ["clay", 1], ["scissors", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["bung"], parts: [["bung", 1], ["needle", 1]], tip: true, warn: true },
    { add: ["stand"], parts: [["bricks", 2]], tip: true },
    { add: ["water"], parts: [["bucket", 1]], tip: true },
    { add: ["pump"], parts: [["pump", 1], ["glasses", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
