// Scrap Build Guide: a cardboard model metro station. 1 unit = 10 cm. A cardboard tube cut in half
// makes the tunnels, a shoebox makes the station box, card makes the platform and the escalator,
// and a small toy train runs on the track. Like the game, the front is left open to see inside.
// Words are in text/en.json under game.metro.tut.* and game.metro.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const TUBE = "#a07a4a";
const BOX = "#c8b48a";
const GREY = "#8a857c";
const STICK = "#c9b48a";
const SKEWER = "#d8c08a";
const FOIL = "#c8ccd0";
const YELLOW = "#ffb34a";
const TRAIN = "#c8693a";

const Y0 = 0.05; // top of the base
const TZ = -0.5; // track centre line
const R = 0.5; // tube radius (a tube about 10 cm across)
const BX = 1.5; // half the shoebox length
const BZ0 = -1.2; // shoebox back
const BZ1 = 0.6; // shoebox front (open)
const BH = 1.25; // shoebox height
const PH = 0.35; // platform top
const TAN = Math.tan(Math.PI / 6);
const E0 = -1.2; // escalator foot (x)
const E1 = E0 + (BH - PH) / TAN; // escalator top (x)
const EZ = [0.2, 0.5]; // escalator width (z)

// Half a tube lying cut-side down over the track, from x0 to x1.
function halfTube(k, x0, x1) {
  const n = 8;
  const chord = 2 * R * Math.sin(Math.PI / (2 * n)) * 1.05;
  for (let i = 0; i < n; i++) {
    const phi = ((i + 0.5) * Math.PI) / n; // 0 = front, PI = back, over the top
    k.box(x1 - x0, chord, 0.03, TUBE, (x0 + x1) / 2, Y0 + R * Math.sin(phi), TZ + R * Math.cos(phi), [-phi, 0, 0]);
  }
}

const pieces = {
  base: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(6.2, 0.05, 3.0, CARD, 0, 0.025, -0.1)),
  },
  tunnels: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      halfTube(k, -3.0, -BX - 0.02);
      halfTube(k, BX + 0.02, 3.0);
    }),
  },
  trackBed: {
    from: [0, 0.6, 0],
    build: () => make((k) => k.box(6.0, 0.03, 0.6, GREY, 0, Y0 + 0.015, TZ)),
  },
  rails: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (let x = -2.85; x <= 2.86; x += 0.3) k.box(0.1, 0.02, 0.5, STICK, x, Y0 + 0.04, TZ);
      for (const dz of [-0.16, 0.16]) k.cyl(0.015, 6.0, SKEWER, 0, Y0 + 0.065, TZ + dz, "x", 5);
    }),
  },
  powerRail: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (let x = -2.7; x <= 2.71; x += 0.9) k.box(0.08, 0.05, 0.08, CARD, x, Y0 + 0.055, TZ - 0.38);
      k.cyl(0.02, 6.0, FOIL, 0, Y0 + 0.1, TZ - 0.38, "x", 5);
    }),
  },
  stationBox: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.box(2 * BX, BH, 0.03, BOX, 0, Y0 + BH / 2, BZ0);
      // Roof, with a hole over the top of the escalator.
      k.box(2 * BX, 0.03, EZ[0] - 0.05 - BZ0, BOX, 0, Y0 + BH, (BZ0 + EZ[0] - 0.05) / 2);
      k.box(E1 - 0.6 + BX, 0.03, BZ1 - EZ[0] + 0.05, BOX, (-BX + E1 - 0.6) / 2, Y0 + BH, (EZ[0] - 0.05 + BZ1) / 2);
      k.box(BX - E1, 0.03, BZ1 - EZ[0] + 0.05, BOX, (E1 + BX) / 2, Y0 + BH, (EZ[0] - 0.05 + BZ1) / 2);
      // Ends, each with an arch-shaped hole where the tunnel comes in (drawn as a notch).
      for (const x of [-BX, BX]) {
        k.box(0.03, BH, TZ - R - BZ0, BOX, x, Y0 + BH / 2, (BZ0 + TZ - R) / 2);
        k.box(0.03, BH - R - 0.05, 2 * R, BOX, x, Y0 + R + 0.05 + (BH - R - 0.05) / 2, TZ);
        k.box(0.03, BH, BZ1 - TZ - R, BOX, x, Y0 + BH / 2, (TZ + R + BZ1) / 2);
      }
    }),
  },
  platform: {
    from: [0, 0.6, 0.6],
    build: () => make((k) => {
      k.box(2 * BX - 0.08, PH - Y0, BZ1 - 0.05 - (TZ + 0.42), "#a89c88", 0, (Y0 + PH) / 2, (TZ + 0.42 + BZ1 - 0.05) / 2);
      k.box(2 * BX - 0.08, 0.01, 0.06, YELLOW, 0, PH + 0.005, TZ + 0.48);
    }),
  },
  escalator: {
    from: [0, 0.6, 0.6],
    build: () => make((k) => {
      const z = (EZ[0] + EZ[1]) / 2;
      const w = EZ[1] - EZ[0];
      const n = 9;
      const run = (E1 - E0) / n;
      const rise = (BH - PH) / n;
      for (let i = 0; i < n; i++) k.box(run, rise, w, C.dark, E0 + (i + 0.5) * run, PH + (i + 0.5) * rise, z);
      k.bar([E0, PH, z], [E1, Y0 + BH, z], w + 0.1, 0.03, CARD);
      for (const dz of [-w / 2 - 0.03, w / 2 + 0.03]) k.bar([E0, PH + 0.12, z + dz], [E1, Y0 + BH + 0.12, z + dz], 0.15, 0.02, CARD);
    }),
  },
  street: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(2 * BX, 0.005, 0.9, "#3a3834", 0, Y0 + BH + 0.02, -0.75);
      for (const x of [-1.2, -0.4, 0.4, 1.2]) k.box(0.4, 0.006, 0.04, C.white, x, Y0 + BH + 0.025, -0.75);
    }),
  },
  train: {
    from: [-1.2, 0.2, 0],
    build: () => make((k) => {
      k.box(1.6, 0.35, 0.36, TRAIN, 0, Y0 + 0.31, TZ);
      k.box(1.6, 0.04, 0.32, C.white, 0, Y0 + 0.5, TZ);
      for (const x of [-0.5, 0, 0.5]) k.glass(k.box(0.3, 0.12, 0.37, C.glass, x, Y0 + 0.37, TZ), 0.6);
      for (const x of [-0.55, 0.55]) for (const dz of [-0.16, 0.16]) k.cyl(0.06, 0.03, C.rubber, x, Y0 + 0.13, TZ + dz, "z", 8);
    }),
  },
};

