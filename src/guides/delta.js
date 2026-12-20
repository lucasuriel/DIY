// Scrap Build Guide: delta. 1 unit = 1 cm. Words are in text/en.json under
// game.delta.tut.* and game.delta.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";
const CARD = "#c8a070";
const STICK = "#e0c890";
const TUBE = "#b08858";
const TOP_Y = 12.5;
const LEGS = [0, 1, 2].map((e) => {
  const t = (e / 3) * Math.PI * 2 + Math.PI / 2;
  return [Math.cos(t) * 5.8, Math.sin(t) * 5.8];
});
const ARMS = [0, 1, 2].map((e) => {
  const t = (e / 3) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(t), Math.sin(t)];
});
export default {
  id: "delta",
  level: "intermediate",
  pieces: {
    top: {
      from: [0, 1, 0],
      build: () =>
        make((e) => {
          e.cyl(5.8, 0.2, CARD, 0, TOP_Y, 0, "y", 3);
          for (const [t, n] of LEGS) e.cyl(1, TOP_Y, TUBE, t, TOP_Y / 2, n, "y", 10);
        }),
    },
    arms: {
      from: [0, 0.6, 0],
      build: () =>
        make((e) => {
          for (const [t, n] of ARMS) {
            const r = [t * 2.9, 12.3, n * 2.9];
            e.bar(r, [t * 6.2, 9.9, n * 6.2], 0.8, 0.2, STICK);
            e.cyl(0.4, 0.3, C.brass, r[0], r[1], r[2], "y", 8);
          }
        }),
    },
    rods: {
      from: [0, 0.6, 0],
      build: () =>
        make((e) => {
          for (const [t, n] of ARMS)
            for (const r of [-0.6, 0.6]) {
              const i = -n * r;
              const a = t * r;
              e.rod([t * 6.2 + i, 9.9, n * 6.2 + a], [t * 1.3 + i, 3.2, n * 1.3 + a], 0.12, C.wood);
            }
        }),
    },
    platform: {
      from: [0, 0.6, 0],
      build: () =>
        make((e) => {
          e.cyl(1.6, 0.2, CARD, 0, 3.2, 0, "y", 3);
          e.cyl(0.7, 0.5, C.char, 0, 2.8, 0, "y", 10);
        }),
    },
    clips: {
      context: true,
      noArrow: true,
      build: () =>
        make((e) => {
          for (const [t, n] of [
            [-2, 2],
            [1, 3],
            [3, -1],
            [-1, -2],
          ])
            e.box(1, 0.08, 0.4, C.steel, t, 0.05, n);
          e.cyl(1.5, 1.2, C.white, 7, 0.6, 4, "y", 12, 1.7);
        }),
    },
  },
  parts: [
    {
      key: "card",
      icon: () => make((e) => e.box(1.3, 0.06, 0.9, CARD, 0, 0, 0, [0, 0, 0.1])),
    },
    {
      key: "sticks",
      icon: () =>
        make((e) => {
          for (const t of [-0.2, 0.2]) e.box(1.3, 0.04, 0.18, STICK, 0, 0, t);
        }),
    },
    {
      key: "skewers",
      icon: () =>
        make((e) => {
          for (const t of [-0.15, 0, 0.15]) e.cyl(0.03, 1.4, C.wood, 0, 0, t, "x", 5);
        }),
    },
    {
      key: "bands",
      icon: () =>
        make((e) => {
          e.cyl(0.35, 0.06, "#3a3834", 0, 0, 0, "y", 14, 0.35);
        }),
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
      key: "magnet",
      icon: () =>
        make((e) => {
          e.cyl(0.3, 0.15, C.char, 0, 0, 0, "y", 12);
          e.box(0.5, 0.03, 0.15, C.steel, 0.5, -0.05, 0);
        }),
    },
    {
      key: "tubes",
      icon: () => make((e) => e.cyl(0.25, 1.1, TUBE, 0, 0, 0, "y", 12)),
    },
  ],
  tools: [
    {
      key: "knife",
      icon: TOOLS.knife,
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
      key: "protractor",
      icon: () => make((e) => e.cyl(0.6, 0.04, C.glass, 0, 0, 0, "y", 16)),
    },
  ],
  overview: 6,
  steps: [
    {
      add: ["top"],
      parts: [
        ["card", 1],
        ["tubes", 3],
        ["knife", 1],
        ["glue", 1],
      ],
      tip: true,
      warn: true,
    },
    {
      add: ["arms"],
      parts: [
        ["sticks", 3],
        ["pins", 3],
        ["punch", 1],
        ["protractor", 1],
      ],
      tip: true,
    },
    {
      add: [],
      parts: [
        ["skewers", 6],
        ["scissors", 1],
        ["ruler", 1],
      ],
      tip: true,
    },
    {
      add: ["platform"],
      parts: [
        ["card", 1],
        ["magnet", 1],
        ["glue", 1],
      ],
      tip: true,
    },
    {
      add: ["rods"],
      parts: [["bands", 12]],
      tip: true,
    },
    {
      add: ["clips"],
      parts: [["magnet", 1]],
      tip: true,
    },
  ],
  tests: 4,
};
