// Scrap Build Guide: a magnet-drive pump. 1 unit = 2 cm. A sealed round tub is the pump: inside,
// a bottle-cap impeller with card blades spins on a pin, turned by magnets through the tub's
// floor; underneath, a small battery motor spins a cap with matching magnets. No shaft goes
// through the wall, so there's no seal to leak or wear: the same idea as the maglev heart. Water
// comes in at the centre of the lid and is flung out of a side spout, round a loop to a bowl.
// Words are in text/en.json under game.maglevheart.tut.* and game.maglevheart.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const TUB = "#cfe0e8";
const CAP = "#3a8ae0";
const CARD = "#E6E0D2";
const MAGN = "#c8402e";
const MAGS = "#3a60c0";
const MOTOR = "#9aa3a8";
const CUP = "#e0b040";
const TUBE = "#cfe0e8";
const WATER = "#6ab0e8";
const BATT = "#2b2b35";
const TY = 5.0; // tub floor

const pieces = {
  stand: {
    from: [0, -0.6, 0],
    build: () => make((k) => { k.box(12, 0.3, 8, C.wood, 2, 0.15, 0); k.cyl(2.2, TY - 0.3, CUP, 0, (TY - 0.3) / 2 + 0.3, 0, "y", 12, 2.6); }),
  },
  motor: {
    from: [0, -0.8, 0],
    build: () => make((k) => { k.cyl(1.0, 2.0, MOTOR, 0, TY - 2.2, 0, "y", 10); k.cyl(0.1, 0.8, C.steel, 0, TY - 0.9, 0, "y", 5); }),
  },
  driver: {
    from: [0, 0.6, 0],
    build: () => make((k) => { k.cyl(1.2, 0.4, CAP, 0, TY - 0.5, 0, "y", 12); for (const [x, c] of [[-0.75, MAGN], [0.75, MAGS]]) k.cyl(0.35, 0.25, c, x, TY - 0.2, 0, "y", 8); }),
  },
  tub: {
    from: [0, 1.0, 0],
    build: () => make((k) => { k.glass(k.cyl(3.0, 2.8, TUB, 0, TY + 1.4, 0, "y", 16), 0.35); k.box(0.12, 1.0, 0.12, C.steel, 0, TY + 0.5, 0); }),
  },
  impeller: {
    from: [0, 1.0, 0],
    build: () => make((k) => {
      k.cyl(1.4, 0.4, CAP, 0, TY + 1.15, 0, "y", 12);
      for (const [x, c] of [[-0.85, MAGS], [0.85, MAGN]]) k.cyl(0.35, 0.25, c, x, TY + 0.85, 0, "y", 8);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; k.box(2.4, 0.9, 0.1, CARD, Math.cos(a) * 1.2, TY + 1.8, Math.sin(a) * 1.2, [0, -a + 0.4, 0]); }
    }),
  },
  pipes: {
    from: [0, 0.8, 0.4],
    build: () => make((k) => {
      k.cyl(3.05, 0.25, TUB, 0, TY + 2.9, 0, "y", 16);
      k.path([[0, TY + 3.0, 0], [0, TY + 4.0, 0], [3.0, TY + 4.5, 0], [6.5, TY + 2.0, 0.5], [7.5, 1.6, 0.5]], 0.35, TUBE);
      k.path([[2.9, TY + 2.2, 0.8], [4.5, TY + 2.4, 1.5], [6.0, TY + 1.0, 1.6], [7.0, 1.8, 1.0]], 0.35, TUBE);
      k.glass(k.cyl(2.4, 2.2, TUB, 7.5, 1.4, 0.8, "y", 14, 2.8), 0.4); k.glass(k.cyl(2.3, 1.2, WATER, 7.5, 0.9, 0.8, "y", 14), 0.6);
    }),
  },
  battery: {
    from: [0.6, 0.6, 0.4],
    build: () => make((k) => {
      k.box(2.4, 0.9, 1.6, BATT, -4.5, 0.75, 1.5);
      for (const z of [1.1, 1.9]) k.cyl(0.3, 2.0, "#e0b040", -4.5, 1.3, z, "x", 6);
      k.box(0.6, 0.4, 0.6, C.dark, -3.0, 0.5, -1.5); k.box(0.2, 0.4, 0.2, "#d04040", -3.0, 0.85, -1.5);
      k.path([[-3.4, 0.9, 1.5], [-2.0, 1.0, 0.8], [-1.0, TY - 2.4, 0.4]], 0.08, "#d04040");
      k.path([[-3.4, 0.7, 1.9], [-3.0, 0.6, -1.2]], 0.08, C.char); k.path([[-2.8, 0.6, -1.5], [-1.0, TY - 2.8, -0.3]], 0.08, C.char);
    }),
  },
};

