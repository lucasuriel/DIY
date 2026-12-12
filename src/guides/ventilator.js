// Scrap Build Guide: bottle lungs and a squeeze-bottle ventilator. 1 unit = 2 cm. A clear bottle
// with its bottom cut off stands on a saucer of clay; inside hang two balloon "lungs" on a Y of
// straws sealed through the neck with clay; a balloon stretched over the bottom is the diaphragm.
// A washing-up bottle on a tube is the ventilator. Words are in text/en.json under
// game.ventilator.tut.* and game.ventilator.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOTTLE = "#a9c6d0";
const BALLOON = "#e06a8a";
const DIA = "#3a60c0";
const STRAW = "#E6E0D2";
const CLAY = "#e0b040";
const SQUEEZE = "#5ab05a";
const TUBE = "#cfe0e8";
const H0 = 0.6; // bottle bottom (open)
const H1 = 6.0; // bottle neck top

const pieces = {
  bottle: {
    from: [0, 1.2, 0],
    build: () => make((k) => {
      k.glass(k.cyl(1.5, 4.2, BOTTLE, 0, H0 + 2.1, 0, "y", 14), 0.3);
      k.glass(k.cyl(1.5, 0.9, BOTTLE, 0, H0 + 4.65, 0, "y", 14, 0.45), 0.3);
      k.glass(k.cyl(0.45, 0.4, BOTTLE, 0, H1 - 0.2, 0, "y", 10), 0.3);
      for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) k.box(0.4, H0, 0.4, CLAY, x, H0 / 2, z);
    }),
  },
  airway: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.cyl(0.12, 2.6, STRAW, 0, H1 - 0.9, 0, "y", 6);
      for (const s of [-1, 1]) k.path([[0, H1 - 2.2, 0], [s * 0.5, H1 - 2.6, 0], [s * 0.6, H1 - 2.9, 0]], 0.1, STRAW, 4);
    }),
  },
  lungs: {
    from: [0, -0.6, 0.6],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        k.sphere(0.55, BALLOON, s * 0.65, H1 - 3.5, 0, 8);
        k.cyl(0.15, 0.3, BALLOON, s * 0.6, H1 - 3.0, 0, "y", 6);
      }
    }),
  },
  seal: {
    from: [0, 0.8, 0],
    build: () => make((k) => k.cyl(0.5, 0.35, CLAY, 0, H1 + 0.1, 0, "y", 10)),
  },
  diaphragm: {
    from: [0, -0.8, 0],
    build: () => make((k) => {
      k.cyl(1.55, 0.06, DIA, 0, H0 - 0.03, 0, "y", 14);
      k.sphere(0.2, DIA, 0, H0 - 0.25, 0, 6);
      k.box(1.6, 0.25, 0.1, "#c9b48a", 0, H0 + 0.1, 1.52);
    }),
  },
  pump: {
    from: [0.8, 0.4, 0.6],
    build: () => make((k) => {
      k.cyl(0.7, 2.4, SQUEEZE, 3.6, 1.2, 1.2, "y", 10);
      k.cyl(0.25, 0.5, SQUEEZE, 3.6, 2.6, 1.2, "y", 8, 0.1);
      k.path([[3.6, 2.85, 1.2], [3.4, 4.5, 0.8], [1.5, 6.8, 0.3], [0, 6.9, 0], [0, H1 + 0.35, 0]], 0.1, TUBE, 5);
    }),
  },
};

export default {
  id: "ventilator",
  level: "beginner",
  pieces,
  parts: [
    { key: "bottle", icon: () => make((k) => { k.glass(k.cyl(0.35, 1.0, BOTTLE, 0, 0, 0, "y", 10), 0.5); k.glass(k.cyl(0.35, 0.3, BOTTLE, 0, 0.65, 0, "y", 10, 0.1), 0.5); }) },
    { key: "balloons", icon: () => make((k) => { for (const [x, c] of [[-0.35, BALLOON], [0.0, BALLOON], [0.35, DIA]]) { k.sphere(0.2, c, x, 0.1, 0, 6); k.cyl(0.05, 0.25, c, x, -0.2, 0, "y", 5); } }) },
    { key: "straws", icon: () => make((k) => { for (const z of [-0.12, 0, 0.12]) k.cyl(0.05, 1.4, STRAW, 0, 0, z, "x", 6); }) },
    { key: "clay", icon: () => make((k) => { k.sphere(0.35, CLAY, -0.2, 0, 0, 6); k.sphere(0.25, CLAY, 0.3, -0.05, 0.1, 6); }) },
    { key: "squeeze", icon: () => make((k) => { k.cyl(0.3, 1.0, SQUEEZE, 0, 0, 0, "y", 10); k.cyl(0.1, 0.25, SQUEEZE, 0, 0.6, 0, "y", 6, 0.04); }) },
    { key: "tube", icon: () => make((k) => k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.06, TUBE, 5)) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "tape", icon: TOOLS.tape },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["bottle"], parts: [["bottle", 1], ["clay", 1], ["knife", 1]], tip: true, warn: true },
    { add: ["airway"], parts: [["straws", 3], ["scissors", 1], ["tape", 1]], tip: true },
    { add: ["lungs"], parts: [["balloons", 2], ["tape", 1]], tip: true },
    { add: ["seal"], parts: [["clay", 1]], tip: true },
    { add: ["diaphragm"], parts: [["balloons", 1], ["scissors", 1], ["tape", 1]], tip: true },
    { add: ["pump"], parts: [["squeeze", 1], ["tube", 1], ["timer", 1], ["tape", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
