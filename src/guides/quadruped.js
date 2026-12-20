// Scrap Build Guide: quadruped. 1 unit = 1 cm. Words are in text/en.json under
// game.quadruped.tut.* and game.quadruped.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const STICK = "#e0c890";
const YELLOW = "#e0b040";
const RUBBER = "#3a3834";
const RED = "#c8402e";
export default {
  id: "quadruped",
  level: "intermediate",
  pieces: {
    body: {
      from: [0, 1.2, 0],
      build: () => make((e) => e.box(14, 5, 6, CARD, 0, 9, 0)),
    },
    axles: {
      from: [0, 0.8, 0],
      build: () =>
        make((e) => {
          for (const t of [-5, 5]) {
            e.cyl(0.3, 6.4, C.white, t, 8, 0, "z", 6);
            e.cyl(0.12, 8, C.wood, t, 8, 0, "z", 5);
          }
        }),
    },
    cranks: {
      from: [0, 0, 0.6],
      build: () =>
        make((e) => {
          for (const t of [-5, 5])
            for (const n of [-1, 1]) {
              e.cyl(1.3, 0.5, YELLOW, t, 8, n * 3.6, "z", 12);
              e.cyl(0.15, 0.9, C.wood, t, 8 + n * 0.9, n * 4, "z", 5);
            }
        }),
    },
    legs: {
      from: [0, 0, 0.8],
      build: () =>
        make((e) => {
          for (const t of [-5, 5])
            for (const n of [-1, 1]) {
              const r = [t - 1.5, 11, n * 4.3];
              const i = [t, 8 + n * 0.9, n * 4.3];
              const a = [t + 1.2, 0.3, n * 4.3];
              e.bar(r, i, 0.8, 0.2, STICK);
              e.bar(i, a, 0.8, 0.2, STICK);
              e.box(1.6, 0.3, 1, RUBBER, a[0], 0.15, a[2]);
            }
        }),
    },
    motor: {
      from: [0, 0.8, 0],
      build: () =>
        make((e) => {
          e.cyl(0.8, 2, C.steel, -2.5, 9, -1.5, "z", 10);
          e.path(
            [
              [-2.5, 9.8, -2.6],
              [-5, 8.8, -2.6],
              [-5, 7.2, -2.6],
              [-2.5, 8.2, -2.6],
            ],
            0.12,
            RUBBER,
          );
          e.path(
            [
              [-5, 8.9, 2.6],
              [5, 8.9, 2.6],
              [5, 7.1, 2.6],
              [-5, 7.1, 2.6],
              [-5, 8.9, 2.6],
            ],
            0.12,
            RUBBER,
          );
        }),
    },
    power: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.box(3, 1.3, 2, C.char, 2, 12.2, 0);
          for (const t of [-0.45, 0.45]) e.cyl(0.35, 2.6, RED, 2, 12.2, t, "x", 8);
          e.path(
            [
              [0.5, 12, 0.5],
              [-1.5, 11.6, -1],
              [-2.5, 9.8, -1.5],
            ],
            0.1,
            RED,
          );
        }),
    },
  },
  parts: [
    {
      key: "box",
      icon: () => make((e) => e.box(1.2, 0.6, 0.8, CARD, 0, 0, 0)),
    },
    {
      key: "sticks",
      icon: () =>
        make((e) => {
          for (const t of [-0.2, 0.2]) e.box(1.3, 0.04, 0.18, STICK, 0, 0, t);
        }),
    },
    {
      key: "caps",
      icon: () =>
        make((e) => {
          for (const t of [-0.3, 0.3]) e.cyl(0.25, 0.12, YELLOW, t, 0, 0, "y", 10);
        }),
    },
    {
      key: "skewers",
      icon: () =>
        make((e) => {
          e.cyl(0.03, 1.4, C.wood, 0, 0, -0.15, "x", 5);
          e.cyl(0.07, 1.2, C.white, 0, 0, 0.15, "x", 6);
        }),
    },
    {
      key: "pins",
      icon: () =>
        make((e) => {
          for (const t of [-0.3, -0.1, 0.1, 0.3]) e.cyl(0.03, 0.5, C.wood, t, 0, 0, "y", 5);
        }),
    },
    {
      key: "motor",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.7, C.steel, 0, 0, 0, "x", 10);
          e.cyl(0.4, 0.06, RUBBER, 0, -0.5, 0, "y", 12, 0.4);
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
      key: "glue",
      icon: TOOLS.glueGun,
    },
    {
      key: "ruler",
      icon: TOOLS.ruler,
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
      key: "scissors",
      icon: TOOLS.scissors,
    },
    {
      key: "screwdriver",
      icon: TOOLS.screwdriver,
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["body"],
      parts: [
        ["box", 1],
        ["knife", 1],
        ["ruler", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["axles"],
      parts: [
        ["skewers", 2],
        ["glue", 1],
      ],
      tip: true,
    },
    {
      add: ["cranks"],
      parts: [
        ["caps", 4],
        ["pins", 4],
        ["glue", 1],
      ],
      tip: true,
    },
    {
      add: ["legs"],
      parts: [
        ["sticks", 8],
        ["glue", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["motor"],
      parts: [["motor", 1]],
      tip: true,
    },
    {
      add: ["power"],
      parts: [
        ["battery", 1],
        ["screwdriver", 1],
      ],
      tip: true,
    },
  ],
  tests: 4,
};
