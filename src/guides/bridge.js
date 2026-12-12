// Scrap Build Guide: a popsicle-stick beam bridge on a card base, three spans on two cardboard-tube
// piers and two card abutments, tested with coins until it bends. 1 unit = 10 cm.
// Built in the same order as the real bridge in the Civil Yard.
// Words are in text/en.json under game.bridge.tut.* and game.bridge.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const STICK = "#c9b48a";
const TUBE = "#a8875a";
const ERASER = "#d87a8a";
const FOIL = "#d8d8e0";
const COIN = "#c8a040";
const CUP = "#e6e0d2";

const XB = 2.8; // half the base length
const ZB = 1.0; // half the base width
const Y0 = 0.05; // base top
const YP = 0.1; // foundation pads top
const YS = 0.7; // support tops (abutments and piers)
const YB = 0.76; // bearing tops
const YG = 0.86; // girder tops (sticks on edge, about 1 cm)
const YD = 0.88; // deck top
const SUP = [-2.1, -0.7, 0.7, 2.1];
const GZ = [-0.4, 0, 0.4];
const GX = 2.4; // half the girder length
const DZ = 0.575; // half the deck width: one stick long

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(2 * XB, Y0, 2 * ZB, CARD, 0, Y0 / 2, 0)),
  },
  pads: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of SUP) k.box(0.7, YP - Y0, 1.4, CARD, Math.abs(x) > 1 ? Math.sign(x) * 2.2 : x, (Y0 + YP) / 2, 0);
    }),
  },
  abutments: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) k.box(0.5, 0.1, 1.3, i % 2 ? "#a07a4a" : CARD, s * 2.2, YP + 0.05 + i * 0.1, 0);
      }
    }),
  },
  piers: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const x of [-0.7, 0.7]) {
        k.cyl(0.22, YS - YP, TUBE, x, (YP + YS) / 2, 0, "y", 10);
        k.box(0.5, 0.03, 1.2, CARD, x, YS - 0.015, 0);
      }
    }),
  },
  bearings: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of SUP) for (const z of GZ) k.box(0.14, YB - YS, 0.14, ERASER, x, (YS + YB) / 2, z);
    }),
  },
  girders: {
    from: [0, 0.9, 0],
    build: () => make((k) => {
      // Two layers of sticks on edge per girder, the joints staggered half a stick apart.
      for (const z of GZ) {
        for (const [dz, shift] of [[-0.03, 0], [0.03, 0.575]]) {
          for (let x = -GX - shift; x < GX; x += 1.15) {
            const a = Math.max(-GX, x);
            const b = Math.min(GX, x + 1.14);
            if (b - a > 0.05) k.box(b - a, YG - YB, 0.03, STICK, (a + b) / 2, (YB + YG) / 2, z + dz);
          }
        }
      }
    }),
  },
  deck: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (let x = -GX + 0.05; x < GX; x += 0.104) k.box(0.1, YD - YG, 2 * DZ, x % 0.416 < 0.104 ? "#bfa87e" : STICK, x, (YG + YD) / 2, 0);
    }),
  },
  railings: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      for (const z of [-DZ - 0.02, DZ + 0.02]) {
        for (let x = -2.2; x <= 2.21; x += 0.55) k.box(0.1, 0.5, 0.02, STICK, x, YD + 0.15, z);
        k.box(4.6, 0.1, 0.02, STICK, 0, YD + 0.35, z + Math.sign(z) * 0.02);
      }
      for (const x of [-1.4, 0, 1.4]) {
        const z = DZ + 0.07;
        k.rod([x, YD - 0.1, z], [x, YD + 0.6, z], 0.012, C.light, 4);
        k.sphere(0.05, FOIL, x, YD + 0.63, z, 6);
      }
    }),
  },
  coins: {
    from: [0, 1.2, 0],
    build: () => make((k) => {
      k.glass(k.cyl(0.24, 0.4, CUP, 0, YD + 0.2, 0, "y", 10, 0.3), 0.45);
      for (let i = 0; i < 5; i++) k.cyl(0.11, 0.02, COIN, 0.02 * (i % 2), YD + 0.04 + i * 0.022, 0, "y", 8);
    }),
  },
};

export default {
  id: "bridge",
  level: "beginner",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "tube", icon: () => make((k) => k.cyl(0.35, 0.9, TUBE, 0, 0, 0, "y", 10)) },
    { key: "eraser", icon: () => make((k) => { k.box(0.9, 0.3, 0.45, ERASER, 0, 0, 0); k.box(0.3, 0.3, 0.45, C.white, 0.6, 0, 0); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "toothpick", icon: () => make((k) => { k.rod([-0.6, 0, 0], [0.6, 0, 0], 0.025, C.light, 4); k.rod([-0.6, 0, 0.15], [0.6, 0, 0.15], 0.025, C.light, 4); }) },
    { key: "foil", icon: () => make((k) => { k.box(1.0, 0.01, 0.7, FOIL, 0, 0, 0); k.sphere(0.15, FOIL, 0.3, 0.15, 0.1, 6); }) },
    { key: "coins", icon: () => make((k) => { for (let i = 0; i < 4; i++) k.cyl(0.3, 0.06, COIN, i * 0.04, i * 0.07, 0, "y", 10); }) },
    { key: "cup", icon: () => make((k) => k.cyl(0.32, 0.7, CUP, 0, 0, 0, "y", 10, 0.42)) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["card", 1], ["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["pads"], parts: [["card", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["abutments"], parts: [["card", 1], ["knife", 1], ["glue", 1]], tip: true },
    { add: ["piers"], parts: [["tube", 2], ["card", 1], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["bearings"], parts: [["eraser", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["girders"], parts: [["stick", 30], ["glue", 1]], tip: true, warn: true },
    { add: ["deck"], parts: [["stick", 45], ["glue", 1]], tip: true },
    { add: ["railings"], parts: [["stick", 24], ["toothpick", 3], ["foil", 1], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["coins"], parts: [["cup", 1], ["coins", 20]], tip: true, warn: true },
  ],
  tests: 4,
};
