// Scrap Build Guide: a coin battery. 1 unit = 1 cm. On a saucer stands a stack of six cells, each
// a copper coin, a disc of card soaked in salty water or vinegar, and a disc of kitchen foil, held
// straight by tape round a cut drinking straw frame; wires from the top and bottom light an LED.
// Words are in text/en.json under game.gridbattery.tut.* and game.gridbattery.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const PLATE = "#E6E0D2";
const COIN = "#b0703a";
const CARDW = "#8a6a4a";
const CARD = "#b08a5a";
const FOIL = "#c8ccd4";
const WATER = "#3b8fe0";
const CUP = "#E6E0D2";
const LED = "#e04040";
const R = 1.0; // coin radius
const CELL = 0.55; // one cell's height (coin + card + foil)

const pieces = {
  plate: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.cyl(3.2, 0.2, PLATE, 0, 0.1, 0, "y", 16);
      k.cyl(3.4, 0.1, PLATE, 0, 0.25, 0, "y", 16, 3.6);
    }),
  },
  discs: {
    from: [0.8, 0.6, 0],
    build: () => make((k) => {
      for (let i = 0; i < 4; i++) k.cyl(R, 0.06, CARD, 4.6, 0.05 + i * 0.07, -1.2, "y", 12);
      for (let i = 0; i < 4; i++) k.cyl(R, 0.03, FOIL, 4.6, 0.05 + i * 0.04, 1.2, "y", 12);
    }),
  },
  soak: {
    from: [0.8, 0.6, -0.6],
    build: () => make((k) => {
      k.glass(k.cyl(1.3, 2.0, CUP, 4.6, 1.0, -3.6, "y", 12, 1.5), 0.5);
      k.glass(k.cyl(1.25, 1.2, WATER, 4.6, 0.65, -3.6, "y", 12, 1.4), 0.6);
    }),
  },
  stack: {
    from: [0, 1.2, 0],
    build: () => make((k) => {
      for (let i = 0; i < 6; i++) {
        const y = 0.3 + i * CELL;
        k.cyl(R, 0.15, COIN, 0, y + 0.075, 0, "y", 12);
        k.cyl(R * 0.95, 0.25, CARDW, 0, y + 0.275, 0, "y", 12);
        k.cyl(R, 0.06, FOIL, 0, y + 0.43, 0, "y", 12);
      }
      for (const a of [0, 2.1, 4.2]) k.cyl(0.08, 6 * CELL + 0.2, CARD, Math.cos(a) * (R + 0.12), 0.3 + 3 * CELL, Math.sin(a) * (R + 0.12), "y", 6);
    }),
  },
  leads: {
    from: [0.6, 0.6, 0],
    build: () => make((k) => {
      const top = 0.3 + 6 * CELL;
      k.path([[0, top, 0], [0.6, top + 0.3, 0.3], [2.2, 1.2, 1.4], [2.4, 0.9, 1.6]], 0.05, C.rubber, 4);
      k.path([[-0.6, 0.35, 0.6], [1.4, 0.35, 1.4], [2.7, 0.9, 1.6]], 0.05, "#d04040", 4);
      k.cyl(R * 1.05, 0.04, FOIL, 0, 0.27, 0, "y", 12); // foil tab under the stack
    }),
  },
  led: {
    from: [0.6, 0.6, 0.6],
    build: () => make((k) => {
      k.cyl(0.25, 0.45, LED, 2.55, 1.15, 1.6, "y", 8);
      k.sphere(0.25, LED, 2.55, 1.37, 1.6, 6, true);
    }),
  },
};

export default {
  id: "gridbattery",
  level: "beginner",
  pieces,
  parts: [
    { key: "coins", icon: () => make((k) => { for (let i = 0; i < 4; i++) k.cyl(0.5, 0.08, COIN, i * 0.15, i * 0.09, 0, "y", 12); }) },
    { key: "foil", icon: () => make((k) => k.box(1.4, 0.03, 1.0, FOIL, 0, 0, 0)) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "vinegar", icon: () => make((k) => { k.glass(k.cyl(0.4, 1.1, "#e0d0a0", 0, 0, 0, "y", 10), 0.6); k.cyl(0.18, 0.3, C.char, 0, 0.7, 0, "y", 8); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "wire", icon: () => make((k) => { k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, "#d04040", 4); k.path([[-0.6, 0.4, 0.2], [-0.2, 0, 0.2], [0.2, 0.4, 0.2], [0.6, 0, 0.2]], 0.04, C.rubber, 4); }) },
    { key: "straw", icon: () => make((k) => k.cyl(0.07, 1.2, "#5ab0d8", 0, 0, 0, "x", 6)) },
    { key: "plate", icon: () => make((k) => k.cyl(0.8, 0.1, PLATE, 0, 0, 0, "y", 14, 0.9)) },
  ],
  tools: [
    { key: "scissors", icon: TOOLS.scissors },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "tape", icon: TOOLS.tape },
    { key: "sandpaper", icon: TOOLS.sandpaper },
    { key: "jug", icon: TOOLS.jug },
    { key: "gloves", icon: TOOLS.gloves },
  ],
  overview: 6,
  steps: [
    { add: ["plate"], parts: [["plate", 1], ["coins", 6], ["sandpaper", 1]], tip: true },
    { add: ["discs"], parts: [["card", 1], ["foil", 1], ["scissors", 1]], tip: true },
    { add: ["soak"], parts: [["vinegar", 1], ["jug", 1], ["gloves", 1]], tip: true, warn: true },
    { add: ["stack"], parts: [["coins", 6], ["straw", 1], ["tape", 1]], tip: true },
    { add: ["leads"], parts: [["wire", 2], ["foil", 1], ["tape", 1], ["meter", 1]], tip: true },
    { add: ["led"], parts: [["led", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
