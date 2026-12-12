// Scrap Build Guide: the jar bioreactor. 1 unit = 5 cm; the jar stands at the origin.
// Words are in text/en.json under game.bioreactor.tut.* and game.bioreactor.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const LID_Y = 4.15;
const TUBE = "#d9d6cc";
const HOLES = { motor: [0, 0], air: [0.75, 0.45], probe: [-0.75, 0.4], feed: [0.4, -0.8], vent: [-0.5, -0.75] };
const top = (h, y = LID_Y + 0.13) => [HOLES[h][0], y, HOLES[h][1]];

function jar(k) {
  k.glass(k.cyl(1.4, 3.8, C.glass, 0, 1.9, 0, "y", 14), 0.28);
  k.glass(k.cyl(1.25, 0.25, C.glass, 0, 3.92, 0, "y", 14), 0.28);
}
function pump(k) {
  k.box(1.0, 0.8, 0.8, C.char, 0, 0, 0);
  k.cyl(0.38, 0.2, C.dark, 0, 0.05, 0.48, "z", 10);
  k.cyl(0.1, 0.22, C.steel, 0, 0.05, 0.5, "z", 6);
}

const pieces = {
  jar: { from: [0, 0.8, 0], build: () => make(jar) },
  lid: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.cyl(1.3, 0.25, C.steel, 0, LID_Y, 0, "y", 14);
      for (const h of Object.keys(HOLES)) k.cyl(h === "motor" ? 0.1 : 0.14, 0.02, C.char, ...top(h, LID_Y + 0.13), "y", 6);
    }),
  },
  motor: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(1.0, 0.08, 0.5, C.steel, 0, LID_Y + 0.17, 0);
      k.cyl(0.32, 0.7, C.light, 0, LID_Y + 0.56, 0, "y", 10);
      k.cyl(0.18, 0.06, C.dark, 0, LID_Y + 0.94, 0, "y", 8);
      for (const x of [-0.08, 0.08]) k.box(0.04, 0.1, 0.04, C.brass, x, LID_Y + 1.0, 0);
    }),
  },
  paddle: {
    from: [0, -0.9, 0],
    build: () => make((k) => {
      k.cyl(0.04, 3.1, C.steel, 0, 2.6, 0, "y", 5);
      k.box(0.9, 0.55, 0.05, C.white, 0, 1.0, 0);
      k.box(0.12, 0.5, 0.06, C.white, 0, 1.45, 0);
    }),
  },
  air: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      const [x, , z] = top("air");
      k.path([[x, 0.35, z], [x, LID_Y + 0.6, z], [x + 0.4, LID_Y + 1.0, z + 0.3], [2.6, 1.2, 1.4], [3.0, 0.75, 1.4]], 0.04, TUBE, 5);
      k.cyl(0.18, 0.28, "#8c8a85", x, 0.2, z, "y", 6);
      k.box(1.1, 0.7, 0.8, C.white, 3.2, 0.35, 1.4);
      k.path([[3.75, 0.3, 1.4], [4.3, 0.05, 1.6], [4.8, 0.05, 2.2]], 0.03, C.char, 4);
      k.box(0.3, 0.4, 0.25, C.white, 4.9, 0.2, 2.3);
    }),
  },
  probe: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      const [x, , z] = top("probe");
      k.cyl(0.07, 3.8, C.steel, x, 3.1, z, "y", 6);
      k.cyl(0.09, 0.2, C.char, x, LID_Y + 0.95, z, "y", 6);
    }),
  },
  feed: {
    from: [-0.8, 0, 0],
    build: () => make((k) => {
      const [x, , z] = top("feed");
      const pk = k.sub(-2.6, 0.4, -1.3, 0, Math.PI / 2, 0);
      pump(pk);
      k.path([[x, 3.4, z], [x, LID_Y + 0.6, z], [-1.2, 4.6, -1.2], [-2.3, 1.2, -1.3], [-2.2, 0.45, -1.3]], 0.04, TUBE, 5);
      k.glass(k.cyl(0.5, 1.6, C.glass, -3.6, 0.8, 0.2, "y", 10), 0.35);
      k.cyl(0.3, 0.3, C.white, -3.6, 1.75, 0.2, "y", 8);
      k.path([[-3.6, 1.9, 0.2], [-3.4, 2.3, -0.4], [-3.0, 1.0, -1.3], [-2.95, 0.45, -1.3]], 0.04, TUBE, 5);
    }),
  },
  seal: {
    noArrow: true,
    build: () => make((k) => {
      for (const h of ["motor", "air", "probe", "feed"]) {
        const [x, y, z] = top(h);
        k.cyl(0.2, 0.08, C.white, x, y + 0.02, z, "y", 8);
      }
      k.sphere(0.16, "#f4f1e8", ...top("vent", LID_Y + 0.2), 6);
    }),
  },
  brain: {
    from: [0, 0.7, 0],
    build: () => make((k) => {
      k.box(2.4, 0.9, 1.2, C.char, 0, 0.45, 2.6);
      k.box(0.9, 0.45, 0.02, "#0c1410", -0.4, 0.5, 3.21);
      k.box(0.5, 0.08, 0.02, "#9ce6a0", -0.45, 0.58, 3.22);
      k.box(0.3, 0.06, 0.02, "#9ce6a0", -0.55, 0.42, 3.22);
      k.box(0.12, 0.12, 0.04, C.white, 0.7, 0.5, 3.22);
      k.box(0.9, 0.35, 0.6, C.dark, 2.2, 0.18, 3.3);
      k.path([[1.75, 0.2, 3.3], [1.3, 0.2, 3.0]], 0.035, C.char, 4);
    }),
  },
  wires: {
    noArrow: true,
    build: () => make((k) => {
      const W = "#c8693a";
      const [px, , pz] = top("probe");
      k.path([[px, LID_Y + 1.05, pz], [px - 0.3, LID_Y + 1.4, pz + 0.6], [-1.2, 1.5, 2.0], [-0.9, 0.95, 2.3]], 0.03, C.char, 4);
      k.path([[0.08, LID_Y + 1.05, 0], [0.3, LID_Y + 1.5, 0.8], [0.6, 2.0, 2.1], [0.4, 0.95, 2.35]], 0.03, W, 4);
      k.path([[-2.6, 0.85, -1.3], [-2.0, 0.8, 1.2], [-1.25, 0.6, 2.3]], 0.03, W, 4);
    }),
  },
  leds: {
    from: [0, 0.6, 0],
    build: () => make((k) => {
      for (const y of [1.1, 2.6]) {
        k.cyl(1.45, 0.1, C.white, 0, y, 0, "y", 14);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          k.box(0.12, 0.07, 0.04, "#fff7c0", Math.sin(a) * 1.48, y, Math.cos(a) * 1.48, [0, a, 0]);
        }
      }
      k.path([[0, 1.1, 1.45], [0.3, 0.6, 1.8], [0.6, 0.9, 2.0]], 0.025, C.char, 4);
    }),
  },
  medium: {
    from: [0, 0.8, 0],
    build: () => make((k) => k.glass(k.cyl(1.32, 2.7, "#c9b56a", 0, 1.4, 0, "y", 14), 0.55)),
  },
  jug: {
    temp: true,
    from: [0.6, 0, 0],
    build: () => make((k) => {
      const j = k.sub(2.3, 5.2, -0.4, 0, 0, 0.9);
      j.glass(j.cyl(0.6, 1.3, C.glass, 0, 0, 0, "y", 10, 0.66), 0.4);
      j.box(0.1, 0.8, 0.2, C.glass, 0.72, 0, 0);
    }),
  },
  bubbles: {
    noArrow: true,
    build: () => make((k) => {
      const [x, , z] = top("air");
      for (let i = 0; i < 7; i++) k.sphere(0.09 + (i % 3) * 0.03, C.white, x + Math.sin(i * 1.9) * 0.15, 0.5 + i * 0.36, z + Math.cos(i * 2.3) * 0.12, 4);
    }),
  },
};

