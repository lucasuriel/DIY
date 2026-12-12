// Scrap Build Guide: a dish microphone. 1 unit = 10 cm. A 32 cm bowl, 6.4 cm deep, faces forward
// and a little up on a broom handle; a bent coat-hanger arm holds an earphone mic at its focus,
// f = D² / (16 d) = 10 cm from the bottom of the bowl. A card plate on the back takes the handle,
// and the mic's cable runs along the arm, round the back and down the handle to a phone with
// headphones. The handle stands in a bucket of sand, where it turns (azimuth) and tips (elevation). Words are in text/en.json under
// game.dish.tut.* and game.dish.guide.*.
import * as THREE from "three";
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const BOWL = "#d8d4c8";
const WIRE = "#9aa0a8";
const MIC = "#24242c";
const CARD = "#b08a5a";
const BROOM = "#c9a46a";
const TIE = "#E6E0D2";
const PHONE = "#2b2b35";
const HEAD = "#d0503a";

const BR = 1.6; // bowl radius (half its width)
const DEPTH = 0.64;
const FOCUS = (2 * BR) ** 2 / (16 * DEPTH) - DEPTH; // in front of the rim, from the rim's plane

// Every dish piece is built in the bowl's own frame: the opening faces +z, the rim lies on z = 0.
const FRAME = { pos: [0, 2.6, 0], rot: [-0.22, 0.45, 0] };
const dishFrame = (k) => k.sub(...FRAME.pos, ...FRAME.rot);
const toWorld = (p) => new THREE.Vector3(...p).applyEuler(new THREE.Euler(...FRAME.rot)).add(new THREE.Vector3(...FRAME.pos));
const HANDLE_END = toWorld([0, -2.9, -DEPTH - 1.0]);
const BUCKET = "#5a7a9a";
const SAND = "#d8c08a";

const pieces = {
  bowl: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      const d = dishFrame(k);
      const m = d.sphere(BR, BOWL, 0, 0, 0, 14, true);
      m.scale.y = DEPTH / BR;
      m.rotation.x = -Math.PI / 2;
      d.glass(m, 0.92);
      d.cyl(BR + 0.02, 0.06, C.light, 0, 0, 0.0, "z", 14);
    }),
  },
  strut: {
    from: [0, 0.8, 0.4],
    build: () => make((k) => {
      const d = dishFrame(k);
      d.path([[0, BR, -0.03], [0, BR - 0.5, FOCUS * 0.5], [0, 0.16, FOCUS]], 0.025, WIRE, 4);
      d.path([[-BR * 0.87, -BR * 0.5, -0.03], [-0.5, -0.3, FOCUS * 0.6], [-0.1, -0.05, FOCUS]], 0.025, WIRE, 4);
      d.box(0.22, 0.12, 0.14, TIE, 0, BR - 0.05, -0.02);
      d.box(0.18, 0.14, 0.12, TIE, -BR * 0.85, -BR * 0.48, -0.02);
    }),
  },
  mic: {
    from: [0, 0.4, 1.0],
    build: () => make((k) => {
      const d = dishFrame(k);
      d.cyl(0.07, 0.2, MIC, 0, 0, FOCUS, "z", 8);
      d.cyl(0.05, 0.02, "#3a3a44", 0, 0, FOCUS - 0.11, "z", 8);
      d.box(0.06, 0.08, 0.06, TIE, 0, 0.1, FOCUS);
      d.path([[0, 0.05, FOCUS + 0.1], [0.04, 0.6, FOCUS * 0.55], [0.04, BR - 0.5, FOCUS * 0.18], [0.04, BR - 0.02, 0.02]], 0.018, MIC, 4);
    }),
  },
  plate: {
    from: [0, 0, -0.8],
    build: () => make((k) => {
      const d = dishFrame(k);
      d.box(1.2, 1.2, 0.08, CARD, 0, 0, -DEPTH - 0.04);
      d.box(1.25, 0.12, 0.1, "#c9b48a", 0, 0, -DEPTH - 0.06);
    }),
  },
  handle: {
    from: [0, -0.8, 0],
    build: () => make((k) => {
      const d = dishFrame(k);
      d.rod([0, -0.2, -DEPTH - 0.14], [0, -2.9, -DEPTH - 1.0], 0.08, BROOM, 6);
      for (const y of [-0.35, -0.7]) d.box(0.22, 0.06, 0.24, TIE, 0, y, -DEPTH - 0.18 + y * 0.31);
      d.cyl(0.1, 0.05, C.char, 0, -2.9, -DEPTH - 1.0, "y", 6);
    }),
  },
  cable: {
    from: [0.6, 0.4, 0],
    build: () => make((k) => {
      const d = dishFrame(k);
      // Over the rim, round the back to the plate, then down the handle under cable ties.
      d.path([[0.04, BR - 0.02, 0.02], [0.05, BR + 0.05, -0.2], [0.06, BR * 0.6, -DEPTH * 0.7], [0.08, 0.3, -DEPTH - 0.1], [0.1, -0.2, -DEPTH - 0.2], [0.1, -2.5, -DEPTH - 0.9]], 0.018, MIC, 4);
      for (const y of [-1.2, -2.0]) d.box(0.22, 0.06, 0.24, TIE, 0, y, -DEPTH - 0.18 + y * 0.31);
      const e = HANDLE_END;
      k.path([[e.x + 0.1, e.y + 0.45, e.z], [e.x + 0.5, 0.85, e.z + 0.3], [1.0, 0.2, 0.9], [1.7, 0.08, 1.15], [1.85, 0.06, 1.25]], 0.018, MIC, 4);
    }),
  },
  stand: {
    from: [0, -0.8, 0],
    build: () => make((k) => {
      const e = HANDLE_END;
      k.cyl(0.42, 0.85, BUCKET, e.x, 0.425, e.z, "y", 10, 0.5);
      k.cyl(0.47, 0.03, SAND, e.x, 0.75, e.z, "y", 10);
      k.path([[e.x - 0.48, 0.85, e.z], [e.x, 1.25, e.z], [e.x + 0.48, 0.85, e.z]], 0.02, C.steel, 4);
    }),
  },
  listen: {
    from: [0.8, 0, 0.8],
    build: () => make((k) => {
      k.box(0.4, 0.06, 0.75, PHONE, 1.9, 0.03, 1.4, [0, 0.4, 0]);
      k.box(0.34, 0.02, 0.65, "#3a5a7a", 1.9, 0.07, 1.4, [0, 0.4, 0]);
      // Headphones lying beside it.
      k.path([[2.5, 0.08, 0.6], [2.6, 0.45, 0.85], [2.6, 0.5, 1.1], [2.5, 0.08, 1.35]], 0.04, HEAD, 5);
      k.cyl(0.16, 0.1, HEAD, 2.5, 0.12, 0.6, "y", 8);
      k.cyl(0.16, 0.1, HEAD, 2.5, 0.12, 1.35, "y", 8);
    }),
  },
};

