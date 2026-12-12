// Scrap Build Guide: a kitchen kidney. 1 unit = 2 cm. A length of dialysis tubing, knotted at the
// bottom and filled with "blood" (warm water, cornflour and salt), hangs from a pencil in a jar of
// clean water (the cleaning fluid). Two bare wires clipped to the jar's rim let a multimeter check
// how salty the jar water gets; a jug of fresh water stands by to swap it. Words are in
// text/en.json under game.dialysis.tut.* and game.dialysis.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const JAR = "#cfe0e8";
const WATER = "#9ad0e8";
const TUBING = "#e0d0b0";
const BLOOD = "#e8b0b0";
const PENCIL = "#e0b040";
const COPPER = "#b0703a";
const JUG = "#E6E0D2";
const BOWL = "#c9a46a";

const pieces = {
  jar: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.glass(k.cyl(1.6, 4.0, JAR, 0, 2.0, 0, "y", 14), 0.3);
      k.glass(k.cyl(1.5, 3.2, WATER, 0, 1.65, 0, "y", 14), 0.35);
    }),
  },
  mix: {
    from: [0.8, 0.6, 0.6],
    build: () => make((k) => {
      k.cyl(1.1, 0.8, BOWL, 4.2, 0.4, 1.0, "y", 12, 1.3);
      k.cyl(1.05, 0.2, BLOOD, 4.2, 0.7, 1.0, "y", 12);
      k.box(0.12, 1.6, 0.12, "#8B7B66", 4.4, 1.3, 1.1, [0, 0, 0.5]);
    }),
  },
  bag: {
    from: [0, 1.4, 0],
    build: () => make((k) => {
      k.glass(k.cyl(0.55, 3.0, TUBING, 0, 2.3, 0, "y", 10), 0.45);
      k.glass(k.cyl(0.5, 2.6, BLOOD, 0, 2.2, 0, "y", 10), 0.6);
      k.sphere(0.25, TUBING, 0, 0.75, 0, 6);
      k.sphere(0.25, TUBING, 0, 3.85, 0, 6);
    }),
  },
  hang: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(0.12, 4.4, PENCIL, 0, 4.15, 0, "x", 6);
      k.box(0.3, 0.4, 0.2, C.steel, 0, 3.95, 0);
    }),
  },
  probes: {
    from: [-0.8, 0.6, 0],
    build: () => make((k) => {
      for (const z of [-0.5, 0.5]) k.path([[-1.55, 4.1, z], [-1.4, 3.6, z], [-1.4, 1.0, z]], 0.05, COPPER, 4);
      for (const z of [-0.5, 0.5]) k.path([[-1.6, 4.1, z], [-2.6, 3.0, z * 2], [-3.4, 0.3, z * 2]], 0.05, z < 0 ? C.rubber : "#d04040", 4);
    }),
  },
  fresh: {
    from: [-0.8, 0.4, 0.6],
    build: () => make((k) => {
      k.glass(k.cyl(0.9, 2.2, JUG, -3.8, 1.1, 2.4, "y", 12, 0.8), 0.5);
      k.glass(k.cyl(0.85, 1.6, WATER, -3.8, 0.85, 2.4, "y", 12), 0.4);
      k.box(0.2, 1.2, 0.3, JUG, -2.75, 1.4, 2.4);
    }),
  },
};

export default {
  id: "dialysis",
  level: "beginner",
  pieces,
  parts: [
    { key: "tubing", buy: true, icon: () => make((k) => k.box(1.6, 0.04, 0.4, TUBING, 0, 0, 0)) },
    { key: "cornflour", icon: () => make((k) => { k.box(0.7, 1.0, 0.4, "#E6E0D2", 0, 0, 0); k.box(0.72, 0.3, 0.42, "#e0b040", 0, 0.2, 0); }) },
    { key: "salt", icon: () => make((k) => { k.cyl(0.3, 0.9, "#E6E0D2", 0, 0, 0, "y", 10); k.cyl(0.31, 0.15, "#3a60c0", 0, 0.5, 0, "y", 10); }) },
    { key: "jar", icon: () => make((k) => k.glass(k.cyl(0.5, 1.1, JAR, 0, 0, 0, "y", 12), 0.5)) },
    { key: "pencil", icon: () => make((k) => { k.cyl(0.06, 1.4, PENCIL, 0, 0, 0, "x", 6); k.box(0.2, 0.25, 0.1, C.steel, 0.3, -0.1, 0); }) },
    { key: "wire", icon: () => make((k) => { k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, COPPER, 4); }) },
    { key: "bowl", icon: () => make((k) => { k.cyl(0.5, 0.35, BOWL, 0, 0, 0, "y", 12, 0.6); k.cyl(0.55, 0.05, BLOOD, 0, 0.12, 0, "y", 12); }) },
  ],
  tools: [
    { key: "meter", icon: TOOLS.multimeter },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "jug", icon: TOOLS.jug },
    { key: "tape", icon: TOOLS.tape },
    { key: "spoon", icon: () => make((k) => { k.cyl(0.05, 1.0, C.steel, 0, 0, 0, "x", 4); k.sphere(0.2, C.steel, 0.6, 0, 0, 6, true); }) },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["jar"], parts: [["jar", 1], ["jug", 1]], tip: true },
    { add: ["mix"], parts: [["bowl", 1], ["cornflour", 1], ["salt", 1], ["spoon", 1]], tip: true, warn: true },
    { add: ["bag"], parts: [["tubing", 1], ["scissors", 1]], tip: true },
    { add: ["hang"], parts: [["pencil", 1], ["tape", 1]], tip: true },
    { add: ["probes"], parts: [["wire", 2], ["meter", 1], ["tape", 1]], tip: true },
    { add: ["fresh"], parts: [["jug", 1], ["timer", 1], ["meter", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
