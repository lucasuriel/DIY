// Scrap Build Guide: a pot-in-pot fridge (a "zeer"). 1 unit = 2 cm. A small unglazed clay pot
// stands inside a bigger one on a bed of sand; the gap is packed with sand and kept wet, and a wet
// cloth covers the top. As the water dries off the outside it takes heat from the inner pot, so it
// stays cooler than the air, with no power at all. A thermometer inside and one outside measure
// it. Words are in text/en.json under game.fridge.tut.* and game.fridge.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CLAY = "#b8643a";
const CLAY2 = "#c8784a";
const SAND = "#d8c08a";
const WET = "#a8905a";
const CLOTH = "#5a8aa8";
const TRAY = "#7a7f84";
const RED = "#c8402e";

const pieces = {
  tray: {
    from: [0, -0.6, 0],
    build: () => make((k) => { k.cyl(5.4, 0.3, TRAY, 0, 0.15, 0, "y", 16); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) k.box(1.0, 0.6, 1.0, C.light, x, -0.3, z); }),
  },
  outer: {
    from: [0, 0.8, 0],
    build: () => make((k) => { k.glass(k.cyl(3.6, 6.5, CLAY, 0, 3.55, 0, "y", 16, 4.6), 0.55); k.cyl(4.7, 0.4, CLAY, 0, 6.8, 0, "y", 16); }),
  },
  base: {
    from: [0, 0.8, 0],
    build: () => make((k) => k.cyl(3.6, 1.0, SAND, 0, 0.8, 0, "y", 16, 3.75)),
  },
  inner: {
    from: [0, 1.0, 0],
    build: () => make((k) => { k.glass(k.cyl(2.4, 5.4, CLAY2, 0, 4.0, 0, "y", 16, 3.1), 0.55); k.cyl(3.2, 0.3, CLAY2, 0, 6.7, 0, "y", 16); for (const [x, z, c] of [[-0.9, 0.5, "#5ab05a"], [0.8, -0.4, RED], [0.2, 0.9, "#e0b040"]]) k.sphere(0.8, c, x, 2.4, z, 6); }),
  },
  sand: {
    from: [0, 0.8, 0],
    build: () => make((k) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(1.0, 4.8, 1.0, WET, Math.cos(a) * 3.3, 3.8, Math.sin(a) * 3.3, [0, -a, 0]); } }),
  },
  cloth: {
    from: [0, 0.8, 0],
    build: () => make((k) => { k.cyl(4.8, 0.2, CLOTH, 0, 7.1, 0, "y", 16); k.box(9.2, 2.0, 0.2, CLOTH, 0, 6.1, 4.7); }),
  },
  thermo: {
    from: [0.8, 0.6, 0],
    build: () => make((k) => {
      k.cyl(0.25, 5.0, C.white, 0.6, 4.6, -0.6, "y", 6); k.cyl(0.12, 2.0, RED, 0.6, 3.2, -0.5, "y", 6);
      k.cyl(0.25, 5.0, C.white, 8.0, 2.5, 0, "y", 6); k.cyl(0.12, 3.0, RED, 8.0, 1.6, 0.1, "y", 6);
      k.box(1.2, 0.4, 1.2, C.dark, 8.0, 0.2, 0);
    }),
  },
};

export default {
  id: "fridge",
  level: "beginner",
  pieces,
  parts: [
    { key: "bigpot", icon: () => make((k) => k.cyl(0.5, 0.9, CLAY, 0, 0, 0, "y", 12, 0.65)) },
    { key: "smallpot", icon: () => make((k) => k.cyl(0.35, 0.7, CLAY2, 0, 0, 0, "y", 12, 0.45)) },
    { key: "sand", icon: () => make((k) => { k.sphere(0.45, SAND, 0, -0.1, 0, 6, true); k.sphere(0.2, SAND, 0.4, -0.1, 0.2, 5, true); }) },
    { key: "cloth", icon: () => make((k) => k.box(1.3, 0.06, 0.9, CLOTH, 0, 0, 0, [0, 0, 0.1])) },
    { key: "tray", icon: () => make((k) => k.cyl(0.7, 0.1, TRAY, 0, 0, 0, "y", 12)) },
    { key: "thermo", buy: true, icon: () => make((k) => { k.cyl(0.08, 1.3, C.white, 0, 0, 0, "y", 6); k.cyl(0.04, 0.5, RED, 0, -0.3, 0.05, "y", 6); }) },
  ],
  tools: [
    { key: "jug", icon: TOOLS.jug },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "tape", icon: TOOLS.tape },
    { key: "spoon", icon: () => make((k) => { k.cyl(0.05, 1.0, C.steel, 0, 0, 0, "x", 4); k.sphere(0.2, C.steel, 0.6, 0, 0, 6, true); }) },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["tray", "outer"], parts: [["bigpot", 1], ["tray", 1]], tip: true },
    { add: ["base"], parts: [["sand", 1], ["spoon", 1], ["ruler", 1]], tip: true },
    { add: ["inner"], parts: [["smallpot", 1]], tip: true },
    { add: ["sand"], parts: [["sand", 1], ["jug", 1]], tip: true, warn: true },
    { add: ["cloth"], parts: [["cloth", 1], ["jug", 1]], tip: true },
    { add: ["thermo"], parts: [["thermo", 2], ["timer", 1], ["tape", 1]], tip: true },
  ],
  tests: 4,
};