export default {
  id: "metro",
  level: "intermediate",
  pieces,
  parts: [
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "tube", icon: () => make((k) => { k.cyl(0.45, 1.4, TUBE, 0, 0, 0, "x", 10); k.cyl(0.4, 1.42, "#5a4630", 0, 0, 0, "x", 10); }) },
    { key: "box", icon: () => make((k) => { k.box(1.4, 0.6, 0.8, BOX, 0, 0, 0); k.box(1.46, 0.12, 0.86, "#b09a70", 0, 0.32, 0); }) },
    { key: "stick", icon: () => make((k) => { k.box(1.1, 0.02, 0.1, STICK, 0, 0, 0); k.box(1.1, 0.02, 0.1, STICK, 0, 0.03, 0.16, [0, 0.3, 0]); }) },
    { key: "skewer", icon: () => make((k) => { k.cyl(0.03, 1.5, SKEWER, 0, 0, 0, "x", 5); k.cone(0.03, 0.12, SKEWER, 0.81, 0, 0, "x", 5); }) },
    { key: "foil", icon: () => make((k) => { k.cyl(0.25, 1.2, FOIL, 0, 0, 0, "x", 8); k.box(0.6, 0.01, 0.5, FOIL, 0.8, -0.24, 0.2); }) },
    { key: "paint", icon: () => make((k) => { k.cyl(0.35, 0.45, C.steel, 0, 0, 0, "y", 8); k.cyl(0.33, 0.05, YELLOW, 0, 0.23, 0, "y", 8); }) },
    { key: "train", icon: () => make((k) => { k.box(1.2, 0.4, 0.45, TRAIN, 0, 0.25, 0); k.glass(k.box(0.8, 0.14, 0.46, C.glass, 0, 0.32, 0), 0.6); for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) k.cyl(0.08, 0.04, C.rubber, x, 0.05, z, "z", 8); }) },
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
    { add: ["tunnels"], parts: [["tube", 1], ["knife", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["trackBed"], parts: [["card", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["rails"], parts: [["stick", 20], ["skewer", 4], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["powerRail"], parts: [["skewer", 2], ["foil", 1], ["card", 1], ["tape", 1]], tip: true, warn: true },
    { add: ["stationBox"], parts: [["box", 1], ["knife", 1], ["ruler", 1]], tip: true, warn: true },
    { add: ["platform"], parts: [["card", 1], ["glue", 1], ["paint", 1]], tip: true },
    { add: ["escalator"], parts: [["card", 1], ["ruler", 1], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["street"], parts: [["paint", 1]], tip: true, warn: true },
    { add: ["train"], parts: [["train", 1]], tip: true },
  ],
  tests: 4,
};
