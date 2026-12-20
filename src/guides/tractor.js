// Scrap Build Guide: tractor. 1 unit = 1 cm. Words are in text/en.json under
// game.tractor.tut.* and game.tractor.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const GREEN = "#3a8a5a";
const STICK = "#e0c890";
const WATER = "#6ab0e0";
export default {
  id: "tractor",
  level: "intermediate",
  pieces: {
    body: {
      from: [0, 1.2, 0],
      build: () =>
        make((e) => {
          e.box(10, 4, 5, GREEN, 0, 4, 0);
          e.box(6, 2, 4, GREEN, 6.5, 3.5, 0);
          e.box(4, 4, 4.6, CARD, -2.5, 8, 0);
          e.box(4.4, 0.3, 5, GREEN, -2.5, 10.1, 0);
        }),
    },
    wheels: {
      from: [0, 0.8, 0.6],
      build: () =>
        make((e) => {
          for (const t of [-3, 3]) {
            e.cyl(3, 1.4, C.char, -3, 3, t, "z", 16);
            e.cyl(1.6, 1.5, "#e0b040", -3, 3, t, "z", 12);
            e.cyl(1.6, 1, C.char, 6, 1.6, t, "z", 12);
            e.cyl(0.8, 1.1, "#e0b040", 6, 1.6, t, "z", 10);
          }
          for (const t of [-3, 6]) e.cyl(0.15, 7, C.wood, t, t < 0 ? 3 : 1.6, 0, "z", 5);
        }),
    },
    arms: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          for (const t of [-2.8, 2.8]) e.bar([-1, 6, t], [10, 2.5, t], 0.9, 0.2, STICK);
          e.box(1.2, 1.6, 6, STICK, 10.6, 2.3, 0);
          for (const t of [-2.9, 2.9]) e.cyl(0.35, 0.3, C.steel, -1, 6, t, "z", 8);
        }),
    },
    pump: {
      from: [0, 0.8, 0],
      build: () =>
        make((e) => {
          e.glass(e.cyl(0.5, 4, C.white, -2.5, 9.5, 1, "y", 10), 0.5);
          e.cyl(0.4, 2.5, WATER, -2.5, 9, 1, "y", 10);
          e.cyl(0.1, 2, C.white, -2.5, 12.2, 1, "y", 6);
        }),
    },
    tube: {
      from: [0, 0.6, 0.6],
      build: () =>
        make((e) =>
          e.path(
            [
              [-2.5, 7.5, 1],
              [0, 6.5, 2],
              [3, 5.2, 2],
              [3.6, 4.6, 0],
            ],
            0.15,
            WATER,
          ),
        ),
    },
    lift: {
      from: [0, 0.6, 0.6],
      build: () =>
        make((e) => {
          e.glass(e.rod([3.5, 4.2, 0], [5.6, 5.8, 0], 0.5, C.white), 0.5);
          e.rod([3.6, 4.3, 0], [5.2, 5.5, 0], 0.4, WATER);
          e.rod([5.6, 5.8, 0], [6.4, 4.8, 0], 0.1, C.white);
        }),
    },
  },
  parts: [
    {
      key: "card",
      icon: () => make((e) => e.box(1.3, 0.06, 0.9, CARD, 0, 0, 0, [0, 0, 0.1])),
    },
    {
      key: "syringes",
      buy: true,
      icon: () =>
        make((e) => {
          e.cyl(0.15, 1, C.white, 0, 0, 0, "x", 8);
          e.cyl(0.04, 0.5, C.white, -0.7, 0, 0, "x", 6);
        }),
    },
    {
      key: "tube",
      buy: true,
      icon: () =>
        make((e) =>
          e.path(
            [
              [-0.6, 0, 0],
              [0, 0.3, 0],
              [0.6, 0, 0],
            ],
            0.04,
            WATER,
          ),
        ),
    },
    {
      key: "caps",
      icon: () =>
        make((e) => {
          e.cyl(0.25, 0.12, "#e0b040", -0.3, 0, 0, "y", 10);
          e.cyl(0.4, 0.12, "#e0b040", 0.35, 0, 0, "y", 12);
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
      key: "sticks",
      icon: () =>
        make((e) => {
          for (const t of [-0.2, 0.2]) e.box(1.3, 0.04, 0.18, STICK, 0, 0, t);
        }),
    },
    {
      key: "pins",
      icon: () =>
        make((e) => {
          e.cyl(0.18, 0.04, "#c8a050", 0, 0, 0, "y", 10);
          e.box(0.04, 0.02, 0.5, "#c8a050", 0, -0.04, 0.2);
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
      key: "jug",
      icon: TOOLS.jug,
    },
    {
      key: "punch",
      icon: () =>
        make((e) => {
          e.box(0.8, 0.3, 0.4, C.char, 0, 0, 0);
          e.box(0.7, 0.1, 0.35, C.steel, 0, 0.25, 0, [0, 0, -0.2]);
        }),
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["body"],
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
      add: ["wheels"],
      parts: [
        ["caps", 4],
        ["skewers", 2],
        ["punch", 1],
      ],
      tip: true,
    },
    {
      add: ["arms"],
      parts: [
        ["sticks", 6],
        ["pins", 2],
        ["glue", 1],
      ],
      tip: true,
    },
    {
      add: ["pump", "tube"],
      parts: [
        ["syringes", 2],
        ["tube", 1],
        ["jug", 1],
      ],
      tip: true,
    },
    {
      add: ["lift"],
      parts: [
        ["glue", 1],
        ["scissors", 1],
      ],
      tip: true,
    },
    {
      add: [],
      parts: [],
      tip: true,
    },
  ],
  tests: 4,
};
