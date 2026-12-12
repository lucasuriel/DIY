// Scrap Build Guide: a syringe pump. 1 unit = 2 cm. On a wooden base, a threaded rod runs between
// two end blocks; a small stepper motor turns it through a tube coupling, and a carriage with a nut
// inside rides along it, pushing the plunger of a needle-free syringe clamped to the base. A tube
// runs from the syringe to a cup. An Arduino and the motor's driver board drive it. Words are in
// text/en.json under game.infusion.tut.* and game.infusion.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const WOOD = "#8B7B66";
const BLOCK = "#c9a46a";
const ROD = "#9aa3a8";
const MOTOR = "#3a60c0";
const DRIVER = "#2f6b3a";
const NANO = "#2f5fa0";
const SYR = "#cfe0e8";
const PLUNGER = "#E6E0D2";
const WATER = "#9ad0e8";
const TUBE = "#cfe0e8";
const RY = 1.0; // rod height

const pieces = {
  base: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(12, 0.4, 3.6, WOOD, 0, 0.2, 0);
      for (const x of [-4.6, 2.2]) k.box(0.6, 1.6, 1.4, BLOCK, x, 1.2, -0.6);
    }),
  },
  rod: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(0.12, 7.6, ROD, -1.2, RY + 0.4, -0.6, "x", 6);
      for (let x = -4.8; x < 2.6; x += 0.25) k.cyl(0.13, 0.05, ROD, x, RY + 0.4, -0.6, "x", 6);
      for (const x of [-4.2, 1.8]) k.cyl(0.25, 0.2, C.steel, x, RY + 0.4, -0.6, "x", 6);
    }),
  },
  motor: {
    from: [-0.8, 0, 0],
    build: () => make((k) => {
      k.cyl(0.6, 0.8, MOTOR, -5.6, RY + 0.4, -0.6, "x", 12);
      k.box(0.2, 0.4, 1.6, C.steel, -5.15, RY + 0.4, -0.6);
      k.cyl(0.2, 0.4, "#3a3a40", -4.95, RY + 0.4, -0.6, "x", 8);
      k.box(0.6, 0.4, 1.2, BLOCK, -5.6, RY - 0.4, -0.6);
    }),
  },
  carriage: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(0.8, 1.4, 1.2, BLOCK, -1.6, RY + 0.4, -0.6);
      k.cyl(0.25, 0.85, C.steel, -1.6, RY + 0.4, -0.6, "x", 6);
      k.box(0.3, 1.0, 1.6, BLOCK, -1.15, RY + 0.4, 0.4);
    }),
  },
  syringe: {
    from: [0, 0.6, 0.8],
    build: () => make((k) => {
      k.glass(k.cyl(0.4, 3.4, SYR, 0.8, RY + 0.4, 0.9, "x", 10), 0.4);
      k.glass(k.cyl(0.36, 2.4, WATER, 1.3, RY + 0.4, 0.9, "x", 10), 0.5);
      k.cyl(0.35, 0.15, PLUNGER, -0.85, RY + 0.4, 0.9, "x", 10);
      k.box(1.4, 0.12, 0.12, PLUNGER, -0.95, RY + 0.4, 0.9);
      k.box(0.12, 0.9, 0.9, PLUNGER, -0.9, RY + 0.4, 0.9);
      k.cyl(0.12, 0.4, SYR, 2.7, RY + 0.4, 0.9, "x", 6);
      for (const x of [0, 1.6]) k.box(0.15, 0.95, 1.0, "#E6E0D2", x, RY + 0.25, 0.9);
      k.path([[2.9, RY + 0.4, 0.9], [4.0, RY + 0.6, 1.0], [5.0, 1.6, 0.6], [5.0, 1.0, 0.5]], 0.07, TUBE, 4);
      k.glass(k.cyl(0.6, 1.2, SYR, 5.0, 1.0, 0.4, "y", 10), 0.35);
      k.glass(k.cyl(0.55, 0.4, WATER, 5.0, 0.6, 0.4, "y", 10), 0.5);
    }),
  },
  electronics: {
    from: [0.6, 0.6, -0.6],
    build: () => make((k) => {
      k.box(1.4, 0.1, 1.0, DRIVER, -3.2, 0.45, 1.2);
      for (let i = 0; i < 4; i++) k.box(0.1, 0.1, 0.1, "#e04040", -3.6 + i * 0.2, 0.55, 1.55);
      k.box(1.8, 0.12, 0.6, NANO, -1.2, 0.46, 1.4);
      k.path([[-5.6, RY - 0.1, -0.1], [-4.6, 0.55, 0.8], [-3.7, 0.55, 1.0]], 0.05, "#e0b040", 4);
      for (let i = 0; i < 4; i++) k.path([[-2.6, 0.5, 1.0 + i * 0.1], [-2.0, 0.6, 1.2 + i * 0.05], [-1.6, 0.52, 1.3]], 0.03, ["#d04040", "#3a60c0", "#39a040", "#e0b040"][i], 4);
      k.path([[-0.4, 0.5, 1.4], [0.5, 0.6, 2.2], [2.0, 0.45, 2.6]], 0.05, C.char, 4);
    }),
  },
};

