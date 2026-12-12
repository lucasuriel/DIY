// Scrap Build Guide: a shoebox factory on a thick card slab, with popsicle-stick portal frames, a
// roof with clear skylights, a loading dock, and a paper-strip conveyor turned by a pencil.
// 1 unit = 10 cm. Like the factory in the Civil Yard, the front is left open to see the line.
// Words are in text/en.json under game.factory.tut.* and game.factory.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const SLAB = "#a89c88";
const STICK = "#c9b48a";
const BOXC = "#8a9aa0"; // shoebox card, painted
const LID = "#7a8288";
const PAPER = "#E6E0D2";
const PENCIL = "#e0b020";
const STRING = "#c84a3a";
const MACH = "#3d6a5a";
const CAP = "#c84a3a";

const BX = 1.5; // half the footprint along x
const BZ = 0.9; // half the footprint along z
const Y0 = 0.2; // slab top
const Y1 = 1.2; // wall top
const YR = 1.47; // rafter apex
const FX = [-1.4, -0.47, 0.47, 1.4]; // frame positions
const BELT_Z = -0.2;
const BELT_Y = 0.55; // pencil axle height
const ROLL = [-1.0, 0.9]; // the two pencils

// A wall panel of card with one rectangular hole, along x (at z) or along z (at x).
function panel(k, axis, c, a, b, y0, y1, hole, color = BOXC) {
  const put = (u0, u1, v0, v1) => {
    if (u1 - u0 < 0.005 || v1 - v0 < 0.005) return;
    if (axis === "x") k.box(u1 - u0, v1 - v0, 0.03, color, (u0 + u1) / 2, (v0 + v1) / 2, c);
    else k.box(0.03, v1 - v0, u1 - u0, color, c, (v0 + v1) / 2, (u0 + u1) / 2);
  };
  if (!hole) return put(a, b, y0, y1);
  const [h0, h1, hb, ht] = hole;
  put(a, h0, y0, y1);
  put(h1, b, y0, y1);
  put(h0, h1, y0, hb);
  put(h0, h1, ht, y1);
}
const DOCK = [-0.35, 0.35, Y0, 0.85];
const DOOR = [0.4, 0.62, Y0, 0.6];
const SKY = [[-1.1, -0.5], [-0.3, 0.3], [0.5, 1.1]];
const SV = [0.35, 0.68]; // skylight band up the slope

