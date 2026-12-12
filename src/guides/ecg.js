// Scrap Build Guide: a finger pulse monitor. 1 unit = 2 cm. A wooden clothes peg holds a bright
// red LED on one jaw and a light sensor on the other, wrapped in black tape; wires run to a
// breadboard with an Arduino Nano, plugged into a laptop that draws the pulse. Words are in
// text/en.json under game.ecg.tut.* and game.ecg.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const WOOD = "#c9a46a";
const BREAD = "#E6E0D2";
const NANO = "#2f5fa0";
const LED = "#e04040";
const LDR = "#c8a060";
const TAPE = "#1c1c22";
const LAPTOP = "#3A3834";
const LIME = "#39FF14";
const W = ["#d04040", "#1c1c22", "#e0b040", "#3a60c0"];

const pieces = {
  board: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(3.2, 0.2, 1.4, BREAD, 1.2, 0.1, 0);
      for (let x = -0.2; x < 2.6; x += 0.2) for (const z of [-0.4, -0.2, 0.2, 0.4]) k.box(0.06, 0.02, 0.06, C.char, 1.2 + x - 1.2 + 0.0, 0.21, z);
      k.box(1.8, 0.12, 0.6, NANO, 1.6, 0.27, 0);
      k.box(0.3, 0.12, 0.3, C.steel, 2.6, 0.3, 0);
    }),
  },
  clip: {
    from: [-0.8, 0.6, 0],
    build: () => make((k) => {
      k.box(2.4, 0.18, 0.4, WOOD, -2.0, 0.6, 0, [0, 0, 0.08]);
      k.box(2.4, 0.18, 0.4, WOOD, -2.0, 0.15, 0, [0, 0, -0.08]);
      k.cyl(0.18, 0.42, C.steel, -1.4, 0.38, 0, "z", 8);
      k.cyl(0.12, 0.2, LED, -2.7, 0.5, 0, "y", 8);
      k.box(0.3, 0.1, 0.3, LDR, -2.7, 0.27, 0);
    }),
  },
  shield: {
    from: [-0.6, 0.6, 0.4],
    build: () => make((k) => {
      k.box(0.8, 0.2, 0.5, TAPE, -2.7, 0.68, 0);
      k.box(0.8, 0.2, 0.5, TAPE, -2.7, 0.1, 0);
    }),
  },
  wires: {
    from: [0, 0.5, 0.6],
    build: () => make((k) => {
      W.forEach((c, i) => k.path([[-2.5, 0.4 - i * 0.05, -0.1 + i * 0.05], [-1.0, 0.3, 0.3 + i * 0.05], [0.2, 0.25, -0.3 + i * 0.2]], 0.03, c, 4));
      k.cyl(0.04, 0.3, "#c8a060", 0.5, 0.24, -0.3, "x", 6);
      k.cyl(0.04, 0.3, "#8a6a4a", 0.5, 0.24, 0.3, "x", 6);
    }),
  },
  laptop: {
    from: [0.8, 0.4, -0.6],
    build: () => make((k) => {
      k.box(3.2, 0.12, 2.0, LAPTOP, 5.0, 0.06, -0.3);
      k.box(3.2, 2.0, 0.1, LAPTOP, 5.0, 1.1, -1.3, [-0.25, 0, 0]);
      k.box(2.9, 1.7, 0.02, "#0f1f2a", 5.0, 1.12, -1.22, [-0.25, 0, 0]);
      const pts = [];
      for (let i = 0; i <= 24; i++) { const x = 3.7 + i * 0.11; const p = (i % 8) / 8; pts.push([x, 1.0 + 0.5 * Math.exp(-(((p - 0.25) / 0.08) ** 2)) - 0.12 * Math.exp(-(((p - 0.5) / 0.1) ** 2)), -1.18 + (1.0 - 1.0) * 0.25]); }
      k.path(pts, 0.025, LIME, 4);
      k.path([[2.8, 0.25, 0], [3.4, 0.1, -0.1]], 0.04, C.char, 4);
    }),
  },
};

export default {
  id: "ecg",
  level: "intermediate",
  pieces,
  parts: [
    { key: "nano", buy: true, icon: () => make((k) => { k.box(0.5, 1.4, 0.08, NANO, 0, 0, 0); k.box(0.25, 0.18, 0.12, C.steel, 0, 0.65, 0.05); }) },
    { key: "breadboard", buy: true, icon: () => make((k) => { k.box(1.4, 0.1, 0.8, BREAD, 0, 0, 0); for (let x = -0.5; x <= 0.5; x += 0.25) k.box(0.05, 0.02, 0.05, C.char, x, 0.06, 0.2); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "ldr", buy: true, icon: () => make((k) => { k.cyl(0.25, 0.1, LDR, 0, 0, 0, "y", 10); k.cyl(0.02, 0.6, C.steel, -0.08, -0.35, 0, "y", 4); k.cyl(0.02, 0.6, C.steel, 0.08, -0.35, 0, "y", 4); }) },
    { key: "resistors", buy: true, icon: () => make((k) => { for (const z of [-0.15, 0.15]) { k.cyl(0.08, 0.4, "#c8a060", 0, 0, z, "x", 6); k.cyl(0.015, 1.0, C.steel, 0, 0, z, "x", 4); } }) },
    { key: "peg", icon: () => make((k) => { k.box(1.4, 0.12, 0.25, WOOD, 0, 0.1, 0, [0, 0, 0.1]); k.box(1.4, 0.12, 0.25, WOOD, 0, -0.1, 0, [0, 0, -0.1]); k.cyl(0.1, 0.27, C.steel, 0.3, 0, 0, "z", 8); }) },
    { key: "wire", icon: () => make((k) => W.forEach((c, i) => k.path([[-0.6, 0.3 - i * 0.15, 0], [0, 0.4 - i * 0.15, 0.1], [0.6, 0.3 - i * 0.15, 0]], 0.035, c, 4))) },
    { key: "usb", icon: () => make((k) => { k.path([[-0.6, 0, 0], [-0.1, 0.3, 0], [0.3, -0.2, 0], [0.6, 0, 0]], 0.04, C.char, 4); k.box(0.2, 0.1, 0.15, C.steel, 0.7, 0, 0); }) },
  ],
  tools: [
    { key: "computer", icon: TOOLS.computer },
    { key: "tape", icon: TOOLS.tape },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "drill", icon: TOOLS.drill },
    { key: "pliers", icon: TOOLS.pliers },
    { key: "meter", icon: TOOLS.multimeter },
  ],
  overview: 6,
  steps: [
    { add: ["board"], parts: [["nano", 1], ["breadboard", 1], ["usb", 1]], tip: true },
    { add: ["clip"], parts: [["peg", 1], ["led", 1], ["ldr", 1], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["shield"], parts: [["tape", 1]], tip: true },
    { add: ["wires"], parts: [["wire", 4], ["resistors", 2], ["pliers", 1]], tip: true },
    { add: ["laptop"], parts: [["computer", 1], ["usb", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
