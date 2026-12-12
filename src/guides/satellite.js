// Scrap Build Guide: a CanSat. 1 unit = 1 cm here (it is small). Inside a see-through can stand a
// stripboard with an Arduino Nano, a BMP280 sensor and an MPU-6050 orientation sensor, a radio module with a straight wire antenna
// out through the lid, and a 9 V battery, padded with foam. A plastic-bag parachute hangs above, and
// the ground station (a second Arduino with the other radio, and a laptop) sits beside it.
// Words are in text/en.json under game.satellite.tut.* and game.satellite.guide.*.
import { C, make } from "./kit.js";
import { TOOLS } from "./tools.js";

const CAN = "#c8c0b2";
const BOARD = "#c8a060";
const NANO = "#2f5fa0";
const SENSOR = "#7a3aa0";
const RADIO = "#2f7a4a";
const BATT = "#d0503a";
const FOAM = "#e0d060";
const BAG = "#e6e0d2";
const WIRE = "#d04040";
const GYRO = "#3a50a0";

const H = 12; // can height
const R = 3.3; // can radius

const pieces = {
  brain: {
    from: [0, 12, 0],
    build: () => make((k) => {
      k.box(4.4, 6.5, 0.2, BOARD, 0, 5.2, 0);
      k.box(1.8, 4.3, 0.3, NANO, -0.9, 5.4, 0.25);
      k.box(0.7, 0.5, 0.4, C.steel, -0.9, 7.4, 0.3);
      k.box(1.2, 1.2, 0.25, SENSOR, 1.3, 7.2, 0.25);
      k.box(0.4, 0.4, 0.2, C.steel, 1.3, 7.2, 0.45);
      k.path([[0.0, 6.0, 0.35], [0.6, 6.6, 0.35], [0.8, 7.0, 0.35]], 0.08, WIRE, 4);
      k.path([[0.0, 5.6, 0.35], [0.9, 6.2, 0.35], [1.0, 6.7, 0.35]], 0.08, "#3040c0", 4);
    }),
  },
  gyro: {
    from: [-9, 0, 6],
    build: () => make((k) => {
      k.box(1.5, 1.1, 0.25, GYRO, -0.9, 2.65, 0.25);
      k.box(0.5, 0.5, 0.35, C.char, -0.9, 2.65, 0.35);
      k.path([[-0.3, 3.1, 0.35], [0.2, 4.6, 0.4], [0.6, 6.4, 0.4], [0.9, 6.8, 0.35]], 0.08, "#e0b040", 4);
    }),
  },
  radio: {
    from: [9, 6, 0],
    build: () => make((k) => {
      k.box(1.6, 2.8, 0.3, RADIO, 1.2, 3.6, 0.25);
      k.box(0.5, 0.5, 0.4, C.steel, 1.2, 5.0, 0.3);
      k.path([[-0.2, 4.0, 0.35], [0.3, 3.8, 0.35], [0.5, 3.6, 0.35]], 0.08, "#e0b040", 4);
    }),
  },
  power: {
    from: [0, -9, 6],
    build: () => make((k) => {
      k.box(2.6, 4.8, 1.7, BATT, 0, 2.6, -1.4);
      k.box(1.6, 0.4, 1.2, C.char, 0, 5.2, -1.4);
      k.path([[-0.4, 5.4, -1.4], [-1.2, 6.1, -1.1]], 0.1, WIRE, 4);
      k.path([[-1.6, 6.5, -0.65], [-1.4, 6.4, 0.0], [-1.0, 6.2, 0.2]], 0.1, WIRE, 4);
      k.path([[0.4, 5.4, -1.4], [0.5, 6.1, -0.6], [0.2, 6.3, 0.2]], 0.1, C.rubber, 4);
      // The power switch on the red wire: the satellite's own on/off, flicked just before launch.
      k.box(0.9, 0.6, 0.7, C.char, -1.6, 6.4, -1.0);
      k.cyl(0.08, 0.5, C.steel, -1.6, 6.9, -1.0, "y", 4);
    }),
  },
  can: {
    from: [0, 15, 0],
    build: () => make((k) => {
      k.glass(k.cyl(R, H, CAN, 0, H / 2 + 0.2, 0, "y", 14), 0.28);
      k.cyl(R, 0.4, CAN, 0, 0.2, 0, "y", 14);
      k.cyl(R + 0.05, 0.4, CAN, 0, H + 0.4, 0, "y", 14);
      // Foam padding round the boards.
      k.box(1.0, 8, 3.8, FOAM, -2.6, 4.6, 0);
      k.box(1.0, 8, 3.8, FOAM, 2.6, 4.6, 0);
    }),
  },
  antenna: {
    from: [0, 9, 0],
    build: () => make((k) => {
      k.path([[1.2, 5.1, 0.3], [1.2, 8.5, 0.5], [1.2, H + 0.6, 0.5], [1.2, H + 0.6 + 17, 0.5]], 0.08, C.steel, 4);
    }),
  },
  chute: {
    from: [0, 18, 0],
    build: () => make((k) => {
      const top = H + 22;
      const d = k.sphere(11, BAG, 0, top - 4, 0, 10, true);
      d.scale.y = 0.45;
      k.glass(d, 0.85);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.rod([Math.cos(a) * 10.6, top - 4, Math.sin(a) * 10.6], [Math.cos(a) * 1.5, H + 0.6, Math.sin(a) * 1.5], 0.06, C.white, 3);
      }
      k.cyl(0.4, 0.8, C.char, 0, H + 1.0, 0, "x", 6);
    }),
  },
  ground: {
    from: [18, 0, 0],
    build: () => make((k) => {
      const g = k.sub(14, 0, 4, 0, -0.5, 0);
      g.box(12, 0.5, 8, C.char, 0, 0.25, 0);
      g.box(10.5, 0.1, 6, C.dark, 0, 0.55, 0.3);
      g.box(12, 8, 0.4, C.char, 0, 4.4, -4, [-0.25, 0, 0]);
      g.box(10.5, 6.5, 0.1, "#1d3a2a", 0, 4.5, -3.7, [-0.25, 0, 0]);
      // A little line graph on the screen: the falling pressure.
      for (let i = 0; i < 6; i++) g.box(1.4, 0.3, 0.1, "#39FF14", -3.5 + i * 1.4, 2.6 + i * 0.6, -3.5, [-0.25, 0, 0.35]);
      g.box(4.4, 0.3, 1.8, NANO, 9, 0.2, 0);
      g.box(1.6, 0.3, 2.6, RADIO, 12, 0.2, 0);
      g.cyl(0.08, 17, C.steel, 12, 8.6, 0, "y", 4);
      g.path([[7, 0.3, 0], [6.5, 0.3, 0.5], [6, 0.4, 0.8]], 0.15, C.rubber, 4);
    }),
  },
};

