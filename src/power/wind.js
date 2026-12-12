// WIND TURBINE: built in its real order, one node per layer: the foundation, the tower (with a
// slot cut down its front to show the ladder and the power cable inside), the yaw drive that turns
// the head, the nacelle (its side cut away), the gearbox, the generator, the hub and the three
// blades, and the converter and transformer at the foot. Units are metres; +z is the front, the
// side the wind comes from.
// How It Works (24 s loop): white wind arrows blow into the rotor and it turns. Inside the nacelle
// the slow main shaft drives the gearbox, whose small output gear spins many times faster, and that
// spins the generator. Lime arrows run down the cable inside the tower to the converter and the
// transformer, and out to the grid. Halfway through the wind swings round; the vane on the roof
// feels it and the yaw motors turn the whole head to face the wind again.
import * as THREE from "three";
import { arrowStream, box, cyl, lathe, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";
import { TAU, cablePit, smooth } from "./pk.js";

const DUR = 24;
const TOP = 9.0; // tower top
const R0 = 0.55; // tower radius at the foot
const R1 = 0.32; // at the top
const HUBZ = 1.55; // hub centre (forward of the tower axis)
const HY = 0.8; // shaft height above the tower top
const BL = 4.0; // blade length
const OPEN = 0.9; // tower front slot, radians
const RF = 1.85; // nacelle roof height above the tower top
const ROTOR_TURNS = 5;
const GEAR = 8; // gearbox ratio (shown)
const rotorA = (t) => (ROTOR_TURNS * TAU * t) / DUR;
// The wind swings round at 10 s and back at 19 s; the head follows a second later.
const windDir = (t) => 0.55 * (smooth((t - 10) / 1.5) - smooth((t - 19) / 1.5));
const yaw = (t) => 0.55 * (smooth((t - 11.2) / 2.6) - smooth((t - 20.2) / 2.6));

export function buildWind() {
  const scene = new THREE.Group();
  const root = node("wind", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    tower: mat("#E6E0D2", { noise: 4, line: "#d0cabe", every: 8 }),
    inside: mat("#9a968c", { noise: 4 }),
    steel: mat("#6f7a80", { noise: 5 }),
    dark: mat("#2b2b35", { noise: 3 }),
    shell: mat("#d8d4ca", { noise: 4 }),
    gear: mat("#c9a227", { noise: 4 }),
    motor: mat("#c8693a", { noise: 3 }),
    gen: mat("#3d6a8a", { noise: 5 }),
    brake: mat("#a8402e", { noise: 3 }),
    blade: mat("#E6E0D2", { noise: 3 }),
    tip: mat("#c8402e", { noise: 3 }),
    cable: mat("#1c1c22", { plain: true }),
    trafo: mat("#5a7a5a", { noise: 5, line: "#4a6a4a", every: 4 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    wind: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.75 }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. FOUNDATION: a wide, deep concrete pad. The wind pushes the turbine with the force of a
  // heavy truck, high up, so the base has to be wide and heavy to stop it tipping over.
  const fd = node("foundation", root);
  cyl(fd, 1.9, 0.4, M.concrete, 0, 0.2, 0, "y", 8);
  cyl(fd, R0 + 0.12, 0.08, M.steel, 0, 0.44, 0, "y", 16); // anchor flange
  merge(fd);

  // 2. TOWER: a tall steel tube, wider at the bottom. Inside run a ladder and the power cable; a
  // slot is cut down the front here so you can see them.
  const tw = node("tower", root);
  lathe(tw, [[R0, 0.44], [R1, TOP]], M.tower, OPEN / 2, TAU - OPEN, 16, M.inside);
  for (const x of [-0.12, 0.12]) box(tw, 0.04, TOP - 0.6, 0.04, M.steel, x, (TOP + 0.6) / 2, -0.05);
  for (let y = 0.8; y < TOP - 0.2; y += 0.35) box(tw, 0.26, 0.03, 0.03, M.steel, 0, y, -0.05);
  pipe(tw, [[0.18, TOP, 0.05], [0.18, 0.5, 0.05]], 0.05, M.cable, 4);
  span(tw, [-0.25, 0.44, R0 - 0.1], [0.25, 1.6, R0 + 0.02], M.dark); // door
  merge(tw);

  // The head: every part up top turns together round the tower's axis (yaw).
  const head = (id) => node(id, root, 0, TOP, 0);

  // 3. YAW DRIVE: a big toothed ring on top of the tower and motors that walk round it, turning the
  // whole head to face the wind.
  const yw = head("yaw");
  cyl(yw, R1 + 0.12, 0.16, M.gear, 0, 0.08, 0, "y", 16);
  for (const x of [-0.45, 0.45]) {
    cyl(yw, 0.11, 0.42, M.motor, x, 0.45, -0.35, "y", 8);
    cyl(yw, 0.07, 0.12, M.gear, x, 0.2, -0.35, "y", 8);
  }
  merge(yw);

  // 4. NACELLE: the housing on top. A strong bedplate carries the main shaft on its bearing, the
  // brake and the controller; the roof carries the wind vane and wind-speed cups. The side facing
  // you is cut away.
  const nc = head("nacelle");
  span(nc, [-0.7, 0.12, -2.6], [0.7, 0.24, 1.0], M.steel); // bedplate
  span(nc, [-0.7, 0.24, -2.6], [-0.65, RF, 1.0], M.shell); // far side
  span(nc, [-0.7, RF - 0.05, -2.6], [0.7, RF, 1.0], M.shell); // roof
  span(nc, [-0.7, 0.24, -2.65], [0.7, RF, -2.6], M.shell); // back
  span(nc, [-0.7, 0.24, 0.95], [0.7, RF, 1.0], M.shell); // front
  for (const z of [-2.6, -0.8, 1.0]) span(nc, [0.65, 0.24, z - 0.05], [0.7, RF, z + 0.05], M.shell); // near-side frame
  span(nc, [0.65, 0.24, -2.6], [0.7, 0.36, 1.0], M.shell);
  span(nc, [-0.35, 0.24, 0.35], [0.35, HY - 0.05, 0.75], M.dark); // main bearing
  span(nc, [-0.6, 0.24, -2.5], [-0.2, 1.2, -2.0], M.dark); // controller
  box(nc, 0.02, 0.3, 0.3, M.screen, -0.19, 0.9, -2.25);
  box(nc, 0.02, 0.05, 0.05, M.led, -0.19, 0.6, -2.35);
  // Wind vane and cup anemometer on the roof: the controller reads them to aim and to start up.
  box(nc, 0.04, 0.5, 0.04, M.steel, -0.3, RF + 0.25, -2.3);
  box(nc, 0.04, 0.25, 0.45, M.dark, -0.3, RF + 0.5, -2.5);
  box(nc, 0.04, 0.5, 0.04, M.steel, 0.3, RF + 0.25, -2.3);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; cyl(nc, 0.06, 0.08, M.dark, 0.3 + Math.cos(a) * 0.18, RF + 0.5, -2.3 + Math.sin(a) * 0.18, "y", 6); }
  pipe(nc, [[-0.3, RF, -2.3], [-0.4, 1.2, -2.3]], 0.02, M.cable, 4);
  merge(nc);
  const ms = node("nacelle_shaft", nc, 0, HY, 0);
  cyl(ms, 0.13, 1.9, M.steel, 0, 0, 0.45, "z", 8);
  merge(ms);

  // 5. GEARBOX: the blades turn slowly but the generator needs to spin fast. A big gear on the main
  // shaft drives a small one, so the output turns many times for each turn of the blades.
  const gb = head("gearbox");
  span(gb, [-0.5, 0.24, -1.15], [0.5, 1.25, -0.4], M.steel);
  const big = node("gearbox_big", gb, 0, HY, -0.35);
  cyl(big, 0.42, 0.1, M.gear, 0, 0, 0, "z", 14);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; box(big, 0.08, 0.08, 0.1, M.gear, Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0); }
  merge(big);
  const small = node("gearbox_small", gb, 0, HY + 0.47, -0.35);
  cyl(small, 0.12, 0.1, M.gear, 0, 0, 0, "z", 8);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; box(small, 0.06, 0.06, 0.1, M.gear, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0); }
  merge(small);
  merge(gb);

  // 6. GENERATOR: the fast shaft from the gearbox spins it, past a brake disc that can stop the
  // rotor in a storm. Its power goes through a cable down the tower.
  const gn = head("generator");
  cyl(gn, 0.42, 0.95, M.gen, 0, HY + 0.47, -1.85, "z", 12);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; box(gn, 0.04, 0.04, 0.9, M.steel, Math.cos(a) * 0.43, HY + 0.47 + Math.sin(a) * 0.43, -1.85); }
  pipe(gn, [[0, HY + 0.05, -1.85], [0.15, 0.3, -1.4], [0.18, 0.1, -0.2], [0.18, 0, 0.05]], 0.05, M.cable, 4);
  merge(gn);
  const hs = node("generator_shaft", gn, 0, HY + 0.47, 0);
  cyl(hs, 0.05, 0.3, M.steel, 0, 0, -1.25, "z", 6);
  cyl(hs, 0.26, 0.04, M.brake, 0, 0, -1.25, "z", 12);
  merge(hs);
  span(gn, [-0.06, HY + 0.6, -1.33], [0.06, HY + 0.8, -1.17], M.dark); // brake caliper

  // 7. HUB: the nose that holds the blades. Inside, a small motor at each blade's root twists it
  // (pitch): flatter to catch more wind, edge-on to spill a storm.
  const hb = head("hub");
  const hspin = node("hub_spin", hb, 0, HY, HUBZ);
  cyl(hspin, 0.45, 0.7, M.shell, 0, 0, 0, "z", 12);
  cyl(hspin, 0.45, 0.6, M.shell, 0, 0, 0.62, "z", 12, 0.05).rotation.x = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; cyl(hspin, 0.08, 0.16, M.motor, Math.cos(a) * 0.32, Math.sin(a) * 0.32, -0.12, "z", 6); }
  merge(hspin);
  merge(hb);

  // 8. BLADES: three long, light blades shaped like aircraft wings. The wind flowing over them
  // makes lift that pushes them round, like a plane's wing pushed up.
  const bl = head("blades");
  const bspin = node("blades_spin", bl, 0, HY, HUBZ + 0.1);
  for (let k = 0; k < 3; k++) {
    const b = node(`blades_${k}`, bspin);
    b.rotation.z = (k / 3) * TAU;
    box(b, 0.32, 0.5, 0.16, M.blade, 0, 0.6, 0);
    for (let i = 0; i < 4; i++) {
      const y0 = 0.85 + (i * (BL - 0.85)) / 4;
      const y1 = y0 + (BL - 0.85) / 4;
      const w = 0.42 - i * 0.08;
      box(b, w, y1 - y0, 0.07, i === 3 ? M.tip : M.blade, 0.06, (y0 + y1) / 2, 0, 0, 0.25 - i * 0.05, 0);
    }
    merge(b);
  }
  merge(bl);

  // 9. CONVERTER: at the foot, a cabinet makes the generator's power match the grid exactly, and
  // a transformer outside raises its voltage before it goes underground.
  const cv = node("converter", root);
  span(cv, [-0.25, 0.44, -0.3], [0.25, 1.6, 0.1], M.dark);
  box(cv, 0.3, 0.2, 0.02, M.screen, 0, 1.2, 0.11);
  box(cv, 0.05, 0.05, 0.02, M.led, 0.12, 0.9, 0.11);
  span(cv, [1.6, 0, -0.6], [2.6, 1.2, 0.4], M.trafo);
  for (let z = -0.5; z < 0.4; z += 0.15) span(cv, [2.6, 0.15, z - 0.03], [2.75, 1.05, z + 0.03], M.trafo);
  pipe(cv, [[0.18, 0.5, 0.05], [0.4, 0.1, 0.4], [1.6, 0.1, 0.0]], 0.06, M.cable, 4);
  pipe(cv, [[2.1, 0.05, 0.4], [2.1, 0.1, 1.8], [3.2, 0.1, 1.8]], 0.06, M.cable, 4);
  cablePit(cv, 3.45, 1.8, M.concrete, M.steel, 0.5, 0.5); // to the wind farm's substation
  merge(cv);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // The head turns to face the wind; the rotor, gears, shafts and generator spin.
  for (const id of ["yaw", "nacelle", "gearbox", "generator", "hub", "blades"]) tracks.push(track(id, "rotation", DUR, (t) => [0, yaw(t), 0], 20));
  for (const id of ["hub_spin", "blades_spin", "nacelle_shaft", "gearbox_big"]) tracks.push(track(id, "rotation", DUR, (t) => [0, 0, rotorA(t)], 30));
  for (const id of ["gearbox_small", "generator_shaft"]) tracks.push(track(id, "rotation", DUR, (t) => [0, 0, -GEAR * rotorA(t)], 30));

  // Wind: white arrows blowing at the rotor from wherever the wind comes from.
  const wd = node("wind_arrows", life, 0, TOP + HY, 0);
  for (const [x, y] of [[-2.2, 1.2], [1.8, 2.0], [-0.8, -1.8], [2.4, -0.8], [0, 3.0]]) {
    tracks.push(...arrowStream(`w${x}_${y}`.replace(/[.-]/g, "n"), wd, [[x, y, 9], [x, y, 2.4]], 2, 2, DUR, M.wind, 0.5));
  }
  tracks.push(track("wind_arrows", "rotation", DUR, (t) => [0, windDir(t), 0], 20));

  // Power: down the cable inside the tower, through the converter and transformer, out to the grid.
  const pw = node("power_flow", life);
  tracks.push(...arrowStream("pw", pw, [[0.18, TOP, 0.05], [0.18, 0.6, 0.05], [0.4, 0.15, 0.4], [1.6, 0.15, 0.0], [2.1, 0.1, 0.4], [2.1, 0.1, 1.8], [4.0, 0.1, 1.8]], 6, 3, DUR, M.power, 0.35));
  tracks.push(track("power_flow", "scale", DUR, (t) => (t < 0.6 ? t / 0.6 : 1), 20));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const WIND = {
  id: "wind",
  world: "power",
  build: buildWind,
  clip: "how_it_works",
  available: true,
  display: 6.6,
  views: { explore: [3.2, 4.2, 6.4], how: [2.6, 4.4, 7.8], build: [9, 12, 14] },
  parts: ["foundation", "tower", "yaw", "nacelle", "gearbox", "generator", "hub", "blades", "converter"],
  steps: [["foundation"], ["tower"], ["yaw"], ["nacelle"], ["gearbox"], ["generator"], ["hub"], ["blades"], ["converter"]],
  tutorial: { parts: 9, tools: 6, steps: 6 },
};
