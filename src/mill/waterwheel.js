// WATER WHEEL AND MILL: an overshot water wheel turning millstones, the front of the mill cut away.
// Units are metres x 0.25 (a model); the wheel turns about z. How It Works (12 s): water runs along the
// wooden channel and pours into the buckets at the top (blue); their weight turns the wheel; the big
// pit wheel on its axle turns the small wallower gear at a right angle, which spins the upright shaft
// faster; the shaft turns the runner stone over the bed stone, grinding the grain into flour.
import { arrowStream, beam, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const WR = 1.3; // wheel radius
const WX = -1.4, WY = WR + 0.2;
const wheel = turns(2);
const RATIO = 3;

function buildWaterwheel() {
  const { scene, root, life, tracks } = start("waterwheel");
  const M = mats({
    wood: ["#8a5a34", { noise: 6, line: "#744a2a", every: 4 }], dark: ["#5e4026", { noise: 6 }], stone: ["#9a948a", { noise: 7, line: "#7e786e", every: 3 }],
    wall: ["#b8a888", { noise: 6, line: "#9a8a6c", every: 4 }], iron: "#5a5e66", water: ["#3a80b0", { noise: 3 }], flour: "#f2ece0", grain: "#d0a040",
  });
  const flow = glowMat("#7ac0e8");

  // 1. MILL RACE: the wooden channel that brings water from upstream to the top of the wheel.
  const rc = node("race", root);
  box(rc, 1.6, 0.1, 0.5, M.wood, WX - 0.4, WY + WR + 0.2, 0);
  for (const s of [-1, 1]) box(rc, 1.6, 0.2, 0.05, M.wood, WX - 0.4, WY + WR + 0.3, s * 0.25);
  box(rc, 1.5, 0.06, 0.4, M.water, WX - 0.45, WY + WR + 0.28, 0);
  for (const x of [-2.6, -1.9]) box(rc, 0.1, WY + WR + 0.15, 0.1, M.dark, x, (WY + WR + 0.15) / 2, 0.2);
  // 2. WHEEL: a big wooden wheel with buckets round its rim.
  const wh = node("wheel", root);
  const ws = node("wheel_spin", wh, WX, WY, 0);
  for (const z of [-0.22, 0.22]) ring(ws, WR, 0.05, M.wood, 0, 0, z, "z", 24);
  for (let k = 0; k < 8; k++) box(ws, WR * 2, 0.06, 0.06, M.wood, 0, 0, -0.22, 0, 0, (k / 8) * Math.PI);
  for (let k = 0; k < 8; k++) box(ws, WR * 2, 0.06, 0.06, M.wood, 0, 0, 0.22, 0, 0, (k / 8) * Math.PI);
  for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; box(ws, 0.06, 0.2, 0.44, M.dark, Math.cos(a) * (WR - 0.08), Math.sin(a) * (WR - 0.08), 0, 0, 0, a + 0.5); }
  // 3. AXLE: a thick oak shaft through the wall into the mill.
  const ax = node("axle", root);
  cyl(ax, 0.1, 1.6, M.dark, WX, WY, 0.6, "z", 10);
  // 4. MILL BUILDING: stone walls (cut away at the front) and the floor the stones sit on.
  const bl = node("building", root);
  box(bl, 0.2, 3.2, 2.2, M.wall, -0.3, 1.6, 0.8);
  box(bl, 2.4, 3.2, 0.2, M.wall, 0.9, 1.6, -0.3);
  box(bl, 2.4, 0.12, 2.0, M.wood, 0.9, 2.2, 0.8);
  // 5. GEARS: the big pit wheel on the axle drives the small wallower on the upright shaft.
  const gr = node("gears", root);
  const pw = node("pit_wheel", gr, 0.6, WY, 1.2);
  ring(pw, 0.7, 0.06, M.wood, 0, 0, 0, "z", 20);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; box(pw, 0.06, 0.06, 0.12, M.dark, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.08); }
  for (let k = 0; k < 4; k++) box(pw, 1.4, 0.06, 0.06, M.wood, 0, 0, 0, 0, 0, (k / 4) * Math.PI);
  cyl(gr, 0.1, 1.1, M.dark, 0.6, WY, 0.6, "z", 10).position.z = 0.65;
  const wl = node("wallower", gr, 0.6, WY + 0.75, 1.0);
  cyl(wl, 0.24, 0.12, M.wood, 0, 0, 0, "y", 12);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; box(wl, 0.05, 0.14, 0.05, M.dark, Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24); }
  // 6. UPRIGHT SHAFT: carries the turn up to the stone floor, three times faster than the wheel.
  const us = node("shaft", root);
  const sh = node("shaft_spin", us, 0.6, WY + 0.75, 1.0);
  cyl(sh, 0.07, 2.6, M.iron, 0, 0.9, 0, "y", 8);
  // 7. MILLSTONES: the bed stone stays still; the runner stone turns on top and grinds the grain between them.
  const st = node("millstones", root);
  cyl(st, 0.55, 0.16, M.stone, 0.6, 2.36, 1.0, "y", 16);
  const rn = node("runner", st, 0.6, 2.53, 1.0);
  cyl(rn, 0.55, 0.16, M.stone, 0, 0, 0, "y", 16);
  for (let k = 0; k < 6; k++) box(rn, 0.5, 0.01, 0.04, M.dark, 0.25 * Math.cos((k / 6) * TAU), 0.085, 0.25 * Math.sin((k / 6) * TAU), 0, -(k / 6) * TAU, 0);
  // 8. HOPPER AND FLOUR: grain trickles from the hopper into the stone's eye; flour comes out into a sack.
  const hp = node("hopper", root);
  cyl(hp, 0.35, 0.4, M.wood, 0.6, 3.05, 1.0, "y", 4, 0.1);
  box(hp, 0.03, 0.4, 0.03, M.dark, 0.95, 2.9, 1.0);
  cyl(hp, 0.25, 0.5, M.flour, 1.5, 2.5, 1.2, "y", 8, 0.18);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("wheel_spin", "rotation", DUR, (t) => [0, 0, -wheel(t)], 30));
  tracks.push(track("pit_wheel", "rotation", DUR, (t) => [0, 0, -wheel(t)], 30));
  tracks.push(track("wallower", "rotation", DUR, (t) => [0, wheel(t) * RATIO, 0], 30));
  tracks.push(track("shaft_spin", "rotation", DUR, (t) => [0, wheel(t) * RATIO, 0], 30));
  tracks.push(track("runner", "rotation", DUR, (t) => [0, wheel(t) * RATIO, 0], 30));
  const wt = node("waterflow", life);
  tracks.push(...arrowStream("in", wt, [[WX - 1.2, WY + WR + 0.35, 0], [WX + 0.2, WY + WR + 0.35, 0], [WX + 0.7, WY + WR - 0.3, 0], [WX + WR, WY - 0.2, 0], [WX + 0.4, 0.15, 0], [WX - 1.5, 0.1, 0]], 6, 2, DUR, flow, 0.1));
  tracks.push(track("waterflow", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  const gn = node("grain", life);
  tracks.push(...arrowStream("g", gn, [[0.6, 3.0, 1.0], [0.6, 2.66, 1.0]], 2, 0.6, DUR, glowMat("#d0a040"), 0.05));
  tracks.push(...arrowStream("f", gn, [[1.15, 2.44, 1.0], [1.5, 2.6, 1.2]], 2, 0.8, DUR, glowMat("#f2ece0"), 0.05));
  tracks.push(track("grain", "scale", DUR, (t) => (go(t) > 0.3 ? 1 : 0), 30));
  void beam;
  return finish(scene, tracks);
}

export const WATERWHEEL = def("waterwheel", "mill", buildWaterwheel, ["race", "wheel", "axle", "building", "gears", "shaft", "millstones", "hopper"], { display: 4.6, xray: ["building"] });
