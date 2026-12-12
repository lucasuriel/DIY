// Scrap Build Guide: a model space station lit by an old solar garden light. 1 unit = 10 cm.
// Two white kitchen-roll modules meet at a bottle-cap node, with a third, cut-away habitat beyond;
// a popsicle-stick truss above carries the garden light's solar cell at one end and its circuit and
// battery in the middle, foil radiators, and the hanging string. The light's LED glows inside the
// habitat, and a cup capsule docks at the node. Words are in text/en.json under game.station.tut.*
// and game.station.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const TUBE = "#E6E0D2";
const NODE = "#d0503a";
const STICK = "#c9a46a";
const CELL = "#2a3f7a";
const UNIT = "#24242c";
const FOIL = "#c8ccd4";
const CUP = "#7a5a40";
const LED = "#ffe680";
const WIRE = "#d04040";
const STRING = "#E6E0D2";
const STRAW = "#E6E0D2";

const MR = 0.22; // module radius
const TY = 0.75; // truss height
const TX = [-2.6, 4.2]; // truss ends

const pieces = {
  modules: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(MR, 1.8, TUBE, -1.2, 0, 0, "x", 10);
      k.cyl(MR, 1.8, TUBE, 1.2, 0, 0, "x", 10);
      // The habitat: a tube with a window cut in its side.
      k.cyl(MR, 0.5, TUBE, 2.35, 0, 0, "x", 10);
      k.cyl(MR, 0.5, TUBE, 3.85, 0, 0, "x", 10);
      k.box(1.0, 0.1, 0.44, TUBE, 3.1, -0.18, 0);
      k.box(1.0, 0.44, 0.1, TUBE, 3.1, 0, -0.18);
      k.box(1.0, 0.1, 0.44, TUBE, 3.1, 0.18, 0);
      for (const x of [-2.1, 4.1]) k.cyl(MR + 0.01, 0.04, C.light, x, 0, 0, "x", 10);
      // The core module's own small card solar panels, on cocktail-stick booms.
      for (const z of [-1, 1]) {
        k.cyl(0.015, 0.25, STICK, -1.6, 0, z * (MR + 0.1), "z", 4);
        k.box(0.6, 0.02, 0.45, CELL, -1.6, 0, z * (MR + 0.45));
      }
    }),
  },
  node: {
    from: [0, -0.8, 0],
    build: () => make((k) => {
      k.cyl(0.3, 0.6, NODE, 0, 0, 0, "x", 10);
      k.cyl(0.24, 0.2, NODE, 0, 0, 0.35, "z", 10);
    }),
  },
  truss: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const z of [-0.12, 0.12]) k.box(TX[1] - TX[0], 0.04, 0.1, STICK, (TX[0] + TX[1]) / 2, TY, z);
      for (let x = TX[0]; x < TX[1] - 0.1; x += 0.6) {
        k.bar([x, TY, -0.12], [x + 0.6, TY, 0.12], 0.08, 0.03, STICK);
      }
      for (const x of [-1.2, 1.2, 3.1]) k.box(0.08, TY - MR, 0.08, STICK, x, (TY + MR) / 2, 0);
    }),
  },
  unit: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(0.55, 0.22, 0.4, UNIT, 0.6, TY + 0.13, 0);
      k.cyl(0.07, 0.25, "#39a0d0", 0.6, TY + 0.3, 0, "x", 6);
    }),
  },
  solar: {
    from: [-0.8, 0.5, 0],
    build: () => make((k) => {
      k.box(0.9, 0.04, 0.9, CELL, TX[0] - 0.4, TY + 0.15, 0, [0, 0, 0.25]);
      for (const z of [-0.22, 0.22]) k.box(0.86, 0.045, 0.02, C.light, TX[0] - 0.4, TY + 0.15, z, [0, 0, 0.25]);
      k.box(0.06, 0.15, 0.06, STICK, TX[0] - 0.05, TY + 0.06, 0);
      k.path([[TX[0] - 0.05, TY + 0.05, 0.05], [-1.0, TY + 0.03, 0.05], [0.33, TY + 0.1, 0.05]], 0.018, WIRE, 4);
    }),
  },
  lamp: {
    from: [0, 0.6, 0.6],
    build: () => make((k) => {
      k.sphere(0.1, LED, 3.1, 0, 0, 6);
      k.cyl(0.03, 0.15, C.char, 3.1, 0.1, 0, "y", 4);
      k.path([[0.88, TY + 0.1, 0.05], [3.0, TY + 0.03, 0.05], [3.05, TY - 0.1, 0.05], [3.1, 0.2, 0.0]], 0.018, WIRE, 4);
    }),
  },
  radiators: {
    from: [0, 0, 0.8],
    build: () => make((k) => {
      for (const z of [-1, 1]) {
        k.box(1.1, 0.03, 0.8, FOIL, 1.8, TY, z * 0.55);
        for (let x = 1.35; x < 2.3; x += 0.3) k.box(0.03, 0.05, 0.8, C.light, x, TY + 0.02, z * 0.55);
      }
      // The cooling loop: straws from the habitat up the strut, along the truss, out to each radiator.
      k.path([[3.1, MR, 0.12], [3.1, TY - 0.06, 0.12], [1.8, TY - 0.06, 0.12]], 0.025, STRAW, 5);
      for (const z of [-1, 1]) k.path([[1.8, TY - 0.06, 0.12 * z], [1.8, TY - 0.02, z * 0.2], [1.8, TY - 0.02, z * 0.95]], 0.025, STRAW, 5);
    }),
  },
  capsule: {
    from: [0, 0, 1.0],
    build: () => make((k) => {
      k.cyl(0.18, 0.4, CUP, 0, 0, 0.65, "-z", 10, 0.26);
      k.cyl(0.27, 0.05, C.light, 0, 0, 0.87, "z", 10);
    }),
  },
  hang: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.rod([TX[0] + 0.3, TY + 0.02, 0], [0.8, 2.6, 0], 0.012, STRING, 3);
      k.rod([TX[1] - 0.3, TY + 0.02, 0], [0.8, 2.6, 0], 0.012, STRING, 3);
      k.rod([0.8, 2.6, 0], [0.8, 3.2, 0], 0.012, STRING, 3);
    }),
  },
};

