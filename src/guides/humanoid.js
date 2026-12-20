// Scrap Build Guide: humanoid. 1 unit = 1 cm. Words are in text/en.json under
// game.humanoid.tut.* and game.humanoid.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const WHITE = "#E6E0D2";
const RED = "#c8402e";
const STICK = "#e0c890";
const strip = (e, t, n, r) => e.box(1.6, r - n, 0.2, CARD, t, (n + r) / 2, 0);
export default {
  id: "humanoid",
  level: "beginner",
  pieces: {
    parts: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.box(6, 8, 0.2, CARD, 0, 14, 0);
          e.cyl(2.2, 0.2, CARD, 0, 20.5, 0, "z", 12);
          for (const t of [-4, 4]) {
            strip(e, t, 13, 17.5);
            strip(e, t, 8.5, 13);
          }
          for (const t of [-1.6, 1.6]) {
            strip(e, t, 5, 10);
            strip(e, t, 0, 5);
          }
        }),
    },
    pins: {
      from: [0, 0, 0.6],
      build: () =>
        make((e) => {
          for (const [t, n] of [
            [-3.4, 17.2],
            [3.4, 17.2],
            [-4, 13],
            [4, 13],
            [-1.6, 10],
            [1.6, 10],
            [-1.6, 5],
            [1.6, 5],
          ])
            e.cyl(0.45, 0.3, C.brass, t, n, 0.3, "z", 8);
        }),
    },
    straws: {
      from: [0, 0, -0.6],
      build: () =>
        make((e) => {
          for (const [t, n] of [
            [-4, 11],
            [4, 11],
            [-4, 15.5],
            [4, 15.5],
            [-1.6, 3],
            [1.6, 3],
            [-1.6, 7.5],
            [1.6, 7.5],
            [-1.5, 12],
            [1.5, 12],
            [-1.5, 16],
            [1.5, 16],
          ])
            e.cyl(0.25, 1.6, WHITE, t, n, -0.35, "y", 6);
        }),
    },
    strings: {
      from: [0, 0.4, 0],
      build: () =>
        make((e) => {
          for (const t of [-1, 1]) {
            e.path(
              [
                [t * 4, 9, -0.4],
                [t * 4, 17, -0.4],
                [t * 1.5, 19, -0.4],
                [t * 2, 26, 0],
              ],
              0.08,
              RED,
            );
            e.path(
              [
                [t * 1.6, 1, -0.4],
                [t * 1.6, 10, -0.4],
                [t * 1.5, 18, -0.4],
                [t * 0.8, 26, 0],
              ],
              0.08,
              RED,
            );
          }
        }),
    },
    bar: {
      from: [0, 0.6, 0],
      build: () =>
        make((e) => {
          e.box(9, 0.4, 0.8, STICK, 0, 26, 0);
          for (const t of [-2, -0.8, 0.8, 2]) e.sphere(0.35, "#3a60c0", t, 25.5, 0, 6);
        }),
    },
  },
  parts: [
    {
      key: "card",
      icon: () => make((e) => e.box(1.3, 0.06, 0.9, CARD, 0, 0, 0, [0, 0, 0.1])),
    },
    {
      key: "pins",
      icon: () =>
        make((e) => {
          e.cyl(0.18, 0.04, C.brass, 0, 0, 0, "y", 10);
          e.box(0.04, 0.02, 0.5, C.brass, 0, -0.04, 0.2);
        }),
    },
    {
      key: "thread",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.5, RED, 0, 0, 0, "y", 10);
          e.cyl(0.35, 0.06, C.wood, 0, 0.28, 0, "y", 10);
          e.cyl(0.35, 0.06, C.wood, 0, -0.28, 0, "y", 10);
        }),
    },
    {
      key: "straws",
      icon: () =>
        make((e) => {
          for (const t of [-0.2, 0.2]) e.cyl(0.06, 1.2, WHITE, 0, 0, t, "x", 6);
        }),
    },
    {
      key: "beads",
      icon: () =>
        make((e) => {
          for (const t of [-0.3, 0, 0.3]) e.sphere(0.13, "#3a60c0", t, 0, 0, 6);
        }),
    },
    {
      key: "stick",
      icon: () => make((e) => e.box(1.3, 0.04, 0.18, STICK, 0, 0, 0)),
    },
    {
      key: "tape",
      icon: TOOLS.tape,
    },
  ],
  tools: [
    {
      key: "scissors",
      icon: TOOLS.scissors,
    },
    {
      key: "knife",
      icon: TOOLS.knife,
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
      key: "ruler",
      icon: TOOLS.ruler,
    },
    {
      key: "marker",
      icon: () =>
        make((e) => {
          e.cyl(0.08, 1, C.char, 0, 0, 0, "x", 6);
          e.cone(0.08, 0.2, C.char, 0.6, 0, 0, "x", 6);
        }),
    },
    {
      key: "glue",
      icon: TOOLS.glueGun,
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["parts"],
      parts: [
        ["card", 1],
        ["scissors", 1],
        ["knife", 1],
        ["marker", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["pins"],
      parts: [
        ["pins", 8],
        ["punch", 1],
      ],
      tip: true,
    },
    {
      add: ["straws"],
      parts: [
        ["straws", 3],
        ["glue", 1],
        ["scissors", 1],
      ],
      tip: true,
    },
    {
      add: ["strings"],
      parts: [["thread", 1]],
      tip: true,
    },
    {
      add: ["bar"],
      parts: [
        ["stick", 1],
        ["beads", 4],
        ["tape", 1],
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
