// Scrap Build Guide: a sonar scanner. 1 unit = 2 cm. On a cardboard box, a small servo turns an
// ultrasonic distance sensor from side to side; an Arduino reads the distance at each angle and a
// laptop draws the sweep like a scanner screen. A cup and a book stand in front as things to find.
// Words are in text/en.json under game.ultrasound.tut.* and game.ultrasound.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOXC = "#b08a5a";
const SERVO = "#3a60c0";
const SONAR = "#2f6fb0";
const NANO = "#2f5fa0";
const LAPTOP = "#3A3834";
const CUP = "#d0503a";
const BOOK = "#3a8a5a";
const LIME = "#39FF14";

const pieces = {
  box: {
    from: [0, -0.6, 0],
    build: () => make((k) => k.box(3.0, 1.6, 2.4, BOXC, 0, 0.8, 0)),
  },
  servo: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(1.2, 0.7, 0.6, SERVO, 0, 1.95, 0);
      k.box(1.6, 0.08, 0.6, SERVO, 0, 2.0, 0);
      k.cyl(0.15, 0.2, "#E6E0D2", 0.3, 2.4, 0, "y", 8);
      k.box(1.0, 0.08, 0.2, "#E6E0D2", 0.3, 2.52, 0);
    }),
  },
  sensor: {
    from: [0, 0.8, 0.4],
    build: () => make((k) => {
      k.box(2.0, 0.9, 0.12, SONAR, 0.3, 3.05, 0.1);
      for (const x of [-0.3, 0.9]) k.cyl(0.33, 0.35, C.steel, x, 3.05, 0.3, "z", 10);
      k.box(0.5, 0.3, 0.3, "#E6E0D2", 0.3, 2.6, 0.0);
    }),
  },
  board: {
    from: [0.8, 0.6, 0],
    build: () => make((k) => {
      k.box(1.8, 0.12, 0.6, NANO, 0.0, 1.66, -0.8);
      ["#d04040", "#1c1c22", "#e0b040", "#3a60c0"].forEach((c, i) => k.path([[0.6 - i * 0.2, 3.0, -0.05], [0.7 - i * 0.2, 2.2, -0.5], [0.4 - i * 0.2, 1.75, -0.8]], 0.03, c, 4));
      ["#e0b040", "#d04040", "#1c1c22"].forEach((c, i) => k.path([[-0.6, 1.9, -0.25 + i * 0.05], [-0.6, 1.75, -0.6]], 0.03, c, 4));
    }),
  },
  laptop: {
    from: [0.8, 0.4, -0.6],
    build: () => make((k) => {
      k.box(3.2, 0.12, 2.0, LAPTOP, 4.2, 0.06, -1.0);
      k.box(3.2, 2.0, 0.1, LAPTOP, 4.2, 1.1, -2.0, [-0.25, 0, 0]);
      k.box(2.9, 1.7, 0.02, "#0f1f2a", 4.2, 1.12, -1.92, [-0.25, 0, 0]);
      for (let i = 0; i <= 6; i++) { const a = Math.PI * (i / 6); k.path([[4.2, 0.45, -1.75], [4.2 + Math.cos(a) * 1.2, 0.45 + Math.sin(a) * 1.2, -1.75 - Math.sin(a) * 0.3]], 0.02, "#1a6a1a", 4); }
      k.box(0.25, 0.15, 0.03, LIME, 3.7, 1.15, -1.9);
      k.box(0.25, 0.15, 0.03, LIME, 4.6, 1.3, -1.95);
      k.path([[1.0, 1.66, -0.8], [2.0, 0.3, -0.9], [2.7, 0.1, -0.9]], 0.04, C.char, 4);
    }),
  },
  targets: {
    from: [0, 0, 1.0],
    build: () => make((k) => {
      k.cyl(0.5, 1.2, CUP, -1.5, 0.6, 5.0, "y", 10, 0.6);
      k.box(1.8, 2.4, 0.4, BOOK, 1.8, 1.2, 6.0, [0, -0.3, 0]);
    }),
  },
};

export default {
  id: "ultrasound",
  level: "intermediate",
  pieces,
  parts: [
    { key: "nano", buy: true, icon: () => make((k) => { k.box(0.5, 1.4, 0.08, NANO, 0, 0, 0); k.box(0.25, 0.18, 0.12, C.steel, 0, 0.65, 0.05); }) },
    { key: "sonar", buy: true, icon: () => make((k) => { k.box(1.2, 0.5, 0.08, SONAR, 0, 0, 0); for (const x of [-0.32, 0.32]) k.cyl(0.2, 0.25, C.steel, x, 0, 0.15, "z", 10); }) },
    { key: "servo", buy: true, icon: () => make((k) => { k.box(0.8, 0.45, 0.4, SERVO, 0, 0, 0); k.box(1.1, 0.05, 0.4, SERVO, 0, 0.05, 0); k.box(0.6, 0.06, 0.12, "#E6E0D2", 0.15, 0.32, 0); }) },
    { key: "wire", icon: () => make((k) => ["#d04040", "#1c1c22", "#e0b040", "#3a60c0"].forEach((c, i) => k.path([[-0.6, 0.3 - i * 0.15, 0], [0, 0.4 - i * 0.15, 0.1], [0.6, 0.3 - i * 0.15, 0]], 0.035, c, 4))) },
    { key: "box", icon: () => make((k) => k.box(1.2, 0.6, 1.0, BOXC, 0, 0, 0)) },
    { key: "usb", icon: () => make((k) => { k.path([[-0.6, 0, 0], [-0.1, 0.3, 0], [0.3, -0.2, 0], [0.6, 0, 0]], 0.04, C.char, 4); k.box(0.2, 0.1, 0.15, C.steel, 0.7, 0, 0); }) },
    { key: "targets", icon: () => make((k) => { k.cyl(0.3, 0.7, CUP, -0.4, 0, 0, "y", 10, 0.35); k.box(0.7, 0.9, 0.2, BOOK, 0.4, 0.1, 0); }) },
  ],
  tools: [
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "computer", icon: TOOLS.computer },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "tape", icon: TOOLS.tape },
    { key: "screwdriver", icon: TOOLS.screwdriver },
  ],
  overview: 6,
  steps: [
    { add: ["box"], parts: [["box", 1], ["scissors", 1]], tip: true },
    { add: ["servo"], parts: [["servo", 1], ["glue", 1], ["screwdriver", 1]], tip: true },
    { add: ["sensor"], parts: [["sonar", 1], ["glue", 1], ["tape", 1]], tip: true },
    { add: ["board"], parts: [["nano", 1], ["wire", 7], ["tape", 1]], tip: true, warn: true },
    { add: ["laptop"], parts: [["computer", 1], ["usb", 1]], tip: true },
    { add: ["targets"], parts: [["targets", 2], ["ruler", 1]], tip: true },
  ],
  tests: 4,
};
