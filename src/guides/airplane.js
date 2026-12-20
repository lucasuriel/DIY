// Scrap Build Guide: airplane. 1 unit = 1 cm. Words are in text/en.json under
// game.airplane.tut.* and game.airplane.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const FOAM = "#E6E0D2";
const FOAM_DARK = "#d8d4ca";
const BLUE = "#3a60c0";
export default {
  id: "airplane",
  level: "beginner",
  pieces: {
    wing: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.box(2.5, 0.12, 15, FOAM, 0.6, 4.1, 0);
          e.box(1.6, 0.12, 15, FOAM, 2.4, 4.05, 0, [0, 0, -0.12]);
          e.box(0.4, 0.13, 15, BLUE, 0.6, 4.18, 0);
        }),
    },
    tail: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.cyl(0.25, 6, C.white, -8, 3.6, 0, "x", 8);
          e.box(2, 0.1, 5, FOAM_DARK, -9.5, 3.3, 0);
          e.box(2.5, 2.5, 0.1, FOAM_DARK, -9.8, 4.9, 0, [0, 0, 0.5]);
        }),
    },
    stick: {
      from: [0, 0.8, 0],
      build: () => make((e) => e.cyl(0.15, 15, C.wood, -1.5, 3.6, 0, "x", 6)),
    },
    nose: {
      from: [0.8, 0.4, 0],
      build: () =>
        make((e) => {
          for (const t of [5.4, 5.8]) e.box(0.15, 1, 0.5, C.steel, t, 3.6, 0);
        }),
    },
    tab: {
      from: [0, 0.4, 0],
      build: () => make((e) => e.box(0.6, 0.1, 2, "#39FF14", -10.6, 3.45, 0, [0, 0, 0.4])),
    },
  },
  parts: [
    {
      key: "tray",
      icon: () =>
        make((e) => {
          e.box(1.3, 0.12, 0.9, FOAM, 0, 0, 0);
          e.box(1.1, 0.04, 0.7, FOAM_DARK, 0, 0.07, 0);
        }),
    },
    {
      key: "stick",
      icon: () => make((e) => e.cyl(0.04, 1.5, C.wood, 0, 0, 0, "x", 5)),
    },
    {
      key: "clips",
      icon: () =>
        make((e) => {
          e.box(0.5, 0.04, 0.2, C.steel, 0, 0, 0);
          e.box(0.5, 0.04, 0.2, C.steel, 0.1, 0.1, 0.1);
        }),
    },
    {
      key: "tape",
      icon: TOOLS.tape,
    },
    {
      key: "straw",
      icon: () => make((e) => e.cyl(0.07, 1.3, C.white, 0, 0, 0, "x", 6)),
    },
    {
      key: "paper",
      icon: () => make((e) => e.box(0.9, 0.02, 1.2, C.white, 0, 0, 0)),
    },
    {
      key: "bulldog",
      icon: () =>
        make((e) => {
          e.box(0.5, 0.3, 0.3, C.char, 0, 0, 0);
          e.box(0.4, 0.04, 0.5, C.steel, 0, 0.2, -0.1);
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
      key: "scissors",
      icon: TOOLS.scissors,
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
      key: "mat",
      icon: () => make((e) => e.box(1.4, 0.04, 1, "#3a8a5a", 0, 0, 0)),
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
      add: ["wing"],
      parts: [
        ["tray", 1],
        ["paper", 1],
        ["knife", 1],
        ["mat", 1],
        ["marker", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["tail"],
      parts: [
        ["tray", 1],
        ["straw", 1],
        ["scissors", 1],
      ],
      tip: true,
    },
    {
      add: ["stick"],
      parts: [
        ["stick", 1],
        ["tape", 1],
        ["ruler", 1],
      ],
      tip: true,
    },
    {
      add: [],
      parts: [["tape", 1]],
      tip: true,
    },
    {
      add: ["nose"],
      parts: [["clips", 3]],
      tip: true,
    },
    {
      add: ["tab"],
      parts: [
        ["bulldog", 1],
        ["timer", 1],
      ],
      tip: true,
    },
  ],
  tests: 4,
};
