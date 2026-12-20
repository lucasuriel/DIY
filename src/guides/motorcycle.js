// Scrap Build Guide: motorcycle. 1 unit = 1 cm. Words are in text/en.json under
// game.motorcycle.tut.* and game.motorcycle.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const CARD_DARK = "#b08858";
const DISC = "#d8dce0";
const RED = "#c8402e";
const RUBBER = "#3a3834";
const cdWheel = (e, t) => {
  e.cyl(3, 0.15, DISC, t, 3, 0, "z", 20);
  e.cyl(3.1, 0.3, RUBBER, t, 3, 0, "z", 20, 3.1);
  e.cyl(0.7, 0.6, C.white, t, 3, 0, "z", 10);
};
export default {
  id: "motorcycle",
  level: "beginner",
  pieces: {
    frame: {
      from: [0, 1.2, 0],
      build: () =>
        make((e) => {
          for (const t of [-1.2, 1.2]) {
            e.box(18, 0.2, 0.2, CARD, 0, 6.5, t);
            e.bar([-8, 3, t], [-2, 7, t], 1.2, 0.2, CARD);
            e.bar([8, 3, t], [5, 9, t], 1.2, 0.2, CARD);
            e.bar([-2, 7, t], [5, 9, t], 1.4, 0.2, CARD);
            e.bar([-2, 3, t], [-2, 7, t], 1.4, 0.2, CARD);
            e.bar([-8, 3, t], [-2, 3, t], 1.2, 0.2, CARD_DARK);
          }
          for (const t of [-2, 3]) e.box(1, 1, 2.4, CARD_DARK, t, 6.6, 0);
          e.box(8, 1.2, 2.6, CARD_DARK, -4, 7.8, 0);
          e.box(5, 2.2, 2.8, RED, 2.5, 8.6, 0);
        }),
    },
    axles: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          for (const t of [-8, 8]) {
            e.cyl(0.25, 3.6, C.white, t, 3, 0, "z", 6);
            e.cyl(0.1, 5.4, C.wood, t, 3, 0, "z", 5);
          }
        }),
    },
    wheels: {
      from: [0, 0.8, 0.6],
      build: () =>
        make((e) => {
          cdWheel(e, -8);
          cdWheel(e, 8);
        }),
    },
    motor: {
      from: [0, 1, 0.5],
      build: () =>
        make((e) => {
          e.cyl(0.9, 2.2, C.steel, -3.5, 3.6, 1.6, "z", 10);
          e.cyl(0.25, 0.8, C.steel, -3.5, 3.6, 3, "z", 6);
          e.cyl(0.6, 0.4, C.white, -3.5, 3.6, 3.2, "z", 10);
          e.cyl(1.4, 0.4, C.white, -8, 3, 2, "z", 14);
        }),
    },
    belt: {
      from: [0, 0.6, 0.6],
      build: () =>
        make((e) => {
          e.rod([-3.5, 4.2, 3.2], [-8, 4.4, 2.1], 0.12, RUBBER);
          e.rod([-3.5, 3, 3.2], [-8, 1.6, 2.1], 0.12, RUBBER);
        }),
    },
    power: {
      from: [0, 1.2, 0],
      build: () =>
        make((e) => {
          e.box(2.6, 1.2, 1.8, C.char, -4.5, 9, 0);
          for (const t of [-0.4, 0.4]) e.cyl(0.34, 2.2, RED, -4.5, 9, t, "x", 8);
          e.box(0.8, 0.5, 0.8, C.dark, -1.5, 8.7, 0);
          e.path(
            [
              [-3.2, 9, 0.6],
              [-1.5, 9.1, 0.4],
              [-2.5, 6, 1.4],
              [-3.5, 4.4, 1.6],
            ],
            0.1,
            RED,
          );
          e.path(
            [
              [-3.2, 8.8, -0.6],
              [-2.8, 6, 1.2],
              [-3.4, 4.5, 1.2],
            ],
            0.1,
            C.char,
          );
        }),
    },
  },
  parts: [
    {
      key: "card",
      icon: () => make((e) => e.box(1.3, 0.06, 0.9, CARD, 0, 0, 0, [0, 0, 0.1])),
    },
    {
      key: "straws",
      icon: () =>
        make((e) => {
          for (const t of [-0.2, 0.2]) e.cyl(0.06, 1.2, C.white, 0, 0, t, "x", 6);
        }),
    },
    {
      key: "skewers",
      icon: () =>
        make((e) => {
          for (const t of [-0.15, 0.15]) e.cyl(0.03, 1.4, C.wood, 0, 0, t, "x", 5);
        }),
    },
    {
      key: "cds",
      icon: () =>
        make((e) => {
          e.cyl(0.6, 0.04, DISC, 0, 0, 0, "y", 16);
          e.cyl(0.12, 0.05, C.white, 0, 0, 0, "y", 8);
        }),
    },
    {
      key: "bands",
      icon: () =>
        make((e) => {
          e.cyl(0.45, 0.08, RUBBER, 0, 0, 0, "y", 14, 0.45);
        }),
    },
    {
      key: "motor",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.7, C.steel, 0, 0, 0, "x", 10);
          e.cyl(0.06, 0.3, C.steel, 0.5, 0, 0, "x", 6);
        }),
    },
    {
      key: "caps",
      icon: () =>
        make((e) => {
          e.cyl(0.25, 0.12, C.white, -0.3, 0, 0, "y", 10);
          e.cyl(0.4, 0.12, C.white, 0.35, 0, 0, "y", 12);
        }),
    },
    {
      key: "battery",
      buy: true,
      icon: () =>
        make((e) => {
          e.box(0.9, 0.35, 0.6, C.char, 0, 0, 0);
          e.cyl(0.12, 0.8, RED, 0, 0.1, 0.12, "x", 8);
        }),
    },
  ],
  tools: [
    {
      key: "knife",
      icon: TOOLS.knife,
    },
    {
      key: "ruler",
      icon: TOOLS.ruler,
    },
    {
      key: "glue",
      icon: TOOLS.glueGun,
    },
    {
      key: "scissors",
      icon: TOOLS.scissors,
    },
    {
      key: "tape",
      icon: TOOLS.tape,
    },
    {
      key: "screwdriver",
      icon: TOOLS.screwdriver,
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["frame"],
      parts: [
        ["card", 1],
        ["knife", 1],
        ["ruler", 1],
        ["glue", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["axles"],
      parts: [
        ["straws", 2],
        ["skewers", 2],
        ["scissors", 1],
      ],
      tip: true,
    },
    {
      add: ["wheels"],
      parts: [
        ["cds", 2],
        ["bands", 2],
        ["caps", 2],
        ["glue", 1],
      ],
      tip: true,
    },
    {
      add: ["motor"],
      parts: [
        ["motor", 1],
        ["caps", 2],
        ["glue", 1],
        ["screwdriver", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["belt"],
      parts: [["bands", 1]],
      tip: true,
    },
    {
      add: ["power"],
      parts: [
        ["battery", 1],
        ["tape", 1],
      ],
      tip: true,
    },
  ],
  tests: 4,
};
