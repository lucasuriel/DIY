// Scrap Build Guide: a rocker-bogie rover from old toy motors. 1 unit = 10 cm. On each side a long
// popsicle-stick rocker runs from the front wheel up to a bolt in the body's side, then down to a
// second bolt that carries the bogie; the bogie holds the middle and back wheels. A stick across
// the top (the differential) links the two rockers. Six toy motors turn bottle-cap wheels. Inside
// the open food box sit the batteries, a motor driver and an Arduino Nano (the rover's computer),
// with wires taped along the legs to every motor; an ultrasonic sensor on the front is its hazard
// eyes, and an old phone rides on a stick mast. Words are in text/en.json under game.rover.tut.*
// and game.rover.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const STICK = "#c9a46a";
const MOTOR = "#B3AA9D";
const CAP = "#d0503a";
const BOX = "#d8d4c8";
const HOLDER = "#24242c";
const AA = "#39a0d0";
const WIRE = "#d04040";
const PHONE = "#2b2b35";
const NANO = "#2f5fa0";
const DRV = "#c83a2a";
const SONAR = "#2f6fb0";
const BANK = "#E6E0D2";
const LIME = "#39FF14";

const WX = [1.3, 0, -1.3]; // wheel x: front, middle, back
const WY = 0.32; // wheel centre height
const LZ = 0.9; // legs, each side
const WZ = 1.12; // wheels, each side
const PIV = [0.15, 1.15]; // rocker pivot on the body (x, y)
const BOG = [-0.65, 0.78]; // bogie pivot on the rocker (x, y)
const HUB = 0.55; // leg ends sit above the wheel centres

const sides = (fn) => { for (const s of [1, -1]) fn(s); };
const DX = -0.45; // differential bar across the top (x)
const DY = 2.0;
// Where the differential link meets the rocker (on its back arm, between the pivots).
const DLY = PIV[1] + ((DX - PIV[0]) / (BOG[0] - PIV[0])) * (BOG[1] - PIV[1]) + 0.04;

