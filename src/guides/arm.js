// Scrap Build Guide: the scrap servo robot arm. 1 unit = 10 cm, the arm reaches toward +x.
// Words are in text/en.json under game.arm.tut.* and game.arm.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BLUE = "#3d5a80";
const STICK = "#c9b48a";
const TUB = "#d8d2c4";

// A hobby servo (SG90 size); its shaft points along +z of the sub-kit.
function servo(k) {
  k.box(0.23, 0.22, 0.12, BLUE, 0, 0, 0);
  k.box(0.32, 0.02, 0.12, BLUE, 0, 0.06, 0);
  k.cyl(0.05, 0.05, BLUE, 0.06, 0, 0.085, "z", 6);
  k.cyl(0.018, 0.05, C.white, 0.06, 0, 0.12, "z", 5);
  k.box(0.04, 0.2, 0.015, C.white, 0.06, 0, 0.15);
}
const SH = [0.05, 1.12]; // shoulder shaft x, y
const EL = [0.45, 2.02]; // elbow pivot x, y

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(2.4, 0.12, 1.8, C.wood, 0, 0.46, 0);
      for (const [x, z] of [[-1.05, -0.75], [1.05, -0.75], [-1.05, 0.75], [1.05, 0.75]]) k.box(0.18, 0.4, 0.18, C.wood, x, 0.2, z);
      k.box(0.26, 0.01, 0.16, C.char, 0, 0.525, 0);
    }),
  },
  baseServo: {
    from: [0, -0.6, 0],
    build: () => make((k) => servo(k.sub(-0.06, 0.38, 0, -Math.PI / 2))),
  },
  turntable: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.cyl(0.35, 0.04, C.steel, 0, 0.55, 0, "y", 10);
      k.cyl(0.6, 0.012, C.light, 0, 0.578, 0, "y", 16);
      k.cyl(0.08, 0.014, C.dark, 0, 0.58, 0, "y", 8);
    }),
  },
  uprights: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const z of [-0.18, 0.18]) k.box(0.28, 0.72, 0.05, C.wood, 0, 0.94, z);
    }),
  },
  shoulder: { from: [0, 0, 0.6], build: () => make((k) => servo(k.sub(-0.01, SH[1], 0.265))) },
  elbow: { from: [0, 0, -0.6], build: () => make((k) => servo(k.sub(0.11, SH[1], -0.265, 0, Math.PI))) },
  lowerArm: {
    from: [0, 0, 0.6],
    build: () => make((k) => {
      k.bar([SH[0], SH[1] - 0.05, 0.43], [EL[0], EL[1] + 0.05, 0.43], 0.18, 0.07, C.wood);
      k.cyl(0.02, 0.06, C.steel, SH[0], SH[1], 0.46, "z", 5);
    }),
  },
  upperArm: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.bar([0.18, 2.08, 0.47], [1.62, 1.76, 0.47], 0.17, 0.07, C.wood);
      k.cyl(0.025, 0.14, C.steel, EL[0], EL[1], 0.45, "z", 5);
    }),
  },
  linkage: {
    from: [0, 0, -0.6],
    build: () => make((k) => {
      k.bar([SH[0], SH[1], -0.4], [-0.22, 1.07, -0.4], 0.1, 0.04, STICK);
      k.bar([-0.22, 1.07, -0.42], [0.18, 2.08, -0.42], 0.1, 0.04, STICK);
      k.cyl(0.02, 0.92, C.steel, 0.18, 2.08, 0.03, "z", 5);
    }),
  },
  clawServo: { from: [0, 0.6, 0], build: () => make((k) => servo(k.sub(1.6, 1.6, 0.36))) },
  claw: {
    from: [0.6, 0, 0],
    build: () => make((k) => {
      k.bar([1.68, 1.58, 0.36], [2.0, 1.36, 0.36], 0.09, 0.03, TUB);
      k.bar([1.66, 1.6, 0.5], [2.0, 1.48, 0.5], 0.09, 0.03, TUB);
      k.box(0.04, 0.12, 0.17, TUB, 2.0, 1.42, 0.43);
    }),
  },
  board: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(0.69, 0.03, 0.53, "#2f6f73", -0.78, 0.55, 0.5);
      k.box(0.16, 0.1, 0.12, C.steel, -1.05, 0.61, 0.32);
      k.box(0.4, 0.06, 0.05, C.char, -0.72, 0.6, 0.73);
      k.box(0.08, 0.03, 0.08, C.char, -0.7, 0.58, 0.45);
    }),
  },
  wires: {
    noArrow: true,
    build: () => make((k) => {
      const W = "#c8693a";
      k.path([[-0.6, 0.6, 0.73], [-0.2, 0.55, 0.35], [-0.05, 0.4, 0.05]], 0.015, W, 4);
      k.path([[-0.65, 0.6, 0.73], [-0.25, 0.62, 0.6], [-0.1, 1.1, 0.32]], 0.015, W, 4);
      k.path([[-0.7, 0.6, 0.73], [-0.4, 0.62, -0.3], [-0.1, 1.1, -0.32]], 0.015, W, 4);
      k.path([[-0.75, 0.6, 0.73], [-0.5, 0.9, 0.55], [0.3, 1.6, 0.55], [1.0, 1.95, 0.55], [1.5, 1.66, 0.43]], 0.015, W, 4);
      k.path([[-0.85, 0.6, 0.73], [-1.0, 0.56, 0.85], [-1.25, 0.2, 0.95], [-1.6, 0.03, 1.1]], 0.02, C.char, 4);
      k.box(0.3, 0.2, 0.25, C.white, -1.75, 0.1, 1.15);
    }),
  },
  computer: {
    temp: true,
    from: [-0.8, 0, 0],
    build: () => make((k) => {
      k.box(1.1, 0.05, 0.75, C.char, -2.6, 0.03, 0.1);
      k.box(1.1, 0.72, 0.04, C.char, -2.6, 0.4, -0.29, [-0.25, 0, 0]);
      k.box(0.98, 0.6, 0.01, C.warm, -2.6, 0.4, -0.26, [-0.25, 0, 0]);
      k.path([[-2.05, 0.05, 0.1], [-1.5, 0.05, 0.3], [-1.2, 0.3, 0.32], [-1.1, 0.6, 0.32]], 0.02, C.dark, 4);
    }),
  },
};

