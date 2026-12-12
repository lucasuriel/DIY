// Scrap Build Guide: the e-waste 3D printer built from three DVD-drive sleds.
// Units are about 10 cm. Words are in text/en.json under game.printer.tut.* and game.printer.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

// A DVD sled in its own frame: travels along local x, plate faces local +y.
function sled(k, carriage = 0) {
  k.box(1.2, 0.04, 0.62, C.steel, 0, 0, 0);
  k.cyl(0.025, 1.12, C.white, 0, 0.07, 0.22, "x", 6);
  k.cyl(0.025, 1.12, C.white, 0, 0.07, -0.22, "x", 6);
  k.cyl(0.018, 0.9, C.dark, 0.05, 0.07, 0.06, "x", 6);
  k.box(0.03, 0.2, 0.24, C.steel, -0.5, 0.1, 0.06);
  k.cyl(0.13, 0.14, C.dark, -0.59, 0.12, 0.06, "x", 8);
  k.box(0.26, 0.1, 0.56, C.char, carriage, 0.13, 0);
  k.box(0.14, 0.01, 0.1, C.white, -0.66, 0.03, 0.22);
}
function microswitch(k) {
  k.box(0.16, 0.09, 0.07, C.char, 0, 0, 0);
  k.box(0.14, 0.012, 0.04, C.white, 0.02, 0.06, 0, [0, 0, 0.15]);
  for (const x of [-0.05, 0, 0.05]) k.box(0.015, 0.05, 0.015, C.steel, x, -0.07, 0);
}
function spool(k, x, y, z) {
  k.cyl(0.5, 0.04, C.dark, x - 0.17, y, z, "x", 12);
  k.cyl(0.5, 0.04, C.dark, x + 0.17, y, z, "x", 12);
  k.cyl(0.42, 0.3, C.white, x, y, z, "x", 12);
  k.cyl(0.1, 0.42, C.char, x, y, z, "x", 6);
}

const NOZZLE = [0, 1.0, -0.72];

