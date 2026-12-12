// Scrap Build Guide: a solar fan from old garden lights. 1 unit = 5 cm. Three small solar cells
// from broken garden lights sit on a tilted card frame, wired in a chain (series) so their voltages
// add up, through a switch to a toy motor with a card propeller on a stand. Words are in
// text/en.json under game.solar.tut.* and game.solar.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const CELLC = "#2a3f7a";
const EDGE = "#24242c";
const MOTOR = "#B3AA9D";
const PROP = "#E6E0D2";
const STICK = "#c9a46a";
const TILT = 0.6;
// A point on the tilted card: u across (x), v up the slope from its front edge.
const onCard = (u, v, lift = 0) => [u, 0.15 + Math.sin(TILT) * v + Math.cos(TILT) * lift, 0.8 - Math.cos(TILT) * v + Math.sin(TILT) * lift];

const pieces = {
  frame: {
    from: [0, -0.6, 0],
    build: () => make((k) => {
      k.box(4.6, 0.05, 2.6, CARD, 0.6, 0.025, -0.1);
      const f = k.sub(0, 0.15, 0.8, -(Math.PI / 2 - TILT), 0, 0);
      f.box(3.6, 1.6, 0.06, CARD, 0, 0.8, 0);
      for (const x of [-1.6, 1.6]) k.box(0.06, Math.sin(TILT) * 1.6 + 0.1, 0.06, CARD, x, (Math.sin(TILT) * 1.6) / 2 + 0.1, 0.8 - Math.cos(TILT) * 1.5);
    }),
  },
  cells: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      const f = k.sub(0, 0.15, 0.8, -(Math.PI / 2 - TILT), 0, 0);
      for (const x of [-1.1, 0, 1.1]) {
        f.box(0.95, 0.95, 0.05, EDGE, x, 0.8, 0.05);
        f.box(0.85, 0.85, 0.03, CELLC, x, 0.8, 0.09);
        for (const y of [0.6, 0.8, 1.0]) f.box(0.85, 0.02, 0.035, C.light, x, y, 0.1);
      }
    }),
  },
  series: {
    from: [0, 0.4, -0.6],
    build: () => make((k) => {
      // Behind the card: + of each cell to – of the next.
      const p = (x, side) => onCard(x + side * 0.35, 0.8, -0.08);
      k.path([p(-1.1, 1), p(0, -1)], 0.025, "#d04040", 4);
      k.path([p(0, 1), p(1.1, -1)], 0.025, "#d04040", 4);
      k.path([p(1.1, 1), [1.75, 0.2, 0.2], [2.2, 0.08, 0.3]], 0.03, "#d04040", 4);
      k.path([p(-1.1, -1), [-1.75, 0.2, 0.2], [-1.5, 0.08, 0.9], [2.2, 0.08, 0.9]], 0.03, C.rubber, 4);
    }),
  },
  switch: {
    from: [0.6, 0.6, 0],
    build: () => make((k) => {
      k.box(0.4, 0.2, 0.3, C.char, 2.35, 0.15, 0.3);
      k.cyl(0.03, 0.2, C.steel, 2.4, 0.3, 0.3, "y", 4, 0.02);
      k.path([[2.55, 0.1, 0.3], [2.75, 0.08, 0.3]], 0.03, "#d04040", 4);
    }),
  },
  fan: {
    from: [0.8, 0.6, 0],
    build: () => make((k) => {
      k.box(0.5, 0.06, 0.5, STICK, 2.9, 0.08, 0.6);
      k.box(0.1, 1.3, 0.1, STICK, 2.9, 0.75, 0.6);
      k.cyl(0.2, 0.5, MOTOR, 2.9, 1.5, 0.6, "z", 10);
      k.cyl(0.03, 0.2, C.steel, 2.9, 1.5, 0.95, "z", 4);
      for (let i = 0; i < 3; i++) {
        const s = k.sub(2.9, 1.5, 1.02, 0, 0, (i / 3) * Math.PI * 2);
        s.box(0.22, 0.75, 0.03, PROP, 0, 0.42, 0, [0, 0.4, 0]);
      }
      k.cyl(0.07, 0.06, "#d0503a", 2.9, 1.5, 1.04, "z", 8);
      k.path([[2.75, 0.08, 0.3], [2.85, 0.1, 0.55], [2.85, 1.3, 0.55]], 0.025, "#d04040", 4);
      k.path([[2.2, 0.08, 0.9], [2.95, 0.1, 0.65], [2.95, 1.3, 0.62]], 0.025, C.rubber, 4);
    }),
  },
};

export default {
  id: "solar",
  level: "beginner",
  pieces,
  parts: [
    { key: "cells", icon: () => make((k) => { for (const x of [-0.5, 0.5]) { k.box(0.9, 0.05, 0.9, EDGE, x, 0, 0); k.box(0.8, 0.07, 0.8, CELLC, x, 0, 0); } }) },
    { key: "motor", icon: () => make((k) => { k.cyl(0.25, 0.6, MOTOR, 0, 0, 0, "x", 8); k.cyl(0.03, 0.3, C.steel, 0.45, 0, 0, "x", 4); }) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "switch", icon: () => make((k) => { k.box(0.5, 0.25, 0.35, C.char, 0, 0, 0); k.cyl(0.04, 0.35, C.steel, 0.08, 0.28, 0, "y", 4); }) },
    { key: "wire", icon: () => make((k) => { k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, "#d04040", 4); k.path([[-0.6, 0.4, 0.2], [-0.2, 0, 0.2], [0.2, 0.4, 0.2], [0.6, 0, 0.2]], 0.04, C.rubber, 4); }) },
    { key: "prop", icon: () => make((k) => { for (let i = 0; i < 3; i++) { const s = k.sub(0, 0, 0, 0, 0, (i / 3) * Math.PI * 2); s.box(0.25, 0.7, 0.03, PROP, 0, 0.38, 0); } }) },
    { key: "stick", icon: () => make((k) => k.cyl(0.07, 1.6, STICK, 0, 0, 0, "x", 6)) },
  ],
  tools: [
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "ruler", icon: TOOLS.ruler },
  ],
  overview: 6,
  steps: [
    { add: [], parts: [["cells", 3], ["screwdriver", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["frame"], parts: [["card", 2], ["ruler", 1], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["cells"], parts: [["cells", 3], ["glue", 1]], tip: true },
    { add: ["series"], parts: [["wire", 4], ["iron", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["switch"], parts: [["switch", 1], ["wire", 1], ["iron", 1]], tip: true },
    { add: ["fan"], parts: [["motor", 1], ["prop", 1], ["stick", 2], ["glue", 1]], tip: true },
  ],
  tests: 4,
};
