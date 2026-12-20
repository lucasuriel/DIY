// Scrap Build Guide: drone. 1 unit = 1 cm. Words are in text/en.json under
// game.drone.tut.* and game.drone.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const RED = "#c8402e";
const RUBBER = "#3a3834";
const CLEAR = "#9ac8d8";
export default {
  id: "drone",
  level: "intermediate",
  pieces: {
    stand: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.box(6, 7.5, 5, CARD, 0, 3.75, 0);
          e.cyl(0.3, 7, "#e0b040", 0, 7.2, 0, "z", 6);
        }),
    },
    lever: {
      from: [0, 0.8, 0],
      build: () => make((e) => e.box(15, 0.2, 1.4, C.light, 0, 7.6, 0)),
    },
    motor: {
      from: [0, 0.8, 0],
      build: () =>
        make((e) => {
          e.cyl(0.8, 1.6, C.steel, 7, 7, 0, "y", 10);
          e.cyl(0.15, 0.8, C.steel, 7, 5.9, 0, "y", 6);
          e.box(4.6, 0.12, 0.6, RUBBER, 7, 5.6, 0, [0.25, 0, 0]);
          e.glass(e.cyl(2.6, 1.4, CLEAR, 7, 5.7, 0, "y", 16, 2.6), 0.4);
        }),
    },
    cup: {
      from: [0, 0.6, 0],
      build: () =>
        make((e) => {
          e.cyl(1.2, 2.4, C.white, -7, 5.4, 0, "y", 12, 1.5);
          e.path(
            [
              [-7, 7.5, 0],
              [-7, 6.7, 0],
            ],
            0.05,
            C.char,
          );
          for (const t of [4.6, 4.9]) e.cyl(0.8, 0.2, C.brass, -7, t, 0, "y", 10);
        }),
    },
    power: {
      from: [0, 0.8, 0],
      build: () =>
        make((e) => {
          e.box(3, 1.3, 2, C.char, 0, 0.65, 5);
          for (const t of [-0.45, 0.45]) e.cyl(0.35, 2.6, RED, 0, 0.65, 5 + t, "x", 8);
          e.path(
            [
              [1.5, 0.8, 5],
              [3, 4, 2],
              [5, 7.8, 0.4],
              [6.4, 7.6, 0.4],
            ],
            0.1,
            RED,
          );
        }),
    },
  },
  parts: [
    {
      key: "motor",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.6, C.steel, 0, 0, 0, "y", 10);
          e.box(1.4, 0.04, 0.2, RUBBER, 0, 0.4, 0);
        }),
    },
    {
      key: "bottle",
      icon: () =>
        make((e) => {
          e.glass(e.cyl(0.3, 1, CLEAR, 0, 0, 0, "y", 12), 0.5);
        }),
    },
    {
      key: "ruler",
      icon: TOOLS.ruler,
    },
    {
      key: "pencil",
      icon: () =>
        make((e) => {
          e.cyl(0.07, 1.2, "#e0b040", 0, 0, 0, "x", 6);
          e.cone(0.07, 0.2, C.wood, 0.7, 0, 0, "x", 6);
        }),
    },
    {
      key: "cup",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.6, C.white, 0, 0, 0, "y", 12, 0.4);
          e.cyl(0.2, 0.05, C.brass, 0.6, -0.25, 0, "y", 10);
        }),
    },
    {
      key: "box",
      icon: () => make((e) => e.box(1, 1, 0.8, CARD, 0, 0, 0)),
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
      key: "glasses",
      icon: TOOLS.safety,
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
      key: "punch",
      icon: () =>
        make((e) => {
          e.box(0.8, 0.3, 0.4, C.char, 0, 0, 0);
          e.box(0.7, 0.1, 0.35, C.steel, 0, 0.25, 0, [0, 0, -0.2]);
        }),
    },
    {
      key: "ruler2",
      icon: TOOLS.ruler,
    },
    {
      key: "timer",
      icon: () =>
        make((e) => {
          e.box(0.6, 1.1, 0.08, C.char, 0, 0, 0);
          e.box(0.5, 0.9, 0.02, "#1f4a6e", 0, 0, 0.05);
        }),
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["stand"],
      parts: [
        ["box", 1],
        ["pencil", 1],
        ["punch", 1],
      ],
      tip: true,
    },
    {
      add: ["lever"],
      parts: [
        ["ruler", 1],
        ["punch", 1],
      ],
      tip: true,
    },
    {
      add: ["motor"],
      parts: [
        ["motor", 1],
        ["bottle", 1],
        ["glue", 1],
        ["scissors", 1],
        ["glasses", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["cup"],
      parts: [["cup", 1]],
      tip: true,
    },
    {
      add: ["power"],
      parts: [["battery", 1]],
      tip: true,
    },
    {
      add: [],
      parts: [
        ["cup", 1],
        ["glasses", 1],
      ],
      tip: true,
    },
  ],
  tests: 4,
};