const pieces = {
  // Step 1 only: an opened DVD drive with its sled lifted out.
  drive: {
    temp: true,
    noArrow: true,
    context: true,
    build: () => make((k) => {
      k.box(1.5, 0.3, 1.6, C.char, 0, 0.15, 0);
      k.box(1.3, 0.04, 1.4, C.dark, 0, 0.3, 0);
      k.box(1.5, 0.03, 1.6, C.char, -1.75, 0.015, 0.1, [0, 0.2, 0]);
      k.box(1.4, 0.06, 0.25, C.dark, 0, 0.12, 0.92);
    }),
  },
  driveSled: {
    temp: true,
    from: [0, -0.5, 0],
    build: () => make((k) => sled(k.frame([0, 0.75, 0], [1, 0, 0], [0, 1, 0]), 0.1)),
  },
  base: {
    from: [0, -0.7, 0],
    build: () => make((k) => k.box(3.4, 0.12, 2.8, C.wood, 0, 0.06, -0.1)),
  },
  upright: {
    from: [0, 1.0, 0],
    build: () => make((k) => k.box(3.4, 2.6, 0.12, C.wood, 0, 1.42, -1.34)),
  },
  sledY: {
    from: [0, 0.9, 0],
    build: () => make((k) => sled(k.frame([0, 0.14, -0.5], [0, 0, 1], [0, 1, 0]), 0)),
  },
  bed: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const [x, z] of [[-0.12, -0.62], [0.12, -0.62], [-0.12, -0.38], [0.12, -0.38]]) k.cyl(0.04, 0.1, C.white, x, 0.36, z, "y", 6);
      k.box(1.1, 0.05, 1.1, C.light, 0, 0.42, -0.5);
    }),
  },
  sledZ: {
    from: [0, 0, 1.0],
    build: () => make((k) => sled(k.frame([-0.95, 1.35, -1.26], [0, 1, 0], [0, 0, 1]), 0.2)),
  },
  sledX: {
    from: [0, 0, 1.0],
    build: () => make((k) => {
      k.box(0.45, 0.35, 0.06, C.char, -0.82, 1.55, -1.09);
      sled(k.frame([-0.05, 1.55, -1.05], [1, 0, 0], [0, 0, 1]), 0.05);
    }),
  },
  hotend: {
    from: [0, 0, 0.9],
    build: () => make((k) => {
      k.box(0.3, 0.34, 0.04, C.char, 0, 1.55, -0.85);
      k.cyl(0.08, 0.32, C.steel, 0, 1.3, -0.72, "y", 8);
      for (const y of [1.2, 1.29, 1.38]) k.cyl(0.11, 0.03, C.steel, 0, y, -0.72, "y", 8);
      k.box(0.24, 0.24, 0.06, C.dark, 0, 1.3, -0.57);
      k.box(0.2, 0.02, 0.02, C.light, 0, 1.3, -0.535, [0, 0, 0.7]);
      k.box(0.2, 0.02, 0.02, C.light, 0, 1.3, -0.535, [0, 0, -0.7]);
      k.box(0.2, 0.1, 0.15, C.light, 0.02, 1.1, -0.72);
      k.cone(0.05, 0.1, C.brass, NOZZLE[0], 1.0, NOZZLE[2], "-y", 6);
    }),
  },
  extruder: {
    from: [0, 0.9, 0],
    build: () => make((k) => {
      k.box(0.5, 0.06, 0.5, C.steel, 1.1, 2.75, -1.25);
      k.box(0.42, 0.42, 0.42, C.dark, 1.1, 2.99, -1.25);
      k.box(0.12, 0.3, 0.24, C.light, 1.36, 3.0, -1.1);
      k.cyl(0.05, 0.1, C.brass, 1.1, 2.9, -1.0, "z", 6);
      k.path([[1.1, 2.9, -0.95], [0.9, 2.6, -0.62], [0.4, 2.0, -0.6], [0, 1.6, -0.72], [0, 1.46, -0.72]], 0.03, C.white, 5);
    }),
  },
  board: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      for (const [x, z] of [[0.75, 0.6], [1.55, 0.6], [0.75, 1.0], [1.55, 1.0]]) k.cyl(0.03, 0.1, C.steel, x, 0.17, z, "y", 4);
      k.box(0.95, 0.04, 0.5, C.char, 1.15, 0.22, 0.8);
      k.box(0.95, 0.05, 0.5, C.dark, 1.15, 0.33, 0.8);
      for (let i = 0; i < 4; i++) {
        k.box(0.13, 0.06, 0.15, C.light, 0.8 + i * 0.22, 0.39, 0.72);
        k.box(0.08, 0.05, 0.08, C.steel, 0.8 + i * 0.22, 0.44, 0.72);
      }
      k.box(0.22, 0.1, 0.1, C.white, 1.5, 0.4, 0.98);
    }),
  },
  wires: {
    noArrow: true,
    build: () => make((k) => {
      const W = C.warm;
      k.path([[0.05, 0.26, -1.08], [0.7, 0.2, -0.95], [0.85, 0.2, 0.45], [0.8, 0.38, 0.62]], 0.022, W, 4);
      k.path([[-0.89, 0.77, -1.14], [-0.95, 0.2, -0.95], [0.6, 0.2, 0.45], [1.02, 0.38, 0.62]], 0.022, W, 4);
      k.path([[-0.65, 1.49, -0.93], [-1.25, 1.3, -1.15], [-1.25, 0.2, -0.95], [0.5, 0.2, 0.5], [1.24, 0.38, 0.62]], 0.022, W, 4);
      k.path([[1.1, 2.8, -1.05], [1.55, 2.5, -1.2], [1.55, 0.2, -0.9], [1.46, 0.38, 0.62]], 0.022, W, 4);
    }),
  },
  switches: {
    from: [0, 0.5, 0],
    build: () => make((k) => {
      microswitch(k.sub(0.3, 0.2, 0.05));
      microswitch(k.sub(-0.78, 2.05, -1.18, 0, 0, Math.PI / 2));
      microswitch(k.sub(0.62, 1.7, -0.95));
    }),
  },
  psu: {
    from: [0.9, 0, 0],
    build: () => make((k) => {
      k.box(1.2, 0.62, 0.95, C.steel, 2.45, 0.31, 0.1);
      k.cyl(0.22, 0.02, C.dark, 2.45, 0.31, 0.58, "z", 8);
      k.box(0.3, 0.03, 0.03, C.char, 2.45, 0.31, 0.6, [0, 0, 0.8]);
      k.box(0.3, 0.03, 0.03, C.char, 2.45, 0.31, 0.6, [0, 0, -0.8]);
      k.path([[1.85, 0.2, 0.4], [1.7, 0.2, 0.95], [1.58, 0.4, 0.98]], 0.03, C.char, 4);
    }),
  },
  computer: {
    temp: true,
    from: [-0.8, 0, 0],
    build: () => make((k) => {
      k.box(1.1, 0.05, 0.75, C.char, -2.4, 0.03, 0.75);
      k.box(1.1, 0.72, 0.04, C.char, -2.4, 0.4, 0.36, [-0.25, 0, 0]);
      k.box(0.98, 0.6, 0.01, C.warm, -2.4, 0.4, 0.39, [-0.25, 0, 0]);
      k.path([[-1.85, 0.05, 0.75], [-0.5, 0.05, 1.3], [0.62, 0.2, 1.0], [0.68, 0.24, 0.9]], 0.025, C.dark, 4);
    }),
  },
  spool: {
    from: [0, 0.8, 0],
    build: () => make((k) => {
      k.box(0.1, 0.62, 0.1, C.steel, 2.45, 0.93, -0.15);
      spool(k, 2.45, 1.3, -0.15);
      k.path([[2.45, 1.72, -0.15], [1.9, 2.6, -0.8], [1.36, 3.12, -1.12]], 0.015, C.white, 4);
    }),
  },
  cube: {
    temp: true,
    final: true,
    noArrow: true,
    build: () => make((k) => k.box(0.22, 0.22, 0.22, C.white, NOZZLE[0], 0.56, NOZZLE[2] + 0.02)),
  },
};

