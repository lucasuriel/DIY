// Scrap Build Guide: a plastic-bottle water tower on a chopstick tower. 1 unit = 10 cm.
// The bottle stands upside down in a card deck (its neck is the tank's outlet), a clear tube runs
// down the middle like the riser and out along the base to a cup, a straw near the top is the
// overflow, and a skewer ladder climbs one side. Water poured in with a jug (the "pump") runs out
// of the tube by gravity. Words are in text/en.json under game.tower.tut.* and game.tower.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const TAPE = "#c9b48a";
const CAP = "#c84a3a";
const STICK = "#c9a46a";
const SKEWER = "#d8c08a";
const BOTTLE = "#a9c6d0";
const TUBE = "#d8e8ec";
const STRAW = "#5ab0d8";
const PEG = "#e0b040";
const CUP = "#E6E0D2";
const WATER = "#3b8fe0";

const GX = -0.6; // tower centre (x); z = 0
const S = 0.45; // half the leg square
const DECK = 2.3; // deck top
const NECK = 2.0; // bottle cap bottom
const SHOULDER = 2.65; // bottle body starts
const RIM = 4.0; // cut edge of the bottle, now its open top
const BR = 0.33; // bottle radius
const LV = [0.25, 0.85, 1.55, 2.2]; // bracing levels

const corner = (face, s, y) => {
  if (face === 0) return [GX + S, y, s * S];
  if (face === 1) return [GX - S, y, s * S];
  if (face === 2) return [GX + s * S, y, S];
  return [GX + s * S, y, -S];
};

function bottle(k) {
  k.glass(k.cyl(BR, RIM - SHOULDER, BOTTLE, GX, (SHOULDER + RIM) / 2, 0, "y", 12), 0.45);
  k.glass(k.cyl(BR, SHOULDER - DECK, BOTTLE, GX, (DECK + SHOULDER) / 2, 0, "y", 12, 0.1), 0.45);
  k.glass(k.cyl(0.1, DECK - NECK - 0.1, BOTTLE, GX, (NECK + 0.1 + DECK) / 2, 0, "y", 8), 0.45);
  k.cyl(0.12, 0.12, CAP, GX, NECK + 0.06, 0, "y", 8);
  k.cyl(BR + 0.01, 0.06, TAPE, GX, RIM - 0.03, 0, "y", 12);
}

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(3.6, 0.05, 2.4, CARD, 0, 0.025, 0);
      k.box(3.62, 0.01, 2.42, TAPE, 0, 0.055, 0);
    }),
  },
  pads: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const x of [-S, S]) for (const z of [-S, S]) k.cyl(0.16, 0.1, CAP, GX + x, 0.11, z, "y", 8);
    }),
  },
  legs: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const x of [-S, S]) for (const z of [-S, S]) k.cyl(0.04, DECK - 0.1, STICK, GX + x, 0.1 + (DECK - 0.1) / 2, z, "y", 6, 0.03);
    }),
  },
  bracing: {
    from: [0.6, 0.4, 0.6],
    build: () => make((k) => {
      for (let f = 0; f < 4; f++) {
        for (const y of LV.slice(1)) k.rod(corner(f, -1, y), corner(f, 1, y), 0.02, SKEWER, 4);
        for (let i = 0; i < LV.length - 1; i++) {
          k.rod(corner(f, -1, LV[i]), corner(f, 1, LV[i + 1]), 0.015, SKEWER, 4);
          k.rod(corner(f, 1, LV[i]), corner(f, -1, LV[i + 1]), 0.015, SKEWER, 4);
        }
      }
    }),
  },
  deck: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      // A card square with a hole for the bottle neck (four strips round the hole).
      k.box(1.3, 0.05, 0.5, CARD, GX, DECK - 0.025, -0.4);
      k.box(1.3, 0.05, 0.5, CARD, GX, DECK - 0.025, 0.4);
      k.box(0.5, 0.05, 0.3, CARD, GX - 0.4, DECK - 0.025, 0);
      k.box(0.5, 0.05, 0.3, CARD, GX + 0.4, DECK - 0.025, 0);
    }),
  },
  tank: {
    from: [0, 0.9, 0],
    build: () => make((k) => bottle(k)),
  },
  riser: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.path([[GX, NECK + 0.05, 0], [GX, 0.12, 0], [0.9, 0.12, 0], [0.9, 1.2, 0], [1.3, 1.2, 0], [1.35, 1.05, 0]], 0.035, TUBE, 6);
      // The tap: a clothes peg pinching the tube.
      k.box(0.08, 0.3, 0.1, PEG, 1.05, 1.2, 0);
      k.box(0.03, 0.12, 0.12, C.steel, 1.05, 1.15, 0);
      // The "house": a cup under the tube end.
      k.cyl(0.32, 0.9, CUP, 1.4, 0.5, 0, "y", 10, 0.26);
    }),
  },
  overflow: {
    from: [-0.6, 0.3, 0],
    build: () => make((k) => {
      k.path([[GX - 0.2, 3.7, 0], [GX - BR - 0.25, 3.6, 0], [GX - BR - 0.35, 3.4, 0], [GX - BR - 0.35, 0.12, 0], [GX - BR - 0.35, 0.12, 0.5]], 0.03, STRAW, 6);
      k.box(0.08, 0.06, 0.08, C.white, GX - BR - 0.35, 1.8, 0);
    }),
  },
  ladder: {
    from: [0, 0, 0.7],
    build: () => make((k) => {
      const z = S + 0.17;
      for (const x of [-0.12, 0.12]) {
        k.rod([GX + x, 0.06, z], [GX + x, DECK + 0.3, z], 0.02, SKEWER, 4);
        for (const y of [LV[1], LV[2], LV[3]]) k.rod([GX + x, y, z], [GX + x, y, S], 0.012, SKEWER, 4);
      }
      for (let y = 0.25; y < DECK + 0.25; y += 0.22) k.rod([GX - 0.12, y, z], [GX + 0.12, y, z], 0.012, SKEWER, 4);
    }),
  },
  water: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.glass(k.cyl(BR - 0.03, 3.5 - SHOULDER, WATER, GX, (SHOULDER + 3.5) / 2, 0, "y", 12), 0.6);
      k.glass(k.cyl(BR - 0.03, SHOULDER - DECK - 0.05, WATER, GX, (DECK + 0.05 + SHOULDER) / 2, 0, "y", 12, 0.08), 0.6);
      // Drops falling from the tube end into the cup.
      for (const y of [0.95, 0.8, 0.65]) k.box(0.05, 0.08, 0.05, WATER, 1.36, y, 0);
      // The jug pouring in (the pump's job in the real tower).
      const j = k.sub(GX + 0.7, 4.5, 0, 0, 0, 0.6);
      j.cyl(0.25, 0.5, C.white, 0, 0, 0, "y", 8);
      j.box(0.08, 0.3, 0.06, C.white, 0.3, 0, 0);
      for (const y of [4.25, 4.1]) k.box(0.05, 0.08, 0.05, WATER, GX + 0.25, y, 0);
    }),
  },
};