export default {
  id: "bioreactor",
  level: "intermediate",
  pieces,
  parts: [
    { key: "jar", icon: () => make((k) => { jar(k); k.cyl(1.3, 0.25, C.steel, 0, LID_Y, 0, "y", 14); }) },
    { key: "motor", icon: () => make((k) => {
      k.cyl(0.32, 0.7, C.light, 0, 0, 0, "y", 10);
      k.cyl(0.04, 0.8, C.steel, 0, -0.7, 0, "y", 5);
      k.box(0.9, 0.5, 0.05, C.white, 0, -1.2, 0);
    }) },
    { key: "air", icon: () => make((k) => {
      k.box(1.1, 0.7, 0.8, C.white, 0, 0, 0);
      k.path([[-0.55, 0.1, 0], [-1.0, 0.5, 0], [-1.3, 0.0, 0]], 0.04, TUBE, 5);
      k.cyl(0.18, 0.28, "#8c8a85", -1.3, -0.15, 0, "y", 6);
    }) },
    { key: "probe", buy: true, icon: () => make((k) => {
      k.cyl(0.07, 1.6, C.steel, 0, 0, 0, "y", 6);
      k.path([[0, 0.8, 0], [0.2, 1.2, 0], [0.7, 1.1, 0]], 0.03, C.char, 4);
    }) },
    { key: "brain", buy: true, icon: () => make((k) => {
      k.box(0.69, 0.03, 0.53, "#2f6f73", 0, 0, 0);
      k.box(0.5, 0.3, 0.03, "#0c1410", 0.1, 0.25, -0.2);
      k.box(0.45, 0.06, 0.4, "#8f3b32", -0.6, 0.0, 0.25);
    }) },
    { key: "pump", buy: true, icon: () => make((k) => pump(k)) },
    { key: "tube", buy: true, icon: () => make((k) => {
      k.path([[-0.6, 0, 0], [-0.2, 0.4, 0.1], [0.3, 0.0, -0.1], [0.6, 0.3, 0]], 0.06, TUBE, 5);
      k.box(0.9, 0.35, 0.6, C.dark, 0.1, -0.5, 0.4);
    }) },
    { key: "leds", icon: () => make((k) => {
      k.box(1.6, 0.03, 0.2, C.white, 0, 0, 0);
      for (let i = 0; i < 6; i++) k.box(0.12, 0.06, 0.12, "#fff7c0", -0.65 + i * 0.26, 0.03, 0);
    }) },
  ],
  tools: [
    { key: "drill", icon: TOOLS.stepDrill },
    { key: "sealant", icon: TOOLS.sealant },
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "jug", icon: TOOLS.jug },
    { key: "gloves", icon: TOOLS.gloves },
  ],
  extraIcons: {
    lid: () => pieces.lid.build(),
    paddle: () => make((k) => { k.box(0.9, 0.55, 0.05, C.white, 0, 0, 0); k.box(0.12, 0.9, 0.06, C.white, 0, 0.6, 0); }),
    glue: TOOLS.glueGun,
    jumpers: TOOLS.jumpers,
    supply: () => make((k) => { k.box(0.9, 0.35, 0.6, C.dark, 0, 0, 0); k.path([[-0.45, 0, 0], [-0.9, 0.1, 0.2]], 0.035, C.char, 4); }),
    cotton: () => make((k) => k.sphere(0.4, "#f4f1e8", 0, 0, 0, 6)),
  },
  overview: 6,
  steps: [
    { add: ["jar"], parts: [["jar", 1], ["gloves", 1]], tip: true },
    { add: ["lid"], parts: [["lid", 1], ["drill", 1]], tip: true, warn: true },
    { add: ["motor"], parts: [["motor", 1], ["glue", 1]], tip: true },
    { add: ["paddle"], parts: [["paddle", 1], ["glue", 1]], tip: true },
    { add: ["air"], parts: [["air", 1], ["scissors", 1]], tip: true, warn: true },
    { add: ["probe"], parts: [["probe", 1]] },
    { add: ["feed"], parts: [["pump", 1], ["tube", 1]], tip: true },
    { add: ["seal"], parts: [["sealant", 1], ["cotton", 1]], tip: true, warn: true },
    { add: ["brain"], parts: [["brain", 1], ["supply", 1]], tip: true },
    { add: ["wires"], parts: [["jumpers", 1], ["iron", 1]], tip: true, warn: true },
    { add: ["leds"], parts: [["leds", 1]], tip: true },
    { add: ["medium", "jug"], parts: [["jug", 1], ["gloves", 1]], tip: true, warn: true },
    { add: ["bubbles"], parts: [["air", 1], ["motor", 1]], tip: true },
  ],
  tests: 4,
};
