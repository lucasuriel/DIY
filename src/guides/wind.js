// Scrap Build Guide: a bottle-blade wind turbine. 1 unit = 5 cm. A stick mast stands in a box of
// stones; a straw sleeve on top lets the head turn (yaw). The head is a toy motor (used as a
// generator) with a card tail vane behind and a bottle-cap hub with six curved blades cut from a
// bottle in front. Wires run down the mast to an LED at the foot. Words are in text/en.json under
// game.wind.tut.* and game.wind.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOXC = "#b08a5a";
const STONE = "#7E766C";
const STICK = "#c9a46a";
const STRAW = "#5ab0d8";
const MOTOR = "#B3AA9D";
const CAP = "#d0503a";
const BOTTLE = "#a9c6d0";
const CARD = "#b08a5a";
const LED = "#e04040";
const H = 5.0; // mast top

const pieces = {
  base: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(2.0, 0.05, 2.0, BOXC, 0, 0.025, 0);
      for (const [x, z] of [[-0.975, 0], [0.975, 0]]) k.box(0.05, 0.8, 2.0, BOXC, x, 0.4, z);
      for (const z of [-0.975, 0.975]) k.box(2.0, 0.8, 0.05, BOXC, 0, 0.4, z);
      for (const [x, z, s] of [[-0.5, -0.5, 0.35], [0.4, -0.3, 0.3], [-0.3, 0.45, 0.32], [0.5, 0.5, 0.28], [0, 0, 0.3]]) k.sphere(s, STONE, x, 0.3, z, 5);
    }),
  },
  mast: {
    from: [0, 1.2, 0],
    build: () => make((k) => k.cyl(0.09, H - 0.1, STICK, 0, (H - 0.1) / 2 + 0.05, 0, "y", 6)),
  },
  pivot: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(0.13, 0.5, STRAW, 0, H - 0.2, 0, "y", 8);
      k.box(0.5, 0.05, 1.5, CARD, 0, H + 0.08, -0.2);
    }),
  },
  motor: {
    from: [0, 0.6, 0.6],
    build: () => make((k) => {
      k.cyl(0.22, 0.6, MOTOR, 0, H + 0.33, 0.35, "z", 10);
      k.cyl(0.03, 0.25, C.steel, 0, H + 0.33, 0.75, "z", 4);
    }),
  },
  rotor: {
    from: [0, 0, 1.0],
    build: () => make((k) => {
      k.cyl(0.2, 0.14, CAP, 0, H + 0.33, 0.9, "z", 10);
      for (let i = 0; i < 6; i++) {
        const s = k.sub(0, H + 0.33, 0.92, 0, 0, (i / 6) * Math.PI * 2);
        k.glass(s.box(0.32, 1.5, 0.03, BOTTLE, 0, 0.95, 0, [0, 0.45, 0]), 0.6);
      }
    }),
  },
  tail: {
    from: [0, 0.4, -0.8],
    build: () => make((k) => {
      k.box(0.08, 0.08, 1.6, STICK, 0, H + 0.2, -1.4);
      k.box(0.03, 0.9, 0.9, CARD, 0, H + 0.45, -2.1);
    }),
  },
  wires: {
    from: [0.6, 0, 0],
    build: () => make((k) => {
      k.path([[0.05, H + 0.15, 0.1], [0.12, H - 0.5, 0.05], [0.12, 0.9, 0.05], [0.6, 0.85, 0.6]], 0.025, "#d04040", 4);
      k.path([[-0.05, H + 0.15, 0.1], [-0.12, H - 0.5, 0.05], [-0.12, 0.9, 0.05], [0.4, 0.85, 0.75]], 0.025, C.rubber, 4);
      k.cyl(0.1, 0.18, LED, 0.55, 0.95, 0.7, "y", 8);
      k.sphere(0.1, LED, 0.55, 1.04, 0.7, 6, true);
    }),
  },
};

export default {
  id: "wind",
  level: "beginner",
  pieces,
  parts: [
    { key: "motor", icon: () => make((k) => { k.cyl(0.25, 0.6, MOTOR, 0, 0, 0, "x", 8); k.cyl(0.03, 0.3, C.steel, 0.45, 0, 0, "x", 4); }) },
    { key: "bottle", icon: () => make((k) => { k.glass(k.cyl(0.35, 1.0, BOTTLE, 0, 0, 0, "y", 10), 0.5); k.glass(k.cyl(0.35, 0.3, BOTTLE, 0, 0.65, 0, "y", 10, 0.1), 0.5); }) },
    { key: "cap", icon: () => make((k) => k.cyl(0.35, 0.25, CAP, 0, 0, 0, "y", 10)) },
    { key: "stick", icon: () => make((k) => k.cyl(0.07, 1.6, STICK, 0, 0, 0, "x", 6)) },
    { key: "straw", icon: () => make((k) => k.cyl(0.07, 1.2, STRAW, 0, 0, 0, "x", 6)) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "wire", icon: () => make((k) => { k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, "#d04040", 4); k.path([[-0.6, 0.4, 0.2], [-0.2, 0, 0.2], [0.2, 0.4, 0.2], [0.6, 0, 0.2]], 0.04, C.rubber, 4); }) },
    { key: "box", icon: () => make((k) => { k.box(1.2, 0.6, 1.2, BOXC, 0, 0, 0); k.sphere(0.25, STONE, 0, 0.35, 0, 5); }) },
  ],
  tools: [
    { key: "scissors", icon: TOOLS.scissors },
    { key: "knife", icon: TOOLS.knife },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "tape", icon: TOOLS.tape },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["box", 1]], tip: true },
    { add: ["mast"], parts: [["stick", 1], ["glue", 1]], tip: true },
    { add: ["pivot"], parts: [["straw", 1], ["card", 1], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["motor"], parts: [["motor", 1], ["glue", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["rotor"], parts: [["bottle", 1], ["cap", 1], ["knife", 1], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["tail"], parts: [["stick", 1], ["card", 1], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["wires"], parts: [["wire", 2], ["led", 1], ["meter", 1], ["tape", 1]], tip: true },
  ],
  tests: 4,
};