export default {
  id: "tower",
  level: "intermediate",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "caps", icon: () => make((k) => { for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) k.cyl(0.22, 0.14, CAP, x, 0, z, "y", 8); }) },
    { key: "chopstick", icon: () => make((k) => { k.cyl(0.05, 1.5, STICK, 0, 0, -0.08, "x", 6, 0.035); k.cyl(0.05, 1.5, STICK, 0, 0, 0.08, "x", 6, 0.035); }) },
    { key: "skewer", icon: () => make((k) => { for (const z of [-0.1, 0, 0.1]) k.cyl(0.025, 1.5, SKEWER, 0, 0, z, "x", 4); }) },
    { key: "bottle", icon: () => make((k) => { k.glass(k.cyl(0.35, 1.0, BOTTLE, 0, 0, 0, "y", 10), 0.5); k.glass(k.cyl(0.35, 0.3, BOTTLE, 0, 0.65, 0, "y", 10, 0.1), 0.5); k.cyl(0.12, 0.14, CAP, 0, 0.87, 0, "y", 8); }) },
    { key: "tube", icon: () => make((k) => k.path([[-0.6, 0.3, 0], [-0.3, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.05, TUBE, 6)) },
    { key: "straw", icon: () => make((k) => k.cyl(0.05, 1.4, STRAW, 0, 0, 0, "x", 6)) },
    { key: "peg", icon: () => make((k) => { k.box(0.9, 0.12, 0.14, PEG, 0, 0.08, 0, [0, 0, 0.06]); k.box(0.9, 0.12, 0.14, PEG, 0, -0.08, 0, [0, 0, -0.06]); k.box(0.2, 0.2, 0.18, C.steel, 0.1, 0, 0); }) },
    { key: "cup", icon: () => make((k) => k.cyl(0.4, 0.9, CUP, 0, 0, 0, "y", 10, 0.3)) },
  ],
  tools: [
    { key: "knife", icon: TOOLS.knife },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "tape", icon: TOOLS.tape },
    { key: "jug", icon: TOOLS.jug },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["card", 1], ["tape", 1], ["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["pads"], parts: [["caps", 4], ["glue", 1]], tip: true, warn: true },
    { add: ["legs"], parts: [["chopstick", 4], ["ruler", 1], ["glue", 1]], tip: true },
    { add: ["bracing"], parts: [["skewer", 6], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["deck"], parts: [["card", 1], ["knife", 1], ["glue", 1]], tip: true },
    { add: ["tank"], parts: [["bottle", 1], ["knife", 1], ["scissors", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["riser"], parts: [["tube", 1], ["peg", 1], ["cup", 1], ["glue", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["overflow"], parts: [["straw", 2], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["ladder"], parts: [["skewer", 3], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["water"], parts: [["jug", 1], ["peg", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
