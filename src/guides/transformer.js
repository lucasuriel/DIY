// Scrap Build Guide: a two-coil transformer on an iron bolt. 1 unit = 2 cm. A big iron bolt lies
// on a wooden base, wrapped in tape; a short coil of 30 turns (the primary) and a long coil of 150
// turns (the secondary) are wound on it side by side. The secondary's ends go to an LED; the
// primary's to a 9 V battery you tap (or the hand-crank generator). Words are in text/en.json
// under game.transformer.tut.* and game.transformer.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const WOOD = "#8B7B66";
const IRON = "#5a6068";
const TAPEC = "#c9b48a";
const ENAMEL = "#b0703a";
const ENAMEL2 = "#8a4a2a";
const LED = "#e04040";
const BATT = "#d0503a";
const L = [-1.6, 1.6]; // bolt along x
const Y = 0.9; // bolt height

function coil(k, x0, x1, r, col, turns) {
  const n = Math.max(4, Math.round(turns / 6));
  for (let i = 0; i <= n; i++) k.cyl(r, 0.05, col, x0 + ((x1 - x0) * i) / n, Y, 0, "x", 10);
  k.cyl(r - 0.02, x1 - x0, col, (x0 + x1) / 2, Y, 0, "x", 10);
}

const pieces = {
  base: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(5.0, 0.3, 2.6, WOOD, 0, 0.15, 0);
      for (const x of [L[0] + 0.2, L[1] - 0.2]) k.box(0.4, 0.45, 0.6, WOOD, x, 0.52, 0);
    }),
  },
  core: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(0.25, L[1] - L[0], IRON, 0, Y, 0, "x", 8);
      k.cyl(0.42, 0.3, IRON, L[0] - 0.15, Y, 0, "x", 6);
      k.cyl(0.27, 2.2, TAPEC, 0.1, Y, 0, "x", 10);
    }),
  },
  primary: {
    from: [-0.8, 0.4, 0],
    build: () => make((k) => {
      coil(k, -1.0, -0.3, 0.34, ENAMEL, 30);
      k.path([[-0.95, Y + 0.32, 0.1], [-1.1, Y + 0.7, 0.4], [-1.6, 0.35, 0.9]], 0.025, ENAMEL, 4);
      k.path([[-0.35, Y + 0.32, 0.1], [-0.5, Y + 0.7, 0.4], [-1.0, 0.35, 0.95]], 0.025, ENAMEL, 4);
    }),
  },
  secondary: {
    from: [0.8, 0.4, 0],
    build: () => make((k) => {
      coil(k, 0.0, 1.2, 0.42, ENAMEL2, 150);
      k.path([[0.05, Y + 0.4, -0.1], [0.4, Y + 0.8, -0.5], [1.4, 0.4, -0.9]], 0.02, ENAMEL2, 4);
      k.path([[1.15, Y + 0.4, -0.1], [1.4, Y + 0.8, -0.4], [1.75, 0.4, -0.9]], 0.02, ENAMEL2, 4);
    }),
  },
  led: {
    from: [0.6, 0.6, 0],
    build: () => make((k) => {
      k.cyl(0.14, 0.25, LED, 1.6, 0.5, -0.9, "y", 8);
      k.sphere(0.14, LED, 1.6, 0.62, -0.9, 6, true);
      k.path([[1.4, 0.32, -0.9], [1.55, 0.36, -0.9]], 0.02, C.steel, 4);
      k.path([[1.75, 0.32, -0.9], [1.65, 0.36, -0.9]], 0.02, C.steel, 4);
    }),
  },
  battery: {
    from: [-0.6, 0.6, 0.6],
    build: () => make((k) => {
      k.box(0.9, 0.6, 0.35, BATT, -1.9, 0.6, 1.0);
      k.box(0.3, 0.12, 0.25, C.char, -1.7, 0.95, 1.0);
      k.path([[-1.6, 0.35, 0.9], [-1.75, 0.6, 0.95], [-1.75, 1.0, 1.0]], 0.025, "#d04040", 4);
      // The other lead is only tapped on the terminal, then lifted away.
      k.path([[-1.0, 0.35, 0.95], [-1.3, 0.9, 1.05], [-1.55, 1.05, 1.05]], 0.025, C.rubber, 4);
    }),
  },
};

export default {
  id: "transformer",
  level: "intermediate",
  pieces,
  parts: [
    { key: "bolt", icon: () => make((k) => { k.cyl(0.18, 1.4, IRON, 0, 0, 0, "x", 8); k.cyl(0.3, 0.2, IRON, -0.75, 0, 0, "x", 6); }) },
    { key: "wire", icon: () => make((k) => { k.cyl(0.4, 0.5, ENAMEL, 0, 0, 0, "y", 10); k.cyl(0.18, 0.52, C.char, 0, 0, 0, "y", 8); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "battery", icon: () => make((k) => { k.box(0.6, 1.0, 0.35, BATT, 0, 0, 0); k.box(0.36, 0.1, 0.25, C.char, 0, 0.55, 0); }) },
    { key: "gen", icon: () => make((k) => { k.box(1.4, 0.1, 0.8, WOOD, 0, -0.35, 0); k.box(0.5, 0.5, 0.5, "#3A3834", -0.2, 0, 0); k.box(0.08, 0.6, 0.1, "#c9a46a", 0.2, 0.2, 0); }) },
    { key: "wood", icon: () => make((k) => { k.box(1.6, 0.15, 1.0, WOOD, 0, 0, 0); k.box(0.3, 0.3, 0.4, WOOD, -0.5, 0.22, 0); k.box(0.3, 0.3, 0.4, WOOD, 0.5, 0.22, 0); }) },
  ],
  tools: [
    { key: "tape", icon: TOOLS.tape },
    { key: "sandpaper", icon: TOOLS.sandpaper },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "pliers", icon: TOOLS.pliers },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["wood", 3], ["glue", 1]], tip: true },
    { add: ["core"], parts: [["bolt", 1], ["tape", 1], ["glue", 1]], tip: true },
    { add: ["primary"], parts: [["wire", 1], ["tape", 1]], tip: true },
    { add: ["secondary"], parts: [["wire", 1], ["tape", 1]], tip: true },
    { add: ["led"], parts: [["led", 1], ["sandpaper", 1], ["pliers", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["battery"], parts: [["battery", 1], ["gen", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