export default {
  id: "infusion",
  level: "advanced",
  pieces,
  parts: [
    { key: "stepper", buy: true, icon: () => make((k) => { k.cyl(0.5, 0.5, MOTOR, 0, 0, 0, "y", 12); k.box(1.2, 0.08, 0.3, C.steel, 0, 0.2, 0); k.box(0.6, 0.6, 0.4, DRIVER, 0.9, -0.2, 0.3); }) },
    { key: "nano", buy: true, icon: () => make((k) => { k.box(0.5, 1.4, 0.08, NANO, 0, 0, 0); k.box(0.25, 0.18, 0.12, C.steel, 0, 0.65, 0.05); }) },
    { key: "rod", icon: () => make((k) => { k.cyl(0.08, 1.6, ROD, 0, 0, 0, "x", 6); for (const x of [-0.4, 0.4]) k.cyl(0.16, 0.1, C.steel, x, 0, 0, "x", 6); }) },
    { key: "syringe", icon: () => make((k) => { k.glass(k.cyl(0.18, 1.0, SYR, 0, 0, 0, "x", 8), 0.5); k.box(0.5, 0.06, 0.06, PLUNGER, -0.7, 0, 0); k.box(0.06, 0.3, 0.3, PLUNGER, -0.95, 0, 0); }) },
    { key: "tube", icon: () => make((k) => k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.05, TUBE, 5)) },
    { key: "wood", icon: () => make((k) => { k.box(1.6, 0.15, 1.0, WOOD, 0, 0, 0); k.box(0.3, 0.4, 0.4, BLOCK, -0.5, 0.25, 0); k.box(0.3, 0.4, 0.4, BLOCK, 0.5, 0.25, 0); }) },
    { key: "ties", icon: () => make((k) => { for (const z of [-0.2, 0, 0.2]) k.box(1.4, 0.02, 0.07, "#E6E0D2", 0, 0, z); }) },
    { key: "wire", icon: () => make((k) => ["#d04040", "#3a60c0", "#39a040", "#e0b040"].forEach((c, i) => k.path([[-0.6, 0.3 - i * 0.15, 0], [0, 0.4 - i * 0.15, 0.1], [0.6, 0.3 - i * 0.15, 0]], 0.035, c, 4))) },
  ],
  tools: [
    { key: "drill", icon: TOOLS.drill },
    { key: "saw", icon: TOOLS.hacksaw },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "computer", icon: TOOLS.computer },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "scale", icon: () => make((k) => { k.box(1.2, 0.15, 1.0, C.light, 0, 0, 0); k.box(0.5, 0.02, 0.2, "#1f4a6e", 0, 0.09, 0.35); }) },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["wood", 3], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["rod"], parts: [["rod", 1], ["saw", 1]], tip: true, warn: true },
    { add: ["motor"], parts: [["stepper", 1], ["tube", 1], ["glue", 1]], tip: true },
    { add: ["carriage"], parts: [["wood", 1], ["drill", 1], ["glue", 1]], tip: true },
    { add: ["syringe"], parts: [["syringe", 1], ["ties", 2], ["tube", 1]], tip: true, warn: true },
    { add: ["electronics"], parts: [["nano", 1], ["wire", 6], ["computer", 1]], tip: true },
    { add: [], parts: [["scale", 1], ["ruler", 1]], tip: true },
  ],
  tests: 4,
};