// A frame kit lying in one roof slope: local x along the ridge, local y up the slope.
function slope(k, s) {
  const run = BZ + 0.1;
  const rise = YR + 0.05 - (Y1 + 0.03);
  return { f: k.frame([0, Y1 + 0.03, s * run], [s, 0, 0], [0, rise, -s * run]), len: Math.hypot(run, rise) };
}

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(4.4, 0.05, 2.6, CARD, 0, 0.025, 0)),
  },
  slab: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (let i = 0; i < 3; i++) k.box(2 * BX, 0.05, 2 * BZ, SLAB, 0, 0.075 + i * 0.05, 0);
    }),
  },
  frames: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const x of FX) {
        for (const s of [-1, 1]) {
          k.bar([x, Y0, s * (BZ - 0.05)], [x, Y1, s * (BZ - 0.05)], 0.03, 0.1, STICK);
          k.bar([x, Y1 - 0.03, s * BZ], [x, YR, 0], 0.03, 0.1, STICK);
          k.bar([x, Y1 - 0.22, s * (BZ - 0.05)], [x, Y1 + 0.0, s * (BZ - 0.28)], 0.035, 0.12, CARD);
        }
        k.box(0.035, 0.12, 0.2, CARD, x, YR - 0.06, 0);
      }
    }),
  },
  eaves: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) k.box(2 * BX + 0.05, 0.03, 0.1, STICK, 0, Y1 + 0.015, s * (BZ - 0.05));
      // String cross bracing in the two end bays of the back wall.
      for (const [a, b] of [[FX[0], FX[1]], [FX[2], FX[3]]]) {
        k.rod([a, Y0 + 0.05, -BZ + 0.02], [b, Y1 - 0.05, -BZ + 0.02], 0.008, STRING, 4);
        k.rod([b, Y0 + 0.05, -BZ + 0.02], [a, Y1 - 0.05, -BZ + 0.02], 0.008, STRING, 4);
      }
    }),
  },
  cladding: {
    from: [0, 0, -0.7],
    build: () => make((k) => {
      panel(k, "x", -BZ - 0.03, -BX - 0.03, BX + 0.03, Y0, Y1, null);
      panel(k, "z", BX + 0.03, -BZ - 0.03, BZ, Y0, Y1, DOCK);
      panel(k, "z", -BX - 0.03, -BZ - 0.03, BZ, Y0, Y1, DOOR);
      // Gable triangles above the end walls, as stepped card strips.
      for (const x of [-BX - 0.03, BX + 0.03]) {
        for (let i = 0; i < 3; i++) {
          const y = Y1 + 0.045 + i * 0.09;
          const w = 2 * BZ * (1 - (i + 0.5) / 3.2);
          k.box(0.03, 0.09, w, BOXC, x, y, 0);
        }
      }
    }),
  },
  roof: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        const { f, len } = slope(k, s);
        const put = (u0, u1, v0, v1) => f.box(u1 - u0, v1 - v0, 0.03, LID, (u0 + u1) / 2, (v0 + v1) / 2, 0);
        const cuts = [-BX - 0.15, ...SKY.flat(), BX + 0.15];
        for (let i = 0; i < cuts.length - 1; i++) {
          const inHole = i % 2 === 1;
          if (inHole) {
            put(cuts[i], cuts[i + 1], 0, SV[0]);
            put(cuts[i], cuts[i + 1], SV[1], len);
          } else put(cuts[i], cuts[i + 1], 0, len);
        }
      }
    }),
  },
  skylights: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        const { f } = slope(k, s);
        for (const [a, b] of SKY) k.glass(f.box(b - a + 0.06, SV[1] - SV[0] + 0.06, 0.01, C.glass, (a + b) / 2, (SV[0] + SV[1]) / 2, -0.02), 0.5);
      }
    }),
  },
  dock: {
    from: [0.7, 0.3, 0],
    build: () => make((k) => {
      k.box(0.2, 0.015, 0.6, C.steel, BX + 0.1, Y0 + 0.008, 0);
      for (const z of [-0.25, 0.25]) k.box(0.06, 0.1, 0.1, C.rubber, BX + 0.06, 0.12, z);
      k.box(0.55, 0.02, 0.95, CARD, BX + 0.3, 1.0, 0);
      for (const z of [-0.42, 0.42]) k.bar([BX + 0.05, 0.75, z], [BX + 0.55, 0.99, z], 0.03, 0.08, STICK);
    }),
  },
  stands: {
    from: [0, 0.6, 0.5],
    build: () => make((k) => {
      for (const x of ROLL) {
        for (const z of [BELT_Z - 0.2, BELT_Z + 0.2]) k.box(0.18, BELT_Y + 0.1 - Y0, 0.03, CARD, x, (Y0 + BELT_Y + 0.1) / 2, z);
        k.box(0.18, 0.03, 0.45, CARD, x, Y0 + 0.015, BELT_Z);
      }
      k.cyl(0.04, 0.6, PENCIL, ROLL[0], BELT_Y, BELT_Z, "z", 6);
      k.cyl(0.04, 1.6, PENCIL, ROLL[1], BELT_Y, BELT_Z + 0.5, "z", 6);
      k.cone(0.04, 0.08, "#d8c8a0", ROLL[1], BELT_Y, BELT_Z + 1.34, "z", 6);
    }),
  },
  belt: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      const L = ROLL[1] - ROLL[0];
      const mid = (ROLL[0] + ROLL[1]) / 2;
      k.box(L, 0.01, 0.32, PAPER, mid, BELT_Y + 0.045, BELT_Z);
      k.box(L, 0.01, 0.32, PAPER, mid, BELT_Y - 0.045, BELT_Z);
      for (const x of ROLL) k.cyl(0.05, 0.32, PAPER, x, BELT_Y, BELT_Z, "z", 8);
    }),
  },
  machines: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(0.32, 0.6, 0.5, MACH, -1.3, Y0 + 0.3, BELT_Z);
      for (const z of [BELT_Z - 0.25, BELT_Z + 0.25]) k.box(0.5, BELT_Y + 0.25 - Y0, 0.04, "#c8693a", -0.1, (Y0 + BELT_Y + 0.25) / 2, z);
      k.box(0.5, 0.04, 0.54, "#c8693a", -0.1, BELT_Y + 0.27, BELT_Z);
      for (const x of [-0.65, 0.45]) k.box(0.13, 0.13, 0.13, CARD, x, BELT_Y + 0.115, BELT_Z);
    }),
  },
  vents: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of [-1.0, 0, 1.0]) {
        k.cyl(0.1, 0.08, CAP, x, YR + 0.12, 0, "y", 8);
        k.cyl(0.11, 0.02, CAP, x, YR + 0.17, 0, "y", 8);
      }
    }),
  },
};