export default {
  id: "satellite",
  level: "advanced",
  pieces,
  parts: [
    { key: "can", icon: () => make((k) => { k.cyl(0.4, 1.1, CAN, 0, 0, 0, "y", 10); k.cyl(0.41, 0.08, C.steel, 0, 0.56, 0, "y", 10); }) },
    { key: "nano", buy: true, icon: () => make((k) => { k.box(0.5, 1.4, 0.08, NANO, 0, 0, 0); k.box(0.25, 0.18, 0.12, C.steel, 0, 0.65, 0.05); }) },
    { key: "sensor", buy: true, icon: () => make((k) => { k.box(0.7, 0.7, 0.08, SENSOR, 0, 0, 0); k.box(0.2, 0.2, 0.08, C.steel, 0, 0, 0.06); }) },
    { key: "radio", buy: true, icon: () => make((k) => { k.box(0.5, 0.9, 0.08, RADIO, -0.4, 0, 0); k.box(0.5, 0.9, 0.08, RADIO, 0.4, 0, 0); k.cyl(0.02, 0.6, C.steel, -0.4, 0.75, 0, "y", 4); k.cyl(0.02, 0.6, C.steel, 0.4, 0.75, 0, "y", 4); }) },
    { key: "battery", icon: () => make((k) => { k.box(0.6, 1.0, 0.35, BATT, 0, 0, 0); k.box(0.36, 0.1, 0.25, C.char, 0, 0.55, 0); }) },
    { key: "wires", icon: () => make((k) => { k.box(1.2, 0.05, 0.8, BOARD, 0, -0.3, 0); k.path([[-0.6, 0, 0], [0, 0.4, 0], [0.6, 0.1, 0]], 0.04, WIRE, 4); k.path([[-0.6, 0.1, 0.2], [0, 0.6, 0.2], [0.6, 0.2, 0.2]], 0.04, "#3040c0", 4); }) },
    { key: "chute", icon: () => make((k) => { const d = k.sphere(0.8, BAG, 0, 0.2, 0, 8, true); d.scale.y = 0.5; for (const x of [-0.7, 0.7]) k.rod([x, 0.2, 0], [0, -0.6, 0], 0.02, C.white, 3); }) },
    { key: "ground", icon: TOOLS.computer },
    { key: "gyro", buy: true, icon: () => make((k) => { k.box(0.8, 0.6, 0.08, GYRO, 0, 0, 0); k.box(0.25, 0.25, 0.08, C.char, 0, 0, 0.06); }) },
    { key: "switch", icon: () => make((k) => { k.box(0.5, 0.25, 0.35, C.char, 0, 0, 0); k.cyl(0.04, 0.35, C.steel, 0.08, 0.28, 0, "y", 4); k.path([[-0.25, 0, 0], [-0.6, -0.2, 0.2], [-0.8, 0, 0.4]], 0.03, WIRE, 4); }) },
  ],
  tools: [
    { key: "iron", icon: TOOLS.solderingIron },
    { key: "meter", icon: TOOLS.multimeter },
    { key: "scissors", icon: TOOLS.scissors },
    { key: "glue", icon: TOOLS.glueGun },
    { key: "tape", icon: TOOLS.tape },
    { key: "computer", icon: TOOLS.computer },
  ],
  overview: 6,
  steps: [
    { add: ["brain"], parts: [["nano", 1], ["sensor", 1], ["wires", 4], ["computer", 1]], tip: true },
    { add: ["gyro"], parts: [["gyro", 1], ["wires", 4], ["computer", 1]], tip: true },
    { add: ["radio"], parts: [["radio", 1], ["wires", 4]], tip: true },
    { add: ["ground"], parts: [["ground", 1], ["radio", 1], ["computer", 1]], tip: true },
    { add: [], parts: [["wires", 1], ["iron", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["power"], parts: [["battery", 1], ["switch", 1], ["iron", 1], ["meter", 1]], tip: true, warn: true },
    { add: ["can"], parts: [["can", 1], ["scissors", 1], ["tape", 1], ["glue", 1]], tip: true, warn: true },
    { add: ["antenna"], parts: [["wires", 1], ["scissors", 1]], tip: true },
    { add: ["chute"], parts: [["chute", 1], ["scissors", 1], ["tape", 1]], tip: true, warn: true },
  ],
  tests: 4,
};