export default {
  id: "arm",
  level: "intermediate",
  pieces,
  parts: [
    { key: "servo", icon: () => make((k) => servo(k)) },
    { key: "brain", buy: true, icon: () => make((k) => {
      k.box(0.69, 0.03, 0.53, "#2f6f73", 0, 0, 0);
      k.box(0.16, 0.1, 0.12, C.steel, -0.27, 0.06, -0.18);
      k.box(0.4, 0.06, 0.05, C.char, 0.06, 0.05, 0.23);
    }) },
    { key: "base", icon: () => make((k) => k.box(2.4, 0.12, 1.8, C.wood, 0, 0, 0)) },
    { key: "table", icon: () => pieces.turntable.build() },
    { key: "strip", icon: () => make((k) => { k.box(1.4, 0.03, 0.15, C.wood, 0, 0, 0); k.box(1.4, 0.03, 0.15, C.wood, 0.1, 0.04, 0.2); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "claw", icon: () => pieces.claw.build() },
    { key: "power", icon: () => make((k) => {
      k.box(0.3, 0.2, 0.25, C.white, 0, 0, 0);
      k.path([[0.15, 0, 0], [0.5, 0.1, 0.1], [0.8, -0.1, 0.2]], 0.02, C.char, 4);
    }) },
  ],
  tools: [
    { key: "glue", icon: TOOLS.glueGun },
    { key: "knife", icon: TOOLS.knife },
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "drill", icon: TOOLS.drill },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "pc", icon: TOOLS.computer },
  ],
  extraIcons: { jumpers: TOOLS.jumpers },
  overview: 6,
  steps: [
    { add: ["base"], parts: [["base", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["baseServo"], parts: [["servo", 1], ["screwdriver", 1]], tip: true },
    { add: ["turntable"], parts: [["table", 1], ["glue", 1]], tip: true },
    { add: ["uprights"], parts: [["strip", 2], ["glue", 1]] },
    { add: ["shoulder"], parts: [["servo", 1], ["drill", 1]], tip: true },
    { add: ["elbow"], parts: [["servo", 1], ["drill", 1]] },
    { add: ["lowerArm"], parts: [["strip", 1], ["screwdriver", 1]], tip: true },
    { add: ["upperArm"], parts: [["strip", 1], ["screwdriver", 1]], tip: true },
    { add: ["linkage"], parts: [["stick", 2], ["screwdriver", 1]], tip: true },
    { add: ["clawServo"], parts: [["servo", 1], ["glue", 1]] },
    { add: ["claw"], parts: [["claw", 1], ["knife", 1]], warn: true },
    { add: ["board", "wires"], parts: [["brain", 1], ["jumpers", 1], ["power", 1]], tip: true, warn: true },
    { add: ["computer"], parts: [["pc", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
