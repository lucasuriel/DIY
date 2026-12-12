// Scrap Build Guide: a popsicle-stick pylon carrying a power line. 1 unit = 5 cm. Four sticks
// lean in to a waist on a card base, braced with skewer X's; stick arms carry straw insulators.
// A bare copper wire runs from a battery "power station" at one end, through the insulators, to
// an LED in a little card "town" house at the other end; a second wire returns along the ground.
// A foil strip on top is the earth wire. Words are in text/en.json under game.pylon.tut.* and
// game.pylon.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CARD = "#b08a5a";
const STICK = "#c9a46a";
const SKEWER = "#d8c08a";
const STRAW = "#E6E0D2";
const COPPER = "#b0703a";
const FOIL = "#c8ccd4";
const HOUSE = "#d8d4c8";
const ROOF = "#a8402e";
const LED = "#ffe066";
const BATT = "#3a60c0";
const H = 4.2;
const half = (y) => 0.8 - (0.55 * y) / H;
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const ARM = 3.4; // arm height
const REACH = 1.0;
const LINE = ARM - 0.45; // where the wire hangs

const pieces = {
  base: {
    from: [0, -0.6, 0],
    build: () => make((k) => k.box(2.6, 0.05, 9.0, CARD, 0, 0.025, 0)),
  },
  legs: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      for (const [sx, sz] of corners) k.rod([sx * half(0), 0.05, sz * half(0)], [sx * half(H), H, sz * half(H)], 0.07, STICK, 4);
    }),
  },
  bracing: {
    from: [0.8, 0.2, 0],
    build: () => make((k) => {
      for (const [y0, y1] of [[0.1, 1.4], [1.4, 2.7], [2.7, H]]) {
        for (const s of [-1, 1]) {
          k.rod([-half(y0), y0, s * half(y0)], [half(y1), y1, s * half(y1)], 0.03, SKEWER, 4);
          k.rod([half(y0), y0, s * half(y0)], [-half(y1), y1, s * half(y1)], 0.03, SKEWER, 4);
          k.rod([s * half(y0), y0, -half(y0)], [s * half(y1), y1, half(y1)], 0.03, SKEWER, 4);
          k.rod([s * half(y0), y0, half(y0)], [s * half(y1), y1, -half(y1)], 0.03, SKEWER, 4);
        }
      }
    }),
  },
  arms: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(2 * REACH + 0.2, 0.07, 0.1, STICK, 0, ARM, 0);
      for (const s of [-1, 1]) k.rod([s * half(ARM - 0.5), ARM - 0.5, 0], [s * REACH, ARM, 0], 0.04, STICK, 4);
      k.box(0.07, 0.5, 0.07, STICK, 0, H + 0.25, 0);
    }),
  },
  insulators: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const s of [-1, 1]) {
        k.cyl(0.07, 0.4, STRAW, s * REACH, ARM - 0.22, 0, "y", 6);
        k.cyl(0.02, 0.1, COPPER, s * REACH, LINE - 0.02, 0, "y", 4);
      }
    }),
  },
  line: {
    from: [0, 0.5, 0],
    build: () => make((k) => {
      // The station: a battery pack at the back; the town: a house with an LED at the front.
      k.box(0.8, 0.5, 0.5, BATT, -0.9, 0.3, -3.9);
      k.box(1.0, 0.8, 0.9, HOUSE, 0.9, 0.45, 3.8);
      k.box(1.1, 0.06, 1.0, ROOF, 0.9, 0.9, 3.8);
      k.sphere(0.13, LED, 0.9, 1.0, 3.8, 6);
      // Out along the arm wire, sagging between the tower and each end, and back along the ground.
      k.path([[-0.9, 0.55, -3.9], [-1.0, LINE - 0.6, -2.2], [-REACH, LINE, 0], [-1.0, LINE - 0.6, 2.2], [0.5, 0.95, 3.8]], 0.025, COPPER, 4);
      k.path([[-0.6, 0.1, -3.9], [0.4, 0.06, -2], [0.4, 0.06, 2], [1.0, 0.95, 3.6]], 0.025, C.rubber, 4);
    }),
  },
  earth: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      k.box(0.03, 0.04, 8.0, FOIL, 0, H + 0.5, 0);
      k.rod([0, H + 0.5, 0], [half(0), 0.06, half(0)], 0.05, FOIL, 4);
    }),
  },
};

export default {
  id: "pylon",
  level: "beginner",
  pieces,
  parts: [
    { key: "sticks", icon: () => make((k) => { for (const z of [-0.15, 0, 0.15]) k.box(1.5, 0.03, 0.12, STICK, 0, z * 0.2, z); }) },
    { key: "skewers", icon: () => make((k) => { for (const z of [-0.1, 0, 0.1]) k.cyl(0.025, 1.5, SKEWER, 0, 0, z, "x", 4); }) },
    { key: "straws", icon: () => make((k) => { for (const z of [-0.12, 0.12]) k.cyl(0.05, 1.4, STRAW, 0, 0, z, "x", 6); }) },
    { key: "copper", icon: () => make((k) => k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.04, COPPER, 4)) },
    { key: "battery", icon: () => make((k) => { k.box(1.1, 0.12, 0.5, C.char, 0, 0, 0); for (const z of [-0.12, 0.12]) k.cyl(0.08, 0.6, BATT, 0, 0.1, z, "x", 6); }) },
    { key: "led", icon: () => make((k) => { k.cyl(0.2, 0.35, LED, 0, 0, 0, "y", 8); k.sphere(0.2, LED, 0, 0.17, 0, 6, true); k.cyl(0.02, 0.6, C.steel, -0.08, -0.45, 0, "y", 4); k.cyl(0.02, 0.45, C.steel, 0.08, -0.38, 0, "y", 4); }) },
    { key: "card", icon: () => make((k) => { k.box(1.6, 0.04, 1.1, CARD, 0, 0, 0); k.box(1.6, 0.04, 1.1, CARD, 0.1, 0.06, 0.1); }) },
    { key: "foil", icon: () => make((k) => k.box(1.4, 0.03, 1.0, FOIL, 0, 0, 0)) },
  ],
  tools: [
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "pliers", icon: TOOLS.pliers },
    { key: "ruler", icon: TOOLS.ruler },
    { key: "knife", icon: TOOLS.knife },
    { key: "meter", icon: TOOLS.multimeter },
  ],
  overview: 6,
  steps: [
    { add: ["base"], parts: [["card", 1], ["ruler", 1], ["knife", 1]], tip: true, warn: true },
    { add: ["legs"], parts: [["sticks", 4], ["glue", 1]], tip: true },
    { add: ["bracing"], parts: [["skewers", 6], ["scissors", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["arms"], parts: [["sticks", 3], ["glue", 1]], tip: true },
    { add: ["insulators"], parts: [["straws", 1], ["scissors", 1], ["glue", 1]], tip: true },
    { add: ["line"], parts: [["copper", 2], ["battery", 1], ["led", 1], ["card", 1], ["pliers", 1]], tip: true, warn: true },
    { add: ["earth"], parts: [["foil", 1], ["glue", 1]], tip: true },
  ],
  tests: 4,
};
