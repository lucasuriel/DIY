// Scrap Build Guide: a pencil electrolyzer. 1 unit = 2 cm. Two pencils sharpened at both ends
// poke down through a card lid into a cup of water with a little baking soda in it. Two small clear
// tubes, filled with the same water, stand upside down over the pencil tips to catch the gas. A
// 9-volt battery clip joins the top tips: hydrogen collects over the minus pencil, oxygen over the
// plus one, twice as much hydrogen. Words are in text/en.json under game.electrolyzer.tut.* and
// game.electrolyzer.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CUP = "#cfe0e8";
const WATER = "#9ad0e8";
const PENCIL = "#e0b040";
const LEAD = "#3a3a40";
const CARD = "#b08a5a";
const TUBE = "#E6E0D2";
const BATT = "#2b2b35";
const RED = "#d04040";
const HB = "#8af0ff";
const OB = "#ff8a8a";

const pieces = {
  cup: {
    from: [0, -0.6, 0],
    build: () => make((k) => k.glass(k.cyl(3.2, 5.5, CUP, 0, 2.75, 0, "y", 16, 3.6), 0.35)),
  },
  water: {
    from: [0, 1.0, 0],
    build: () => make((k) => k.glass(k.cyl(3.3, 4.5, WATER, 0, 2.3, 0, "y", 16), 0.5)),
  },
  lid: {
    from: [0, 1.0, 0],
    build: () => make((k) => k.box(8.5, 0.15, 8.5, CARD, 0, 5.6, 0)),
  },
  pencils: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      for (const x of [-1.5, 1.5]) {
        k.cyl(0.35, 6.0, PENCIL, x, 4.8, 0, "y", 6);
        k.cone(0.35, 0.6, LEAD, x, 1.5, 0, "-y", 6);
        k.cone(0.35, 0.6, LEAD, x, 8.1, 0, "y", 6);
      }
    }),
  },
  tubes: {
    from: [0, 1.2, 0],
    build: () => make((k) => {
      for (const [x, gas] of [[-1.5, 2.4], [1.5, 1.2]]) {
        k.glass(k.cyl(0.8, 3.6, TUBE, x, 2.6, 0, "y", 10), 0.35);
        k.glass(k.cyl(0.7, gas, x < 0 ? HB : OB, x, 4.3 - gas / 2, 0, "y", 10), 0.55);
      }
    }),
  },
  battery: {
    from: [0.8, 0.6, 0],
    build: () => make((k) => {
      k.box(1.3, 2.4, 0.85, BATT, 6.5, 1.2, 0);
      k.box(1.0, 0.4, 0.7, C.dark, 6.5, 2.6, 0);
      k.path([[6.3, 2.8, 0], [5, 7.5, 0], [1.5, 9.0, 0], [1.5, 8.5, 0]], 0.1, RED);
      k.path([[6.7, 2.8, 0.2], [6, 8.5, 0.5], [-1.5, 10.0, 0.3], [-1.5, 8.5, 0]], 0.1, C.char);
    }),
  },
};

export default {
  id: "electrolyzer",
  level: "intermediate",
  pieces,
  parts: [
    { key: "battery", buy: true, icon: () => make((k) => { k.box(0.6, 1.1, 0.35, BATT, 0, 0, 0); k.box(0.35, 0.15, 0.25, C.steel, 0, 0.62, 0); }) },
    { key: "clip", buy: true, icon: () => make((k) => { k.box(0.5, 0.2, 0.3, C.dark, 0, 0, 0); k.path([[-0.1, 0.1, 0], [-0.4, 0.6, 0]], 0.04, RED); k.path([[0.1, 0.1, 0], [0.4, 0.6, 0]], 0.04, C.char); }) },
    { key: "pencils", icon: () => make((k) => { for (const z of [-0.15, 0.15]) { k.cyl(0.08, 1.3, PENCIL, 0, 0, z, "x", 6); k.cone(0.08, 0.15, LEAD, 0.72, 0, z, "x", 6); k.cone(0.08, 0.15, LEAD, -0.72, 0, z, "-x", 6); } }) },
    { key: "cup", icon: () => make((k) => k.glass(k.cyl(0.45, 0.9, CUP, 0, 0, 0, "y", 12, 0.55), 0.5)) },
    { key: "soda", icon: () => make((k) => { k.box(0.6, 0.8, 0.35, "#E6E0D2", 0, 0, 0); k.box(0.62, 0.25, 0.37, "#d04040", 0, 0.2, 0); }) },
    { key: "tubes", icon: () => make((k) => { for (const x of [-0.2, 0.2]) k.glass(k.cyl(0.13, 0.9, TUBE, x, 0, 0, "y", 8), 0.5); }) },
    { key: "card", icon: () => make((k) => k.box(1.2, 0.04, 0.9, CARD, 0, 0, 0)) },
  ],
  tools: [
    { key: "sharpener", icon: () => make((k) => { k.box(0.6, 0.4, 0.4, "#3a8ae0", 0, 0, 0); k.cyl(0.12, 0.42, C.char, 0, 0, 0, "x", 6); }) },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "tape", icon: TOOLS.tape },
    { key: "spoon", icon: () => make((k) => { k.cyl(0.05, 1.0, C.steel, 0, 0, 0, "x", 4); k.sphere(0.2, C.steel, 0.6, 0, 0, 6, true); }) },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["cup", "lid", "pencils"], parts: [["pencils", 2], ["card", 1], ["cup", 1], ["sharpener", 1], ["scissors", 1]], tip: true },
    { add: ["water"], parts: [["soda", 1], ["spoon", 1]], tip: true, warn: true },
    { add: ["tubes"], parts: [["tubes", 2]], tip: true },
    { add: ["battery"], parts: [["clip", 1], ["battery", 1], ["tape", 1]], tip: true, warn: true },
    { add: [], parts: [["timer", 1]], tip: true },
    { add: [], parts: [["ruler", 1]], tip: true },
  ],
  tests: 4,
};