const pieces = {
  rockers: {
    from: [0, 0, 0.8],
    build: () => make((k) => sides((s) => {
      k.bar([WX[0], HUB, s * LZ], [PIV[0], PIV[1], s * LZ], 0.14, 0.04, STICK);
      k.bar([PIV[0], PIV[1], s * LZ], [BOG[0], BOG[1], s * LZ], 0.14, 0.04, STICK);
    })),
  },
  bogies: {
    from: [0, -0.5, 0.8],
    build: () => make((k) => sides((s) => {
      const z = s * (LZ + 0.05);
      k.bar([WX[1], HUB, z], [BOG[0], BOG[1], z], 0.14, 0.04, STICK);
      k.bar([BOG[0], BOG[1], z], [WX[2], HUB, z], 0.14, 0.04, STICK);
      k.cyl(0.05, 0.25, C.steel, BOG[0], BOG[1], s * (LZ + 0.02), "z", 6);
      k.cyl(0.08, 0.04, C.steel, BOG[0], BOG[1], s * (LZ + 0.12), "z", 6);
    })),
  },
  motors: {
    from: [0, 0.6, 0],
    build: () => make((k) => sides((s) => {
      for (const x of WX) {
        k.cyl(0.13, 0.3, MOTOR, x, WY, s * (LZ + 0.08), "z", 8);
        k.box(0.1, HUB - WY, 0.08, STICK, x, (HUB + WY) / 2, s * LZ);
      }
    })),
  },
  wheels: {
    from: [0, 0, 1.0],
    build: () => make((k) => sides((s) => {
      for (const x of WX) {
        k.cyl(0.3, 0.12, CAP, x, WY, s * (WZ - 0.06), "z", 10);
        k.cyl(0.3, 0.12, CAP, x, WY, s * (WZ + 0.06), "z", 10);
        k.cyl(0.08, 0.03, C.white, x, WY, s * (WZ + 0.13), "z", 6);
      }
    })),
  },
  body: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      // The food box, lid off so the electronics inside can be reached.
      k.box(2.2, 0.05, 1.5, BOX, 0, 1.175, 0);
      k.box(2.2, 0.6, 0.05, BOX, 0, 1.45, 0.725);
      k.box(2.2, 0.6, 0.05, BOX, 0, 1.45, -0.725);
      k.box(0.05, 0.6, 1.5, BOX, 1.075, 1.45, 0);
      k.box(0.05, 0.6, 1.5, BOX, -1.075, 1.45, 0);
      sides((s) => {
        k.cyl(0.05, 0.4, C.steel, PIV[0], PIV[1], s * 0.8, "z", 6);
        k.cyl(0.09, 0.04, C.steel, PIV[0], PIV[1], s * (LZ + 0.06), "z", 6);
      });
    }),
  },
  diff: {
    from: [0, 0.9, 0],
    build: () => make((k) => {
      // A stick across the top on a bolt in the middle, tied to each rocker by a short wire link.
      k.box(0.12, 0.08, 2.0, STICK, DX, DY, 0);
      k.box(0.1, DY - 1.2, 0.1, STICK, DX, (DY + 1.2) / 2, 0);
      k.cyl(0.05, 0.25, C.steel, DX, DY, 0, "x", 6);
      sides((s) => k.path([[DX, DY, s * 0.95], [DX, DLY, s * (LZ + 0.02)]], 0.02, C.steel, 4));
    }),
  },
  brain: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      // Batteries at the back, the motor driver in the middle, the Nano at the front, all on the floor.
      k.box(0.7, 0.12, 1.1, HOLDER, -0.65, 1.26, 0);
      for (let i = 0; i < 4; i++) k.cyl(0.07, 0.5, AA, -0.65, 1.36, -0.36 + i * 0.24, "x", 6);
      k.box(0.5, 0.06, 0.5, DRV, 0.1, 1.23, -0.2);
      k.box(0.25, 0.25, 0.35, C.char, 0.1, 1.38, -0.2);
      for (let i = 0; i < 4; i++) k.box(0.02, 0.2, 0.35, C.dark, 0.0 + i * 0.07, 1.48, -0.2);
      k.box(0.25, 0.06, 0.6, NANO, 0.6, 1.23, 0.3);
      k.box(0.1, 0.05, 0.05, LIME, 0.62, 1.28, 0.05);
      // Power bank for the Nano, and the control wires from the Nano to the driver.
      k.box(0.35, 0.18, 0.55, BANK, 0.65, 1.29, -0.4);
      k.path([[0.6, 1.27, 0.05], [0.4, 1.3, -0.05], [0.3, 1.28, -0.12]], 0.02, "#e0b040", 4);
      k.path([[0.55, 1.27, 0.05], [0.35, 1.32, 0.0], [0.3, 1.3, -0.05]], 0.02, C.rubber, 4);
      k.path([[0.65, 1.3, -0.12], [0.65, 1.3, 0.0]], 0.02, C.rubber, 4);
    }),
  },
  power: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      // The switch on the back wall, between the batteries and the driver.
      k.box(0.08, 0.15, 0.25, C.char, -1.12, 1.55, 0.35);
      k.cyl(0.025, 0.15, C.steel, -1.2, 1.6, 0.35, "x", 4);
      k.path([[-0.4, 1.3, 0.4], [-1.0, 1.45, 0.38], [-1.05, 1.5, 0.35]], 0.02, WIRE, 4);
      k.path([[-1.05, 1.5, 0.3], [-0.3, 1.32, 0.0], [-0.15, 1.27, -0.1]], 0.02, WIRE, 4);
      // Motor wires: out through a hole by each pivot and taped along the top of the legs.
      sides((s) => {
        const z = s * (LZ + 0.04);
        k.path([[0.1, 1.28, s * -0.0], [0.15, 1.3, s * 0.7], [PIV[0], PIV[1] + 0.1, z]], 0.022, WIRE, 4);
        k.path([[PIV[0], PIV[1] + 0.1, z], [WX[0], HUB + 0.1, z], [WX[0], WY + 0.12, s * (LZ + 0.1)]], 0.02, WIRE, 4);
        k.path([[PIV[0], PIV[1] + 0.1, z], [BOG[0], BOG[1] + 0.1, z]], 0.02, WIRE, 4);
        k.path([[BOG[0], BOG[1] + 0.1, z], [WX[1], HUB + 0.1, z], [WX[1], WY + 0.12, s * (LZ + 0.1)]], 0.02, WIRE, 4);
        k.path([[BOG[0], BOG[1] + 0.1, z], [WX[2], HUB + 0.1, z], [WX[2], WY + 0.12, s * (LZ + 0.1)]], 0.02, WIRE, 4);
        for (const [x, y] of [[(WX[0] + PIV[0]) / 2, (HUB + PIV[1]) / 2 + 0.1], [(BOG[0] + WX[2]) / 2, (BOG[1] + HUB) / 2 + 0.1]]) k.box(0.1, 0.06, 0.06, "#c9b48a", x, y, z);
      });
    }),
  },
  eyes: {
    from: [0.8, 0, 0],
    build: () => make((k) => {
      // The ultrasonic sensor on the front wall: one "eye" sends a click, the other hears the echo.
      k.box(0.06, 0.22, 0.5, SONAR, 1.13, 1.45, 0);
      for (const z of [-0.13, 0.13]) k.cyl(0.08, 0.1, C.steel, 1.19, 1.45, z, "x", 8);
      k.path([[1.08, 1.4, 0.05], [0.85, 1.3, 0.2], [0.7, 1.27, 0.3]], 0.02, "#e0b040", 4);
    }),
  },
  mast: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.box(0.12, 2.0, 0.12, STICK, 0.75, 2.2, -0.62);
      k.box(0.12, 0.12, 0.12, C.char, 0.75, 1.75, -0.62);
      k.box(0.12, 0.35, 0.75, PHONE, 0.8, 3.35, -0.62);
      k.box(0.02, 0.3, 0.65, "#3a5a7a", 0.87, 3.35, -0.62);
      k.cyl(0.06, 0.04, C.glass, 0.87, 3.45, -0.82, "x", 6);
    }),
  },
};

