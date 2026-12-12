// Scrap Build Guide: a tin-can charcoal maker, for an adult outdoors. 1 unit = 2 cm. A clean metal
// tin with a tight lid, one small hole punched in the lid, is packed with dry wood sticks and set
// in a barbecue's hot coals. With no air inside, the wood can't burn: it cracks into gas, which
// jets out of the hole (and often burns there, like the plant's burners), tar, and charcoal left
// behind. Words are in text/en.json under game.pyrolysis.tut.* and game.pyrolysis.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const TIN = "#b8bcc0";
const WOOD = "#c9a46a";
const CHAR = "#2b2b35";
const BBQ = "#3A3834";
const COAL = "#d0502a";
const SANDC = "#d8c08a";
const FLAME = "#ffb34a";

const pieces = {
  bbq: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.cyl(6.0, 2.4, BBQ, 0, 3.0, 0, "y", 14, 6.6);
      for (const [x, z] of [[-3, -3], [3, -3], [0, 4]]) k.rod([x * 0.8, 2.0, z * 0.8], [x * 1.4, -1.5, z * 1.4], 0.25, BBQ);
      for (let i = 0; i < 14; i++) { const a = i * 2.3; const r = 1 + (i % 4) * 1.2; k.sphere(0.8, i % 3 ? CHAR : COAL, Math.cos(a) * r, 4.4, Math.sin(a) * r, 5); }
      k.box(13, 0.2, 0.2, C.steel, 0, 5.0, -2); k.box(13, 0.2, 0.2, C.steel, 0, 5.0, 2); k.box(0.2, 0.2, 13, C.steel, -2, 5.0, 0); k.box(0.2, 0.2, 13, C.steel, 2, 5.0, 0);
    }),
  },
  tin: {
    from: [0, 1.0, 0],
    build: () => make((k) => k.glass(k.cyl(2.6, 4.6, TIN, 0, 7.5, 0, "y", 14), 0.5)),
  },
  wood: {
    from: [0, 1.4, 0],
    build: () => make((k) => { for (let i = 0; i < 9; i++) k.cyl(0.4, 4.0, WOOD, -1.6 + (i % 3) * 1.6, 7.4, -1.4 + Math.floor(i / 3) * 1.4, "y", 6); }),
  },
  lid: {
    from: [0, 1.0, 0],
    build: () => make((k) => { k.cyl(2.75, 0.5, TIN, 0, 10.0, 0, "y", 14); k.cyl(0.25, 0.6, CHAR, 0.8, 10.1, 0.6, "y", 6); }),
  },
  jet: {
    from: [0, 0.6, 0],
    build: () => make((k) => { k.cone(0.6, 2.4, FLAME, 0.8, 11.6, 0.6, "y", 6); k.sphere(0.5, "#ffe066", 0.8, 10.8, 0.6, 5); }),
  },
  cool: {
    from: [0.8, 0.4, 0],
    build: () => make((k) => {
      k.box(8, 1.4, 8, SANDC, 12, 0.7, 0);
      k.cyl(2.6, 4.6, TIN, 12, 3.7, 0, "y", 14); k.cyl(2.75, 0.5, TIN, 12, 6.2, 0, "y", 14);
      for (let i = 0; i < 4; i++) k.cyl(0.4, 3.0, CHAR, 16.5 + (i % 2) * 1.0, 1.7, -1.5 + i, "x", 6);
      k.rod([8, 7, 3], [11, 6.5, 1], 0.2, C.steel); k.rod([8, 7.5, 3.5], [11, 6.8, 1.2], 0.2, C.steel);
    }),
  },
};

export default {
  id: "pyrolysis",
  level: "advanced",
  pieces,
  parts: [
    { key: "tin", icon: () => make((k) => { k.cyl(0.5, 0.8, TIN, 0, 0, 0, "y", 12); k.cyl(0.53, 0.1, TIN, 0, 0.45, 0, "y", 12); }) },
    { key: "wood", icon: () => make((k) => { for (const z of [-0.2, 0, 0.2]) k.cyl(0.08, 1.2, WOOD, 0, 0, z, "x", 6); }) },
    { key: "nail", icon: () => make((k) => { k.cyl(0.04, 1.2, C.steel, 0, 0, 0, "y", 5); k.cyl(0.12, 0.05, C.steel, 0, 0.6, 0, "y", 8); }) },
    { key: "bbq", icon: () => make((k) => { k.cyl(0.6, 0.35, BBQ, 0, 0, 0, "y", 12, 0.7); for (const x of [-0.4, 0.4]) k.rod([x, -0.15, 0], [x * 1.4, -0.7, 0], 0.04, BBQ); }) },
    { key: "bucket", icon: () => make((k) => { k.cyl(0.4, 0.8, "#3a8ac8", 0, 0, 0, "y", 12, 0.5); k.cyl(0.48, 0.05, SANDC, 0, 0.38, 0, "y", 12); }) },
    { key: "tongs", icon: () => make((k) => { k.rod([-0.6, 0, -0.05], [0.6, 0.1, -0.1], 0.04, C.steel); k.rod([-0.6, 0, 0.05], [0.6, 0.1, 0.1], 0.04, C.steel); }) },
  ],
  tools: [
    { key: "gloves", icon: TOOLS.gloves },
    { key: "safety", icon: TOOLS.safety },
    { key: "hammer", icon: () => make((k) => { k.cyl(0.06, 1.2, C.wood, 0, 0, 0, "y", 6); k.box(0.6, 0.25, 0.25, C.steel, 0, 0.6, 0); }) },
    { key: "scale", icon: () => make((k) => { k.box(1.2, 0.15, 1.0, C.light, 0, 0, 0); k.box(0.5, 0.02, 0.2, "#1f4a6e", 0, 0.09, 0.35); }) },
    { key: "saw", icon: TOOLS.hacksaw },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["tin"], parts: [["tin", 1], ["nail", 1], ["hammer", 1]], tip: true, warn: true },
    { add: ["wood"], parts: [["wood", 1], ["saw", 1], ["scale", 1]], tip: true },
    { add: ["lid"], parts: [["tin", 1]], tip: true },
    { add: ["bbq"], parts: [["bbq", 1], ["bucket", 1], ["gloves", 1], ["safety", 1]], tip: true, warn: true },
    { add: ["jet"], parts: [["timer", 1]], tip: true, warn: true },
    { add: ["cool"], parts: [["tongs", 1], ["bucket", 1], ["scale", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
