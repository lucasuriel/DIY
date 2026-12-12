// Scrap Build Guide: a spinning-coil motor. 1 unit = 1 cm. An AA battery lies on its side on a
// wooden block, held by a rubber band that also holds two paper-clip cradles against its ends; a
// coil of enamelled copper wire rests in the cradles, its straight ends as axles, over a strong
// magnet on the battery. Words are in text/en.json under game.motor.tut.* and game.motor.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const WOOD = "#8B7B66";
const BATT = "#3a3a40";
const BCAP = "#c8a020";
const BAND = "#c8402e";
const CLIP = "#B3AA9D";
const COPPER = "#b0703a";
const BARE = "#e0a070";
const MAG = "#5a6068";
const BL = 5.0; // battery length (along x)
const BR = 0.7;
const BY = 1.0 + BR; // battery axis height
const AX = BY + BR + 1.6; // coil axle height

const pieces = {
  base: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(8, 1.0, 4, WOOD, 0, 0.5, 0);
      k.box(BL + 0.6, 0.2, 0.6, WOOD, 0, 1.1, -BR - 0.3);
      k.box(BL + 0.6, 0.2, 0.6, WOOD, 0, 1.1, BR + 0.3);
    }),
  },
  battery: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.cyl(BR, BL - 0.6, BATT, 0, BY, 0, "x", 12);
      k.cyl(BR, 0.6, BCAP, BL / 2 - 0.3, BY, 0, "x", 12);
      k.cyl(0.25, 0.15, C.steel, BL / 2 + 0.05, BY, 0, "x", 8);
    }),
  },
  cradles: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        const x = s * (BL / 2 + 0.2);
        k.path([[x, BY - 0.3, 0], [x, AX - 0.2, 0]], 0.08, CLIP, 4);
        const loop = new Array(7).fill(0).map((_, i) => { const a = (i / 6) * Math.PI * 2; return [x, AX + Math.sin(a) * 0.2, Math.cos(a) * 0.2]; });
        k.path(loop, 0.06, CLIP, 4);
      }
      k.cyl(BR + 0.08, BL + 0.6, BAND, 0, BY, 0, "x", 12).scale.set(1, 0.1, 1);
      for (const s of [-1, 1]) k.cyl(0.12, BR * 2 + 0.2, BAND, s * (BL / 2 + 0.3), BY, 0, "y", 6);
    }),
  },
  coil: {
    from: [0, 1.4, 0],
    build: () => make((k) => {
      const ring = new Array(13).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2; return [0, AX + Math.sin(a) * 1.2, Math.cos(a) * 1.2]; });
      for (let t = -2; t <= 2; t++) k.path(ring.map(([x, y, z]) => [x + t * 0.06, y, z]), 0.05, COPPER, 4);
      for (const s of [-1, 1]) {
        k.path([[0, AX, s * 0], [s * (BL / 2 + 0.6), AX, 0]], 0.05, COPPER, 4);
        // The ends: bare copper where the enamel was sanded off.
        k.cyl(0.055, 0.8, BARE, s * (BL / 2 + 0.2), AX, 0, "x", 4);
      }
    }),
  },
  magnet: {
    from: [0, 0.8, 0.6],
    build: () => make((k) => {
      k.cyl(0.7, 0.5, MAG, 0, BY + BR + 0.25, 0, "y", 10);
    }),
  },
};

export default {
  id: "motor",
  level: "beginner",
  pieces,
  parts: [
    { key: "battery", icon: () => make((k) => { k.cyl(0.25, 1.3, BATT, 0, 0, 0, "x", 10); k.cyl(0.25, 0.2, BCAP, 0.55, 0, 0, "x", 10); }) },
    { key: "wire", icon: () => make((k) => { k.cyl(0.4, 0.5, COPPER, 0, 0, 0, "y", 10); k.cyl(0.18, 0.52, C.char, 0, 0, 0, "y", 8); }) },
    { key: "clips", icon: () => make((k) => { k.path([[-0.5, -0.4, 0], [-0.5, 0.4, 0], [0.5, 0.4, 0], [0.5, -0.3, 0], [-0.3, -0.3, 0], [-0.3, 0.2, 0]], 0.04, CLIP, 4); }) },
    { key: "magnet", icon: () => make((k) => k.cyl(0.5, 0.3, MAG, 0, 0, 0, "y", 10)) },
    { key: "band", icon: () => make((k) => { const r = new Array(13).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.4]; }); k.path(r, 0.05, BAND, 4); }) },
    { key: "wood", icon: () => make((k) => k.box(1.6, 0.3, 1.0, WOOD, 0, 0, 0)) },
  ],
  tools: [
    { key: "sandpaper", icon: TOOLS.sandpaper },
    { key: "pliers", icon: TOOLS.pliers },
    { key: "marker", icon: () => make((k) => { k.cyl(0.12, 1.2, C.char, 0, 0, 0, "x", 6); k.cone(0.12, 0.25, C.char, 0.72, 0, 0, "x", 6); }) },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "tape", icon: TOOLS.tape },
    { key: "glue", icon: TOOLS.glueGun },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["wood", 3], ["glue", 1]], tip: true },
    { add: ["battery"], parts: [["battery", 1]], tip: true },
    { add: ["cradles"], parts: [["clips", 2], ["band", 1], ["pliers", 1]], tip: true, warn: true },
    { add: ["coil"], parts: [["wire", 1], ["battery", 1], ["sandpaper", 1], ["marker", 1]], tip: true, warn: true },
    { add: ["magnet"], parts: [["magnet", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
