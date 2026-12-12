// REFRIGERATOR: a kitchen fridge with its side cut away, facing +x (door at +x, back at -x) so
// from the front of the pedestal you see it side on: the cold box, and the whole refrigerant loop
// round the outside. Built in its real order: the cabinet with its foam walls, the shelves and
// food, the evaporator (the cold plate inside), the compressor (the black dome at the back), the
// condenser (the black grille on the back), the capillary tube (the thin expansion line), the
// thermostat and the door. Units are metres; +z is the front of the pedestal.
// How It Works (24 s loop): the compressor squeezes the refrigerant gas so it gets hot (red). It
// flows up the condenser on the back, gives its heat to the kitchen (red arrows rising) and turns
// to liquid (orange). The liquid squeezes through the thin capillary tube; on the other side the
// pressure drops, it boils at about -20 °C and turns cold (blue). In the evaporator it soaks heat
// out of the food (blue arrows flowing in) and boils to gas, and goes back to the compressor. The
// thermostat clicks the compressor on and off: it runs 3 to 21 s and rests the rest.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";

const DUR = 24;
const X0 = -0.35; // back of the cabinet
const X1 = 0.35; // front
const Z0 = -0.38;
const Z1 = 0.38; // the cut-away side, facing the viewer
const H = 1.8;
const ON = (t) => onBetween(t, 3, 21, 0.8);

