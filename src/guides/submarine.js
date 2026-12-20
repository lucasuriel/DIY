// Scrap Build Guide: submarine. 1 unit = 1 cm. Words are in text/en.json under
// game.submarine.tut.* and game.submarine.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CLEAR = "#9ac8d8";
const WATER = "#3a90d0";
const TUBE = "#cfe0e8";
export default {
  id: "submarine",
  level: "beginner",
  pieces: {
    tub: {
      context: true,
      noArrow: true,
      build: () =>
        make((e) => {
          e.glass(e.box(30, 12, 14, WATER, 0, 6, 0), 0.25);
        }),
    },
    bottle: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.glass(e.cyl(2.2, 9, CLEAR, 0, 5, 0, "x", 16), 0.45);
          e.cyl(1.2, 1.4, CLEAR, 5.3, 5, 0, "x", 12, 0.9);
          for (const t of [-3, -1, 1, 3]) e.cyl(0.2, 0.2, C.char, t, 2.85, 0, "y", 6);
        }),
    },
    weights: {
      from: [0, -0.6, 0],
      build: () =>
        make((e) => {
          for (const t of [-2.5, 0, 2.5]) e.cyl(0.9, 0.3, C.brass, t, 2.6, 0, "y", 12);
          e.box(9, 0.1, 1.4, C.light, 0, 2.5, 0);
        }),
    },
    cap: {
      from: [0.6, 0, 0],
      build: () =>
        make((e) => {
          e.cyl(0.95, 0.9, "#c8402e", 6.4, 5, 0, "x", 12);
          e.cyl(0.4, 0.4, C.warm, 7, 5, 0, "x", 8);
        }),
    },
    tube: {
      from: [0.6, 0.6, 0],
      build: () =>
        make((e) =>
          e.path(
            [
              [6.9, 5, 0],
              [9, 7, 0],
              [12, 13, 0],
              [14, 15, 0],
            ],
            0.18,
            TUBE,
          ),
        ),
    },
    syringe: {
      from: [0.6, 0.6, 0],
      build: () =>
        make((e) => {
          e.glass(e.cyl(0.7, 5, C.white, 14, 17.5, 0, "y", 10), 0.5);
          e.cyl(0.15, 3, C.white, 14, 21, 0, "y", 6);
          e.box(1.6, 0.2, 1, C.white, 14, 22.5, 0);
        }),
    },
  },
  parts: [
    {
      key: "bottle",
      icon: () =>
        make((e) => {
          e.glass(e.cyl(0.3, 1, CLEAR, 0, 0, 0, "y", 12), 0.5);
          e.cyl(0.15, 0.15, "#c8402e", 0, 0.58, 0, "y", 8);
        }),
    },
    {
      key: "tube",
      icon: () =>
        make((e) =>
          e.path(
            [
              [-0.6, 0, 0],
              [0, 0.3, 0],
              [0.6, 0, 0],
            ],
            0.04,
            TUBE,
          ),
        ),
    },
    {
      key: "syringe",
      buy: true,
      icon: () =>
        make((e) => {
          e.cyl(0.15, 1, C.white, 0, 0, 0, "x", 8);
          e.cyl(0.04, 0.5, C.white, -0.7, 0, 0, "x", 6);
        }),
    },
    {
      key: "weights",
      icon: () =>
        make((e) => {
          for (const t of [0, 0.08, 0.16]) e.cyl(0.3, 0.06, C.brass, 0, t, 0, "y", 12);
        }),
    },
    {
      key: "putty",
      icon: () => make((e) => e.sphere(0.35, "#5ad8ff", 0, 0, 0, 6)),
    },
    {
      key: "tape",
      icon: TOOLS.tape,
    },
  ],
  tools: [
    {
      key: "drill",
      icon: TOOLS.drill,
    },
    {
      key: "scissors",
      icon: TOOLS.scissors,
    },
    {
      key: "glue",
      icon: TOOLS.glueGun,
    },
    {
      key: "tub",
      icon: () =>
        make((e) => {
          e.glass(e.box(1.3, 0.7, 0.8, WATER, 0, 0, 0), 0.4);
        }),
    },
    {
      key: "ruler",
      icon: TOOLS.ruler,
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["bottle"],
      parts: [
        ["bottle", 1],
        ["drill", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["tub", "weights"],
      parts: [
        ["weights", 3],
        ["tape", 1],
        ["tub", 1],
      ],
      tip: true,
    },
    {
      add: ["cap"],
      parts: [
        ["tube", 1],
        ["scissors", 1],
      ],
      tip: true,
    },
    {
      add: ["tube"],
      parts: [
        ["putty", 1],
        ["glue", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["syringe"],
      parts: [["syringe", 1]],
      tip: true,
    },
    {
      add: [],
      parts: [["tub", 1]],
      tip: true,
    },
  ],
  tests: 4,
};