export default {
  id: "maglevheart",
  level: "intermediate",
  pieces,
  parts: [
    { key: "motor", buy: true, icon: () => make((k) => { k.cyl(0.4, 0.8, MOTOR, 0, 0, 0, "y", 10); k.cyl(0.05, 0.4, C.steel, 0, 0.6, 0, "y", 5); }) },
    { key: "magnets", buy: true, icon: () => make((k) => { for (const [x, c] of [[-0.45, MAGN], [-0.15, MAGS], [0.15, MAGN], [0.45, MAGS]]) k.cyl(0.13, 0.12, c, x, 0, 0, "y", 8); }) },
    { key: "battery", icon: () => make((k) => { k.box(1.0, 0.35, 0.7, BATT, 0, 0, 0); for (const z of [-0.17, 0.17]) k.cyl(0.13, 0.85, "#e0b040", 0, 0.2, z, "x", 6); }) },
    { key: "tub", icon: () => make((k) => k.glass(k.cyl(0.6, 0.5, TUB, 0, 0, 0, "y", 14), 0.5)) },
    { key: "caps", icon: () => make((k) => { k.cyl(0.35, 0.15, CAP, -0.4, 0, 0, "y", 10); k.cyl(0.35, 0.15, CAP, 0.4, 0, 0, "y", 10); }) },
    { key: "card", icon: () => make((k) => k.box(1.2, 0.04, 0.8, CARD, 0, 0, 0)) },
    { key: "tube", icon: () => make((k) => k.path([[-0.6, 0.2, 0], [-0.2, -0.2, 0], [0.2, 0.2, 0], [0.6, -0.2, 0]], 0.06, TUBE, 5)) },
    { key: "cup", icon: () => make((k) => k.cyl(0.4, 0.8, CUP, 0, 0, 0, "y", 10, 0.5)) },
  ],
  tools: [
    { key: "glue", icon: TOOLS.glueGun },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "knife", icon: TOOLS.knife },
    { key: "jug", icon: TOOLS.jug },
    { key: "tape", icon: TOOLS.tape },
    { key: "timer", icon: () => make((k) => { k.box(0.6, 1.1, 0.08, C.char, 0, 0, 0); k.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05); }) },
  ],
  overview: 6,
  steps: [
    { add: ["stand", "motor"], parts: [["cup", 1], ["motor", 1], ["glue", 1]], tip: true },
    { add: ["driver"], parts: [["caps", 1], ["magnets", 2], ["glue", 1]], tip: true, warn: true },
    { add: ["tub"], parts: [["tub", 1], ["glue", 1]], tip: true },
    { add: ["impeller"], parts: [["caps", 1], ["card", 1], ["magnets", 2], ["scissors", 1]], tip: true },
    { add: ["pipes"], parts: [["tube", 2], ["knife", 1], ["glue", 1], ["jug", 1]], tip: true, warn: true },
    { add: ["battery"], parts: [["battery", 1], ["tape", 1]], tip: true },
    { add: [], parts: [["timer", 1], ["jug", 1]], tip: true },
  ],
  tests: 4,
};