export default {
  id: "dish",
  level: "beginner",
  pieces,
  parts: [
    { key: "bowl", icon: () => make((k) => { const m = k.sphere(0.8, BOWL, 0, 0.1, 0, 10, true); m.scale.y = 0.45; m.rotation.x = Math.PI; k.glass(m, 0.95); }) },
    { key: "mic", icon: () => make((k) => { k.cyl(0.1, 0.3, MIC, -0.4, 0.2, 0, "x", 8); k.path([[-0.25, 0.2, 0], [0.2, -0.1, 0], [0.6, -0.3, 0.2]], 0.03, MIC, 4); k.box(0.12, 0.25, 0.08, C.steel, 0.7, -0.35, 0.2); }) },
    { key: "phone", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, PHONE, 0, 0, 0); k.box(0.52, 0.95, 0.02, "#3a5a7a", 0, 0, 0.05); }) },
    { key: "hanger", icon: () => make((k) => k.path([[0, 0.55, 0], [0, 0.35, 0], [-0.7, -0.3, 0], [0.7, -0.3, 0], [0, 0.35, 0]], 0.03, WIRE, 4)) },
    { key: "broom", icon: () => make((k) => k.cyl(0.07, 1.6, BROOM, 0, 0, 0, "x", 6)) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "ties", icon: () => make((k) => { for (const z of [-0.2, 0, 0.2]) k.box(1.4, 0.02, 0.07, TIE, 0, 0, z); }) },
    { key: "bucket", icon: () => make((k) => { k.cyl(0.4, 0.8, BUCKET, 0, 0, 0, "y", 10, 0.48); k.cyl(0.45, 0.03, SAND, 0, 0.32, 0, "y", 10); }) },
    { key: "headphones", icon: () => make((k) => { k.path([[-0.5, -0.3, 0], [-0.45, 0.3, 0], [0, 0.55, 0], [0.45, 0.3, 0], [0.5, -0.3, 0]], 0.05, HEAD, 5); k.cyl(0.2, 0.14, HEAD, -0.5, -0.35, 0, "x", 8); k.cyl(0.2, 0.14, HEAD, 0.5, -0.35, 0, "x", 8); }) },
  ],
  tools: [
    { key: "ruler", icon: TOOLS.ruler },
    { key: "pliers", icon: TOOLS.pliers },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "tape", icon: TOOLS.tape },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "calc", icon: () => make((k) => { k.box(0.7, 1.0, 0.1, C.char, 0, 0, 0); k.box(0.55, 0.22, 0.02, "#a9c0a0", 0, 0.3, 0.06); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) k.box(0.12, 0.1, 0.03, C.light, -0.18 + c * 0.18, 0.02 - r * 0.16, 0.06); }) },
  ],
  overview: 6,
  steps: [
    { add: ["bowl"], parts: [["bowl", 1], ["ruler", 1], ["calc", 1]], tip: true },
    { add: ["strut"], parts: [["hanger", 1], ["pliers", 1], ["ties", 2], ["tape", 1]], tip: true, warn: true },
    { add: ["mic"], parts: [["mic", 1], ["ties", 1], ["tape", 1]], tip: true },
    { add: ["plate"], parts: [["card", 1], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["handle"], parts: [["broom", 1], ["ties", 4]], tip: true },
    { add: ["cable"], parts: [["ties", 3], ["tape", 1]], tip: true },
    { add: ["stand"], parts: [["bucket", 1]], tip: true, warn: true },
    { add: ["listen"], parts: [["phone", 1], ["headphones", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