export default {
  id: "printer",
  level: "advanced",
  pieces,
  // Page 1 lists, in the order of game.printer.tut.part.N and tut.tool.N.
  parts: [
    { key: "dvd", icon: () => make((k) => {
      k.box(1.5, 0.3, 1.6, C.char, 0, 0.15, 0);
      k.box(1.4, 0.06, 0.25, C.dark, 0, 0.15, 0.85);
      k.cyl(0.03, 0.04, C.white, 0.55, 0.15, 0.82, "z", 4);
    }) },
    { key: "brain", buy: true, icon: () => pieces.board.build() },
    { key: "head", buy: true, icon: () => pieces.hotend.build() },
    { key: "psu", icon: () => pieces.psu.build() },
    { key: "wood", icon: () => make((k) => {
      k.box(1.6, 0.12, 1.2, C.wood, 0, 0, 0);
      k.box(1.6, 0.12, 1.2, C.wood, 0.15, 0.16, 0.1, [0, 0.2, 0]);
    }) },
    { key: "bed", icon: () => make((k) => k.box(1.1, 0.05, 1.1, C.light, 0, 0, 0)) },
    { key: "switch", icon: () => make((k) => microswitch(k)) },
    { key: "pla", buy: true, icon: () => make((k) => spool(k, 0, 0, 0)) },
  ],
  tools: [
    { key: "screwdriver", icon: TOOLS.screwdriver },
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "drill", icon: TOOLS.drill },
    { key: "square", icon: TOOLS.square },
    { key: "pc", icon: TOOLS.computer },
  ],
  extraIcons: {
    sled: () => make((k) => sled(k, 0.1)),
    extruder: () => pieces.extruder.build(),
    glue: TOOLS.glueGun,
  },
  overview: 6,
  // One action per step. parts: [icon key, count]; tip / warn: has a Ziji tip / a warning.
  steps: [
    { add: ["drive", "driveSled"], parts: [["dvd", 3], ["screwdriver", 1]], tip: true, warn: true },
    { add: ["base", "upright"], parts: [["wood", 2], ["drill", 1], ["glue", 1]], tip: true },
    { add: ["sledY"], parts: [["sled", 1], ["screwdriver", 1]] },
    { add: ["bed"], parts: [["bed", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["sledZ"], parts: [["sled", 1], ["square", 1]], tip: true },
    { add: ["sledX"], parts: [["sled", 1], ["screwdriver", 1]] },
    { add: ["hotend"], parts: [["head", 1]], tip: true },
    { add: ["extruder"], parts: [["extruder", 1]], tip: true },
    { add: ["board"], parts: [["brain", 1]], tip: true },
    { add: ["wires"], parts: [["iron", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["switches"], parts: [["switch", 3], ["iron", 1]], warn: true },
    { add: ["psu"], parts: [["psu", 1]], tip: true, warn: true },
    { add: ["computer"], parts: [["pc", 1]], tip: true },
    { add: ["spool", "cube"], parts: [["pla", 1]], warn: true },
  ],
  tests: 4,
};