export function buildFridge() {
  const scene = new THREE.Group();
  const root = node("fridge", scene);
  const M = {
    shell: mat("#E6E0D2", { noise: 3 }),
    foam: mat("#e8d890", { noise: 6 }),
    liner: mat("#f2f0e6", { noise: 2 }),
    glass: mat("#cfe0e8", { plain: true, glass: 0.3 }),
    dark: mat("#2b2b35", { noise: 3 }),
    black: mat("#1c1c22", { noise: 2 }),
    copper: mat("#b0703a", { noise: 3 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    frost: mat("#cfe8f4", { noise: 3 }),
    milk: mat("#f2f0e6", { noise: 2 }),
    red: mat("#c8402e", { noise: 3 }),
    green: mat("#5ab05a", { noise: 3 }),
    yellow: mat("#e0b040", { noise: 3 }),
    orange: mat("#d07a30", { noise: 3 }),
    floor: mat("#8B7B66", { noise: 6 }),
    hot: mat("#ff5a3a", { plain: true, glow: "#ff3a1a" }),
    warm: mat("#ffa040", { plain: true, glow: "#ff8a20" }),
    cold: mat("#6ad0ff", { plain: true, glow: "#3ab0ff" }),
    heatOut: mat("#ff7a4a", { plain: true, glow: "#ff5a2a", glass: 0.7 }),
    heatIn: mat("#8ad8ff", { plain: true, glow: "#4ab8ff", glass: 0.7 }),
    lamp: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. CABINET: a steel box with thick foam walls (the foam stops heat leaking back in). The side
  // facing you is cut away to show the inside; a strip of the cut shows the foam's thickness.
  const cb = node("cabinet", root);
  span(cb, [X0 - 0.7, -0.02, Z0 - 0.3], [X1 + 0.75, 0.0, Z1 + 0.3], M.floor); // kitchen floor
  span(cb, [X0, 0.05, Z0], [X1, 0.1, Z1], M.shell); // bottom
  span(cb, [X0, H - 0.05, Z0], [X1, H, Z1], M.shell); // top
  span(cb, [X0, 0.4, Z0], [X0 + 0.05, H, Z1], M.shell); // back, above the machine bay
  span(cb, [X0, 0.05, Z0], [X1, H, Z0 + 0.04], M.shell); // far side
  span(cb, [X0 + 0.05, 0.4, Z0 + 0.04], [X0 + 0.12, H - 0.05, Z1 - 0.02], M.foam); // foam, back
  span(cb, [X0 + 0.05, H - 0.12, Z0 + 0.04], [X1 - 0.02, H - 0.05, Z1 - 0.02], M.foam); // foam, top
  span(cb, [X0 + 0.05, 0.4, Z0 + 0.04], [X1 - 0.02, 0.47, Z1 - 0.02], M.foam); // foam, floor
  span(cb, [X0 + 0.12, 0.47, Z0 + 0.04], [X1 - 0.02, H - 0.12, Z0 + 0.1], M.liner); // liner
  span(cb, [X0 + 0.05, 0.05, Z1 - 0.02], [X1, H, Z1], M.glass); // the see-through side
  // Feet.
  for (const x of [X0 + 0.05, X1 - 0.05]) for (const z of [Z0 + 0.05, Z1 - 0.05]) cyl(cb, 0.03, 0.05, M.dark, x, 0.025, z, "y", 6);
  merge(cb);

  // 2. FOOD: two wire shelves with milk, a cheese, apples and a jar.
  const fd = node("food", root);
  for (const y of [0.85, 1.25]) {
    span(fd, [X0 + 0.13, y, Z0 + 0.1], [X1 - 0.04, y + 0.015, Z1 - 0.05], M.steel);
  }
  box(fd, 0.1, 0.25, 0.1, M.milk, 0.15, 0.6, -0.1);
  box(fd, 0.1, 0.03, 0.1, M.red, 0.15, 0.74, -0.1);
  box(fd, 0.14, 0.08, 0.1, M.yellow, 0.0, 0.9, 0.1);
  for (const [x, z] of [[0.18, 0.15], [0.12, 0.05], [0.22, 0.0]]) cyl(fd, 0.04, 0.07, M.green, x, 1.3, z, "y", 6);
  cyl(fd, 0.05, 0.12, M.orange, -0.05, 1.32, -0.12, "y", 8);
  cyl(fd, 0.05, 0.02, M.dark, -0.05, 1.39, -0.12, "y", 8);
  merge(fd);

  // 3. EVAPORATOR: a frosty plate with tubes in it at the top back of the cold box. The cold
  // refrigerant boils inside it and soaks heat out of the air.
  const ev = node("evaporator", root);
  span(ev, [X0 + 0.12, 1.4, Z0 + 0.12], [X0 + 0.15, 1.66, Z1 - 0.06], M.frost);
  for (let k = 0; k < 5; k++) pipe(ev, [[X0 + 0.16, 1.43 + k * 0.05, Z0 + 0.14], [X0 + 0.16, 1.43 + k * 0.05, Z1 - 0.08]], 0.012, M.copper, 4);
  merge(ev);

  // 4. COMPRESSOR: the black dome in the bay at the bottom back. A motor inside drives a piston
  // that squeezes the refrigerant gas, which makes it hot.
  const cp0 = node("compressor", root);
  const cp = node("comp_body", cp0);
  cyl(cp, 0.13, 0.2, M.black, X0 - 0.02, 0.22, 0, "y", 12);
  cyl(cp, 0.13, 0.06, M.black, X0 - 0.02, 0.35, 0, "y", 12, 0.07);
  span(cp, [X0 - 0.18, 0.08, -0.16], [X0 + 0.14, 0.11, 0.16], M.dark);
  box(cp, 0.08, 0.06, 0.06, M.dark, X0 - 0.02, 0.2, 0.15); // electrics box
  merge(cp);
  merge(cp0);

  // 5. CONDENSER: a black zig-zag tube on wires across the back. The hot gas flows up through it,
  // gives its heat to the kitchen air and turns to liquid.
  const cd = node("condenser", root);
  const CX = X0 - 0.09;
  const zig = [];
  for (let k = 0; k < 8; k++) {
    const y = 0.5 + k * 0.15;
    zig.push([CX, y, k % 2 ? Z1 - 0.08 : Z0 + 0.08]);
  }
  pipe(cd, zig, 0.014, M.black, 4);
  for (let z = Z0 + 0.06; z < Z1 - 0.04; z += 0.08) span(cd, [CX - 0.012, 0.48, z], [CX - 0.004, 1.58, z + 0.006], M.black);
  pipe(cd, [[X0 - 0.02, 0.38, -0.05], [CX, 0.42, Z1 - 0.08], zig[0]], 0.014, M.copper, 4); // hot gas up from the compressor
  merge(cd);

  // 6. CAPILLARY TUBE: a long, very thin copper tube from the condenser into the evaporator. It
  // holds the pressure back, so the liquid comes out the far end at low pressure and boils cold.
  // The suction line beside it carries the gas back down to the compressor.
  const ex = node("capillary", root);
  const capPts = [zig[7], [CX, 1.66, Z0 + 0.1], [X0 + 0.03, 1.72, Z0 + 0.1], [X0 + 0.14, 1.62, Z0 + 0.12]];
  pipe(ex, capPts, 0.006, M.copper, 4);
  const sucPts = [[X0 + 0.14, 1.42, Z1 - 0.08], [X0 + 0.02, 1.38, Z1 - 0.04], [X0 - 0.06, 1.0, Z1 - 0.03], [X0 - 0.06, 0.45, 0.05], [X0 - 0.02, 0.38, 0.05]];
  pipe(ex, sucPts, 0.016, M.copper, 4);
  merge(ex);

  // 7. THERMOSTAT: a dial inside with a sensor tube; it switches the compressor on when it's warm
  // inside and off when it's cold enough. A green lamp shows when the compressor runs.
  const th = node("thermostat", root);
  box(th, 0.06, 0.12, 0.1, M.liner, X1 - 0.08, 1.55, Z0 + 0.15);
  cyl(th, 0.035, 0.02, M.dark, X1 - 0.05, 1.56, Z0 + 0.15, "x", 10);
  pipe(th, [[X1 - 0.1, 1.5, Z0 + 0.15], [X0 + 0.2, 1.5, Z0 + 0.2]], 0.006, M.steel, 4);
  pipe(th, [[X1 - 0.1, 1.6, Z0 + 0.12], [X1 - 0.1, H - 0.02, Z0 + 0.06], [X0 - 0.1, H - 0.02, Z0 + 0.06], [X0 - 0.1, 0.25, 0.12]], 0.008, M.dark, 4);
  merge(th);

  // 8. DOOR: open wide on its hinge, with its own foam and a rubber seal (with magnets in it) that
  // keeps the cold in. Shelves in the door hold a bottle.
  const dr = node("door", root);
  const dg = new THREE.Group();
  dg.position.set(X1, 0, Z0);
  dg.rotation.y = -1.9;
  dr.add(dg);
  span(dg, [0, 0.08, 0], [0.06, H - 0.02, 0.76], M.shell);
  span(dg, [-0.04, 0.12, 0.03], [0, H - 0.06, 0.73], M.foam);
  span(dg, [-0.05, 0.12, 0.02], [-0.04, H - 0.06, 0.74], M.dark);
  for (const y of [0.6, 1.1]) span(dg, [-0.14, y, 0.06], [-0.04, y + 0.08, 0.7], M.liner);
  cyl(dg, 0.035, 0.22, M.green, -0.09, 0.79, 0.3, "y", 8);
  span(dg, [0.06, 1.0, 0.68], [0.09, 1.4, 0.72], M.steel); // handle
  merge(dg);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  const on = (n) => (t) => (ON(t) > 0.05 ? 1 : 0);

  // The compressor shakes a little while it runs, and the lamp shows it's on.
  tracks.push(track("comp_body", "position", DUR, (t) => [0, ON(t) > 0.05 ? 0.004 * Math.sin(t * 90) : 0, 0], 30));
  const lp = node("run_lamp", life, X1 - 0.03, 1.48, Z0 + 0.15);
  box(lp, 0.02, 0.025, 0.025, M.lamp);
  tracks.push(track("run_lamp", "scale", DUR, on(), 30));

  // The refrigerant round the loop: hot gas (red), liquid (orange), cold boiling mix (blue), and
  // cool gas back (blue-grey). Each stream only shows while the compressor runs.
  const flows = [
    ["rf_hot", [[X0 - 0.02, 0.38, -0.05], [CX, 0.42, Z1 - 0.08], ...zig.slice(0, 4)], 4, M.hot],
    ["rf_warm", [...zig.slice(3)], 3, M.warm],
    ["rf_cap", capPts, 2, M.warm],
    ["rf_cold", [[X0 + 0.16, 1.62, Z0 + 0.14], [X0 + 0.16, 1.62, Z1 - 0.08], [X0 + 0.16, 1.52, Z1 - 0.08], [X0 + 0.16, 1.52, Z0 + 0.14], [X0 + 0.16, 1.43, Z0 + 0.14], [X0 + 0.16, 1.43, Z1 - 0.08]], 4, M.cold],
    ["rf_back", sucPts, 3, M.cold],
  ];
  for (const [name, pts, n, m] of flows) {
    const g = node(name, life);
    tracks.push(...arrowStream(name, g, pts, n, 2, DUR, m, 0.06));
    tracks.push(track(name, "scale", DUR, on(), 30));
  }
  // Heat leaving the condenser into the kitchen (rising behind the fridge) and heat flowing out
  // of the food into the evaporator.
  const ho = node("heat_out", life);
  for (const z of [-0.2, 0.05, 0.25]) tracks.push(...arrowStream(`ho${Math.round(z * 100) + 50}`, ho, [[CX - 0.08, 0.7, z], [CX - 0.15, 1.3, z], [CX - 0.2, 1.9, z]], 2, 3, DUR, M.heatOut, 0.12));
  tracks.push(track("heat_out", "scale", DUR, on(), 30));
  const hi = node("heat_in", life);
  for (const [x, y, z] of [[0.15, 0.75, -0.1], [0.05, 1.0, 0.1], [0.15, 1.35, 0.1]]) tracks.push(...arrowStream(`hi${Math.round(y * 100)}`, hi, [[x, y, z], [X0 + 0.2, 1.55, z * 0.5]], 1, 3, DUR, M.heatIn, 0.1));
  tracks.push(track("heat_in", "scale", DUR, on(), 30));
  // Frost glows when it's cold inside.
  const fz = node("frost_glow", life, X0 + 0.135, 1.53, 0);
  box(fz, 0.04, 0.28, 0.7, M.heatIn);
  tracks.push(track("frost_glow", "scale", DUR, (t) => [1, 0.3 + 0.7 * ON(t), 1], 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const FRIDGE = {
  id: "fridge",
  world: "chem",
  build: buildFridge,
  clip: "how_it_works",
  available: true,
  display: 2.4,
  views: { explore: [0.5, 1.6, 2.8], how: [0.3, 1.5, 2.4], build: [4.5, 5.5, 7.0] },
  parts: ["cabinet", "food", "evaporator", "compressor", "condenser", "capillary", "thermostat", "door"],
  steps: [["cabinet"], ["compressor"], ["condenser"], ["evaporator"], ["capillary"], ["thermostat"], ["food"], ["door"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
};