export default {
  id: "factory",
  level: "intermediate",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "shoebox", icon: () => make((k) => { k.box(1.4, 0.55, 0.8, BOXC, 0, 0, 0); k.box(1.48, 0.12, 0.88, LID, 0, 0.32, 0); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "string", icon: () => make((k) => k.path([[-0.6, 0, 0], [-0.2, 0, 0.3], [0.2, 0, -0.2], [0.6, 0, 0.2]], 0.03, STRING, 4)) },
    { key: "plastic", icon: () => make((k) => k.glass(k.box(1.0, 0.02, 0.8, C.glass, 0, 0, 0), 0.5)) },
    { key: "paper", icon: () => make((k) => { k.box(1.4, 0.01, 0.3, PAPER, 0, 0, 0); k.box(1.2, 0.01, 0.3, PAPER, 0.1, 0.03, 0.15, [0, 0.4, 0]); }) },
    { key: "pencil", icon: () => make((k) => { k.cyl(0.07, 1.2, PENCIL, 0, 0, 0, "x", 6); k.cone(0.07, 0.2, "#d8c8a0", 0.7, 0, 0, "x", 6); }) },
    { key: "matchbox", icon: () => make((k) => { k.box(0.9, 0.35, 0.6, "#c8693a", 0, 0, 0); k.box(0.7, 0.5, 0.5, MACH, 0.9, 0.08, 0); }) },
    { key: "caps", icon: () => make((k) => { for (const x of [-0.4, 0, 0.4]) k.cyl(0.17, 0.12, CAP, x, 0, 0, "y", 8); }) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "tape", icon: TOOLS.tape },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["card", 1], ["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["slab"], parts: [["card", 3], ["glue", 1]], tip: true, warn: true },
    { add: ["frames"], parts: [["stick", 16], ["card", 1], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["eaves"], parts: [["stick", 6], ["string", 1], ["glue", 1]], tip: true },
    { add: ["cladding"], parts: [["shoebox", 1], ["knife", 1], ["ruler", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["roof"], parts: [["shoebox", 1], ["knife", 1], ["ruler", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["skylights"], parts: [["plastic", 1], ["scissors", 1], ["tape", 1]], tip: true },
    { add: ["dock"], parts: [["card", 1], ["stick", 2], ["glue", 1]], tip: true },
    { add: ["stands"], parts: [["card", 1], ["pencil", 2], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["belt"], parts: [["paper", 1], ["scissors", 1], ["tape", 1]], tip: true },
    { add: ["machines"], parts: [["matchbox", 2], ["paper", 1], ["glue", 1]], tip: true },
    { add: ["vents"], parts: [["caps", 3], ["glue", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
