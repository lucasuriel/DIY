// Scrap Build Guide: a solar still. 1 unit = 2 cm. A big bowl holds salty water coloured with
// food colouring; an empty glass stands in the middle, weighed down. Cling film is stretched over
// the bowl and a pebble on it makes it dip over the glass. In the sun the water evaporates,
// condenses on the cooler film, runs down to the dip and drips into the glass: clean water, with
// the salt and colour left behind. Words are in text/en.json under game.distillation.tut.* and
// game.distillation.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOWL = "#E6E0D2";
const SALTY = "#5ab05a";
const GLASSC = "#cfe0e8";
const FILM = "#cfe8f4";
const STONE = "#7a7f84";
const CLEAR = "#9ad0e8";
const SUN = "#ffe066";

const pieces = {
  bowl: {
    from: [0, -0.6, 0],
    build: () => make((k) => k.glass(k.cyl(7.0, 4.0, BOWL, 0, 2.0, 0, "y", 18, 8.0), 0.45)),
  },
  mix: {
    from: [0, 1.0, 0],
    build: () => make((k) => k.glass(k.cyl(7.2, 1.4, SALTY, 0, 0.8, 0, "y", 18), 0.75)),
  },
  glass: {
    from: [0, 1.4, 0],
    build: () => make((k) => { k.glass(k.cyl(1.6, 3.0, GLASSC, 0, 1.6, 0, "y", 12, 1.8), 0.4); k.cyl(1.6, 0.4, STONE, 0, 0.3, 0, "y", 12); }),
  },
  film: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.glass(k.cone(8.0, 0.8, FILM, 0, 3.7, 0, "-y", 18), 0.35);
      k.cyl(8.1, 0.3, FILM, 0, 4.0, 0, "y", 18);
    }),
  },
  stone: {
    from: [0, 1.2, 0],
    build: () => make((k) => k.sphere(0.8, STONE, 0, 3.9, 0, 6)),
  },
  sun: {
    from: [0, 1.2, 0],
    build: () => make((k) => {
      k.sphere(2.0, SUN, -9, 12, -4, 8);
      for (let i = 0; i < 3; i++) k.rod([-7.5 + i * 1.0, 10.5 - i * 0.4, -3], [-4 + i * 2.5, 5, 0], 0.15, SUN);
      for (const [x, z] of [[2.5, 1.0], [-2.0, -1.5], [3.5, -2.5]]) k.sphere(0.25, CLEAR, x, 3.6, z, 4);
      k.glass(k.cyl(1.5, 1.0, CLEAR, 0, 0.8, 0, "y", 12), 0.6);
    }),
  },
};

export default {
  id: "distillation",
  level: "beginner",
  pieces,
  parts: [
    { key: "bowl", icon: () => make((k) => k.cyl(0.6, 0.45, BOWL, 0, 0, 0, "y", 14, 0.75)) },
    { key: "glass", icon: () => make((k) => k.glass(k.cyl(0.3, 0.8, GLASSC, 0, 0, 0, "y", 10, 0.35), 0.5)) },
    { key: "film", icon: () => make((k) => { k.cyl(0.2, 1.4, FILM, 0, 0, 0, "x", 10); k.box(1.0, 0.02, 0.5, FILM, 0, -0.2, 0.3); }) },
    { key: "salt", icon: () => make((k) => { k.cyl(0.3, 0.9, "#E6E0D2", 0, 0, 0, "y", 10); k.cyl(0.31, 0.15, "#3a60c0", 0, 0.5, 0, "y", 10); }) },
    { key: "colour", icon: () => make((k) => { k.cyl(0.15, 0.6, SALTY, 0, 0, 0, "y", 8); k.cyl(0.07, 0.25, C.white, 0, 0.42, 0, "y", 6, 0.02); }) },
    { key: "stone", icon: () => make((k) => k.sphere(0.4, STONE, 0, 0, 0, 6)) },
    { key: "weight", icon: () => make((k) => k.cyl(0.4, 0.2, STONE, 0, 0, 0, "y", 10)) },
  ],
  tools: [
    { key: "jug", icon: TOOLS.jug },
    { key: "spoon", icon: () => make((k) => { k.cyl(0.05, 1.0, C.steel, 0, 0, 0, "x", 4); k.sphere(0.2, C.steel, 0.6, 0, 0, 6, true); }) },
    { key: "tape", icon: TOOLS.tape },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["bowl"], parts: [["bowl", 1]], tip: true },
    { add: ["mix"], parts: [["salt", 1], ["colour", 1], ["jug", 1], ["spoon", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["glass"], parts: [["glass", 1], ["weight", 1]], tip: true },
    { add: ["film"], parts: [["film", 1], ["tape", 1]], tip: true },
    { add: ["stone"], parts: [["stone", 1]], tip: true },
    { add: ["sun"], parts: [["timer", 1], ["meter", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
