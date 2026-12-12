// Scrap Build Guide: a hand-crank generator from an old printer's stepper motor. 1 unit = 5 cm.
// The motor lies on a wooden block with its shaft along x; a crank (bottle cap, stick and dowel)
// turns it. One coil pair runs to four diodes on a scrap of stripboard (a bridge rectifier that
// turns AC into DC), then a capacitor and an LED with its resistor. Words are in text/en.json under
// game.generator.tut.* and game.generator.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const WOOD = "#8B7B66";
const MOTOR = "#3A3834";
const BOARD = "#c8a060";
const DIODE = "#1c1c22";
const CAPC = "#3a60c0";
const LED = "#e04040";
const CAP = "#d0503a";
const STICK = "#c9a46a";
const W = ["#d04040", "#3a60c0", "#39a040", "#e0b040"];

const pieces = {
  board: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(4.2, 0.25, 2.4, WOOD, 0, 0.125, 0);
      k.box(1.1, 0.5, 1.1, WOOD, -1.2, 0.5, 0); // motor block
    }),
  },
  motor: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(0.85, 0.85, 0.85, MOTOR, -1.2, 1.18, 0);
      k.box(0.87, 0.12, 0.87, C.steel, -1.2, 1.55, 0);
      k.box(0.87, 0.12, 0.87, C.steel, -1.2, 0.82, 0);
      k.cyl(0.05, 0.5, C.steel, -1.85, 1.18, 0, "x", 6);
      k.box(0.95, 0.06, 0.2, C.steel, -1.2, 1.63, 0); // strap
      W.forEach((c, i) => k.path([[-0.78, 1.0 + i * 0.06, -0.2 + i * 0.1], [-0.4, 0.3 + i * 0.01, -0.3 + i * 0.12]], 0.025, c, 4));
    }),
  },
  crank: {
    from: [-0.8, 0, 0],
    build: () => make((k) => {
      k.cyl(0.24, 0.12, CAP, -2.15, 1.18, 0, "x", 10);
      k.box(0.1, 1.0, 0.16, STICK, -2.25, 1.55, 0);
      k.cyl(0.07, 0.5, WOOD, -2.5, 1.95, 0, "x", 6);
    }),
  },
  bridge: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(1.0, 0.05, 0.8, BOARD, 0.3, 0.28, 0);
      for (const [x, z, r] of [[0.1, -0.15, 0], [0.5, -0.15, 0], [0.1, 0.15, 0], [0.5, 0.15, 0]]) {
        k.cyl(0.05, 0.22, DIODE, x, 0.34, z, "x", 6);
        k.cyl(0.052, 0.04, C.light, x + 0.08, 0.34, z, "x", 6);
      }
    }),
  },
  wires: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.path([[-0.4, 0.31, -0.3], [-0.05, 0.32, -0.15]], 0.025, W[0], 4);
      k.path([[-0.4, 0.32, -0.18], [-0.05, 0.32, 0.15]], 0.025, W[1], 4);
      k.path([[0.75, 0.32, -0.15], [1.1, 0.32, -0.3]], 0.025, "#d04040", 4);
      k.path([[0.75, 0.32, 0.15], [1.1, 0.32, 0.3]], 0.025, C.rubber, 4);
    }),
  },
  light: {
    from: [0.6, 0.6, 0],
    build: () => make((k) => {
      k.cyl(0.18, 0.45, CAPC, 1.3, 0.5, -0.3, "y", 10);
      k.cyl(0.12, 0.2, LED, 1.6, 0.65, 0.3, "y", 8);
      k.sphere(0.12, LED, 1.6, 0.75, 0.3, 6, true);
      k.cyl(0.035, 0.2, "#c8a060", 1.35, 0.35, 0.3, "x", 6);
      k.path([[1.1, 0.3, -0.3], [1.3, 0.3, -0.3]], 0.02, "#d04040", 4);
      k.path([[1.1, 0.3, 0.3], [1.25, 0.32, 0.3], [1.6, 0.4, 0.3]], 0.02, C.rubber, 4);
    }),
  },
};

export default {
  id: "generator",
  level: "intermediate",
  pieces,
  parts: [
    { key: "stepper", icon: () => make((k) => { k.box(0.9, 0.9, 0.9, MOTOR, 0, 0, 0); k.cyl(0.05, 0.4, C.steel, 0.6, 0, 0, "x", 6); W.forEach((c, i) => k.cyl(0.02, 0.6, c, -0.5, -0.3 + i * 0.12, 0.4, "x", 4)); }) },
    { key: "diodes", buy: true, icon: () => make((k) => { for (const z of [-0.3, -0.1, 0.1, 0.3]) { k.cyl(0.07, 0.4, DIODE, 0, 0, z, "x", 6); k.cyl(0.072, 0.06, C.light, 0.14, 0, z, "x", 6); k.cyl(0.015, 1.0, C.steel, 0, 0, z, "x", 4); } }) },
    { key: "capacitor", icon: () => make((k) => { k.cyl(0.3, 0.8, CAPC, 0, 0, 0, "y", 10); k.cyl(0.02, 0.4, C.steel, -0.1, -0.6, 0, "y", 4); k.cyl(0.02, 0.4, C.steel, 0.1, -0.6, 0, "y", 4); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "resistor", buy: true, icon: () => make((k) => { k.cyl(0.08, 0.4, "#c8a060", 0, 0, 0, "x", 6); for (const x of [-0.1, 0, 0.1]) k.cyl(0.085, 0.04, ["#d04040", "#d04040", "#6a4020"][Math.round(x * 10 + 1)], x, 0, 0, "x", 6); k.cyl(0.015, 1.0, C.steel, 0, 0, 0, "x", 4); }) },
    { key: "wire", icon: () => make((k) => { k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, "#d04040", 4); k.path([[-0.6, 0.4, 0.2], [-0.2, 0, 0.2], [0.2, 0.4, 0.2], [0.6, 0, 0.2]], 0.04, C.rubber, 4); }) },
    { key: "wood", icon: () => make((k) => { k.box(1.6, 0.15, 1.0, WOOD, 0, 0, 0); k.box(0.5, 0.3, 0.5, WOOD, -0.4, 0.22, 0); }) },
    { key: "crank", icon: () => make((k) => { k.cyl(0.25, 0.12, CAP, 0, -0.4, 0, "z", 10); k.box(0.12, 0.9, 0.08, STICK, 0, 0, 0.08); k.cyl(0.07, 0.4, WOOD, 0, 0.45, 0.25, "z", 6); }) },
  ],
  tools: [
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "drill", icon: TOOLS.drill },
    { key: "pliers", icon: TOOLS.pliers },
  ],
  overview: 6,
  steps: [
    { add: ["board"], parts: [["wood", 2], ["glue", 1]], tip: true },
    { add: ["motor"], parts: [["stepper", 1], ["screwdriver", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["crank"], parts: [["crank", 1], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["bridge"], parts: [["diodes", 4], ["iron", 1], ["pliers", 1]], tip: true, warn: true },
    { add: ["wires"], parts: [["wire", 4], ["iron", 1]], tip: true },
    { add: ["light"], parts: [["capacitor", 1], ["led", 1], ["resistor", 1], ["iron", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