export default {
  id: "rover",
  level: "advanced",
  pieces,
  parts: [
    { key: "motors", icon: () => make((k) => { k.cyl(0.25, 0.6, MOTOR, 0, 0, 0, "x", 8); k.cyl(0.03, 0.3, C.steel, 0.45, 0, 0, "x", 4); }) },
    { key: "caps", icon: () => make((k) => { for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) k.cyl(0.22, 0.14, CAP, x, 0, z, "y", 8); }) },
    { key: "sticks", icon: () => make((k) => { for (const z of [-0.15, 0, 0.15]) k.box(1.5, 0.03, 0.12, STICK, 0, z * 0.2, z); }) },
    { key: "bolts", icon: () => make((k) => { k.cyl(0.06, 0.8, C.steel, 0, 0, 0, "x", 6); k.cyl(0.14, 0.08, C.steel, -0.42, 0, 0, "x", 6); k.cyl(0.12, 0.1, C.steel, 0.25, 0, 0, "x", 6); }) },
    { key: "box", icon: () => make((k) => { k.box(1.4, 0.5, 0.9, BOX, 0, 0, 0); k.box(1.45, 0.06, 0.95, C.white, 0, 0.28, 0); }) },
    { key: "holder", icon: () => make((k) => { k.box(1.1, 0.12, 0.7, HOLDER, 0, 0, 0); for (let i = 0; i < 4; i++) k.cyl(0.07, 0.5, AA, 0, 0.1, -0.24 + i * 0.16, "x", 6); }) },
    { key: "switch", icon: () => make((k) => { k.box(0.5, 0.25, 0.35, C.char, 0, 0, 0); k.cyl(0.04, 0.35, C.steel, 0.08, 0.28, 0, "y", 4); k.path([[-0.25, 0, 0], [-0.6, -0.2, 0.2], [-0.8, 0, 0.4]], 0.03, WIRE, 4); }) },
    { key: "phone", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, PHONE, 0, 0, 0); k.box(0.52, 0.95, 0.02, "#3a5a7a", 0, 0, 0.05); }) },
    { key: "bank", icon: () => make((k) => { k.box(0.6, 0.3, 1.0, BANK, 0, 0, 0); k.box(0.2, 0.08, 0.05, C.char, 0, 0.05, 0.5); }) },
    { key: "nano", buy: true, icon: () => make((k) => { k.box(0.5, 1.4, 0.08, NANO, 0, 0, 0); k.box(0.25, 0.18, 0.12, C.steel, 0, 0.65, 0.05); }) },
    { key: "driver", buy: true, icon: () => make((k) => { k.box(0.9, 0.9, 0.08, DRV, 0, 0, 0); k.box(0.45, 0.45, 0.4, C.char, 0, 0, 0.2); for (const x of [-0.35, 0.35]) k.box(0.15, 0.25, 0.15, "#2f6fb0", x, -0.3, 0.1); }) },
    { key: "sonar", buy: true, icon: () => make((k) => { k.box(1.2, 0.5, 0.08, SONAR, 0, 0, 0); for (const x of [-0.32, 0.32]) k.cyl(0.2, 0.25, C.steel, x, 0, 0.15, "z", 10); }) },
  ],
  tools: [
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "drill", icon: TOOLS.drill },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "knife", icon: TOOLS.knife },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "computer", icon: TOOLS.computer },
  ],
  overview: 6,
  steps: [
    { add: ["rockers"], parts: [["sticks", 4], ["knife", 1], ["ruler", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["bogies"], parts: [["sticks", 4], ["bolts", 2], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["motors"], parts: [["motors", 6], ["screwdriver", 1], ["holder", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["wheels"], parts: [["caps", 12], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["body"], parts: [["box", 1], ["bolts", 2], ["drill", 1], ["screwdriver", 1]], tip: true },
    { add: ["diff"], parts: [["sticks", 2], ["bolts", 1], ["drill", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["brain"], parts: [["holder", 1], ["driver", 1], ["nano", 1], ["bank", 1], ["glue", 1]], tip: true },
    { add: ["power"], parts: [["switch", 1], ["iron", 1], ["drill", 1]], tip: true, warn: true },
    { add: ["eyes"], parts: [["sonar", 1], ["glue", 1], ["computer", 1]], tip: true },
    { add: ["mast"], parts: [["phone", 1], ["sticks", 2], ["glue", 1]], tip: true },
  ],
  tests: 4,
};