export default {
  id: "station",
  level: "beginner",
  pieces,
  parts: [
    { key: "tubes", icon: () => make((k) => { for (const z of [-0.35, 0, 0.35]) k.cyl(0.16, 1.2, "#b08a5a", 0, 0, z, "x", 8); }) },
    { key: "cap", icon: () => make((k) => k.cyl(0.35, 0.25, NODE, 0, 0, 0, "y", 10)) },
    { key: "sticks", icon: () => make((k) => { for (const z of [-0.15, 0, 0.15]) k.box(1.5, 0.03, 0.12, STICK, 0, z * 0.2, z); }) },
    { key: "light", icon: () => make((k) => { k.box(0.8, 0.12, 0.8, UNIT, 0, 0.3, 0); k.box(0.6, 0.02, 0.6, CELL, 0, 0.37, 0); k.glass(k.cyl(0.25, 0.35, C.glass, 0, 0.05, 0, "y", 8), 0.5); k.cyl(0.04, 0.9, UNIT, 0, -0.55, 0, "y", 4); }) },
    { key: "foil", icon: () => make((k) => { k.box(1.4, 0.03, 1.0, FOIL, 0, 0, 0); k.box(1.2, 0.02, 0.8, "#b08a5a", 0.1, -0.05, 0.1); }) },
    { key: "cup", icon: () => make((k) => k.cyl(0.3, 0.7, CUP, 0, 0, 0, "y", 10, 0.42)) },
    { key: "string", icon: () => make((k) => k.path([[-0.6, 0.3, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.3, 0]], 0.025, STRING, 4)) },
    { key: "straws", icon: () => make((k) => { for (const z of [-0.12, 0.12]) k.cyl(0.05, 1.4, STRAW, 0, 0, z, "x", 6); }) },
    { key: "paint", icon: () => make((k) => { k.cyl(0.4, 0.6, C.steel, 0, 0, 0, "y", 10); k.cyl(0.38, 0.04, C.white, 0, 0.31, 0, "y", 10); }) },
  ],
  tools: [
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "knife", icon: TOOLS.knife },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "brush", icon: () => make((k) => { k.cyl(0.05, 1.0, "#c9a46a", -0.2, 0, 0, "x", 6); k.box(0.12, 0.18, 0.1, C.steel, 0.35, 0, 0); k.box(0.2, 0.2, 0.09, C.white, 0.5, 0, 0); }) },
  ],
  overview: 6,
  steps: [
    { add: ["modules"], parts: [["tubes", 3], ["foil", 1], ["paint", 1], ["brush", 1], ["knife", 1]], tip: true, warn: true },
    { add: ["node"], parts: [["cap", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["truss"], parts: [["sticks", 12], ["ruler", 1], ["glue", 1]], tip: true },
    { add: ["unit"], parts: [["light", 1], ["screwdriver", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["solar"], parts: [["light", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["lamp"], parts: [["light", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["radiators"], parts: [["foil", 2], ["straws", 3], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["capsule"], parts: [["cup", 1], ["paint", 1], ["glue", 1]], tip: true },
    { add: ["hang"], parts: [["string", 1], ["scissors", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
