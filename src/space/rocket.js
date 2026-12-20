// ROCKET: a two-stage rocket on its launch pad, built in its real order, one node per layer. The
// shell facing the camera is cut away so the two propellant tanks of each stage can be seen: fuel
// (orange) below, liquid oxygen (pale blue) above, with the oxygen feed line running down through
// the fuel tank to the engines. Units are metres; +z is the front.
// How It Works (30 s loop): oxygen vents while the countdown runs, the engines light and push
// propellant arrows down the feed lines, the lime THRUST arrow grows past the amber WEIGHT arrow and
// the rocket lifts off; the first stage burns out and falls away, the upper stage lights, the
// fairing splits open and the satellite drifts free and opens its panels. Then a fresh rocket
// stands on the pad again.
import * as THREE from "three";
import { arrowStream, astronaut, box, breathe, cyl, lathe, mat, merge, node, onBetween, pipe, span, tabletRounds, track, wave, worker } from "../structures/sk.js";

const DUR = 30;
const PAD = 1.0; // top of the launch pad
const R = 1.2; // body radius
const ENG = [PAD + 0.25, PAD + 1.75]; // first-stage engine bells (bottom, top)
const B0 = PAD + 1.95; // booster shell bottom
const B1 = 14.2; // booster top
const I1 = 15.6; // interstage top
const U1 = 20.2; // upper stage top
const F1 = 25.6; // fairing tip
const CUT = [48, 132]; // shell cutaway, degrees (0 = +x, 90 = +z)

const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
// The whole rocket's lift: still until ignition at 5 s, then speeding up.
const lift = (t) => (t < 5 ? 0 : t < 12.5 ? 0.075 * (t - 5) ** 2 : 0.075 * 56.25 + 1.125 * (t - 12.5));
const SEP = 12.5; // stage separation
// First stage: rises with the rocket, then slows, falls away to the left and tumbles.
function s1(t) {
  if (t < SEP) return [0, lift(t), 0];
  const k = t - SEP;
  return [-0.9 * k * k * 0.12, lift(SEP) + 1.125 * k - 0.55 * k * k, 0];
}
const s1rot = (t) => (t < SEP ? 0 : Math.min(1.1, 0.12 * (t - SEP) ** 1.5));
// Upper stage (and what it carries): keeps climbing slowly after separation.
const s2y = (t) => (t < SEP ? lift(t) : lift(SEP) + 1.0 * smooth((t - SEP) / 6));
// Everything that flew away is hidden from 27 s and a fresh rocket rises out of the pad at 28.
const back = (t) => (t < 27 ? 1 : t < 28 ? 1 - (t - 27) : t < 28.2 ? 0 : t < 29.6 ? smooth((t - 28.2) / 1.4) : 1);
const at = (fn) => (t) => (t >= 28 ? [0, 0, 0] : fn(t)); // positions snap home while hidden

// One ring of shell panels from y0 to y1, leaving out the cutaway.
function shell(parent, y0, y1, m, r = R, n = 20) {
  const pw = ((2 * Math.PI * r) / n) * 1.05;
  for (let i = 0; i < n; i++) {
    const deg = (i + 0.5) * (360 / n);
    if (deg > CUT[0] && deg < CUT[1]) continue;
    const a = (deg * Math.PI) / 180;
    box(parent, pw, y1 - y0, 0.07, m, Math.cos(a) * r, (y0 + y1) / 2, Math.sin(a) * r, 0, -a - Math.PI / 2, 0);
  }
  for (const deg of CUT) {
    const a = (deg * Math.PI) / 180;
    box(parent, 0.12, y1 - y0, 0.12, m, Math.cos(a) * r, (y0 + y1) / 2, Math.sin(a) * r);
  }
}
// An engine bell: a cone from the throat (top) to the wide mouth (bottom), with a dark inside.
function bell(parent, x, z, y0, y1, r0, r1, m, inner) {
  cyl(parent, r0, y1 - y0, m, x, (y0 + y1) / 2, z, "y", 10, r1);
  cyl(parent, r0 * 0.86, 0.04, inner, x, y0 + 0.02, z, "y", 10);
}

export function buildRocket() {
  const scene = new THREE.Group();
  const root = node("rocket", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    trench: mat("#24242c", { noise: 3 }),
    clamp: mat("#a8402e", { noise: 4 }),
    steel: mat("#5a6068", { noise: 5 }),
    body: mat("#d8d4ca", { noise: 5, line: "#c3bfb4", every: 8 }),
    band: mat("#a8402e", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    bell: mat("#4a4a52", { noise: 4 }),
    copper: mat("#b0703a", { noise: 4 }),
    inner: mat("#15151a", { plain: true }),
    tankWall: mat("#9aa3a8", { noise: 4 }),
    fuel: mat("#c8693a", { plain: true, glow: "#5a2008" }),
    lox: mat("#9fd4ff", { plain: true, glow: "#1f4a6e" }),
    feed: mat("#6f7a80", { noise: 3 }),
    pcb: mat("#2f6b3a", { noise: 3 }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    cable: mat("#1c1c22", { plain: true }),
    foil: mat("#c9a227", { noise: 6 }),
    sat: mat("#c9a227", { noise: 4 }),
    cell: mat("#2a4a8a", { noise: 3, line: "#7fa8d8", every: 4 }),
    flame: mat("#ffd27a", { plain: true, glow: "#ff9a2a" }),
    core: mat("#fff2c8", { plain: true, glow: "#ffe9a8" }),
    smoke: mat("#c9c4b8", { plain: true, glow: "#3a3834" }),
    vent: mat("#E6E0D2", { plain: true, glow: "#7a7468", glass: 0.7 }),
    loxFlow: mat("#7fd8ff", { plain: true, glow: "#2a7fe0" }),
    fuelFlow: mat("#ffb34a", { plain: true, glow: "#c86a10" }),
    hi: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    amber: mat("#ffb34a", { plain: true, glow: "#ffb34a" }),
    streak: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.6 }),
  };

  // 1. LAUNCH PAD: a concrete pad with a flame trench under the engines and four red hold-down
  // clamps that grip the rocket until the engines are at full power.
  const pd = node("pad", root);
  span(pd, [-5, 0, -5], [5, PAD, -1.3], M.concrete);
  span(pd, [-5, 0, 1.3], [5, PAD, 5], M.concrete);
  span(pd, [-5, 0, -1.3], [-1.6, PAD, 1.3], M.concrete);
  span(pd, [1.6, 0, -1.3], [5, PAD, 1.3], M.concrete);
  span(pd, [-1.6, 0, -1.3], [1.6, 0.1, 1.3], M.trench);
  span(pd, [-1.6, 0.1, -1.3], [1.6, 0.4, -1.1], M.trench);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const x = Math.cos(a) * 1.75;
    const z = Math.sin(a) * 1.75;
    // A slim steel post with a red jaw on top that hooks over the rocket's base ring.
    span(pd, [x - 0.16, PAD, z - 0.16], [x + 0.16, B0 - 0.05, z + 0.16], M.steel);
    span(pd, [x - 0.3, PAD, z - 0.3], [x + 0.3, PAD + 0.2, z + 0.3], M.steel);
    const jx = Math.cos(a) * (R + 0.12);
    const jz = Math.sin(a) * (R + 0.12);
    box(pd, 0.3, 0.35, 0.65, M.clamp, (x + jx) / 2, B0 + 0.08, (z + jz) / 2, 0, -a, 0);
  }
  // Service pipes from the side of the pad, where fuel and oxygen are loaded, running up to the
  // rocket's fill valves at the bottom of the first stage.
  span(pd, [3.6, PAD, -0.25], [4.6, PAD + 0.5, 0.25], M.steel);
  pipe(pd, [[3.7, PAD + 0.35, 0.1], [2.2, PAD + 0.35, 0.1], [1.75, B0 + 0.3, -0.3], [R + 0.05, B0 + 0.3, -0.3]], 0.07, M.feed, 6);
  pipe(pd, [[3.7, PAD + 0.2, -0.15], [2.2, PAD + 0.2, -0.15], [1.75, B0 + 0.55, -0.7], [R - 0.05, B0 + 0.55, -0.7]], 0.07, M.feed, 6);
  merge(pd);

  // 2. TOWER: the launch tower beside the rocket. A steel lattice with a lift, platforms, and two
  // swing arms that feed power, air and data to the upper stage until the last seconds.
  const tw = node("tower", root);
  const TX = -3.2;
  const TZ = -2.6;
  for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) span(tw, [TX + dx - 0.1, PAD, TZ + dz - 0.1], [TX + dx + 0.1, 22.5, TZ + dz + 0.1], M.steel);
  for (let y = PAD + 1.5; y < 22.5; y += 1.5) {
    for (const dz of [-0.6, 0.6]) span(tw, [TX - 0.7, y, TZ + dz - 0.06], [TX + 0.7, y + 0.12, TZ + dz + 0.06], M.steel);
    for (const dx of [-0.6, 0.6]) span(tw, [TX + dx - 0.06, y, TZ - 0.7], [TX + dx + 0.06, y + 0.12, TZ + 0.7], M.steel);
  }
  for (const y of [PAD + 6, 12, U1 - 1.2]) span(tw, [TX - 0.9, y, TZ - 0.9], [TX + 0.9, y + 0.15, TZ + 0.9], M.dark); // platforms
  span(tw, [TX - 0.35, PAD, TZ - 0.35], [TX + 0.35, PAD + 2.2, TZ + 0.35], M.band); // the lift car
  for (const y of [U1 - 1.0, B1 - 1.2]) {
    const ax = Math.cos(Math.atan2(-TZ, -TX));
    const az = Math.sin(Math.atan2(-TZ, -TX));
    const end = [-ax * (R + 0.15), y, -az * (R + 0.15)];
    pipe(tw, [[TX + 0.5, y, TZ + 0.5], end], 0.14, M.steel, 6);
    pipe(tw, [[TX + 0.5, y - 0.2, TZ + 0.5], [end[0], y - 0.2, end[2]]], 0.06, M.cable, 4);
  }
  cyl(tw, 0.12, 1.2, M.amber, TX, 23.1, TZ, "y", 6); // warning light on top
  merge(tw);

  // 3. ENGINES: five engines on a thrust plate. Each burns fuel with liquid oxygen and pushes hot
  // gas out of its bell: the gas goes down, so the rocket goes up.
  const en = node("engines", root);
  for (const [x, z] of [[0, 0], [0.62, 0.62], [-0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]]) {
    bell(en, x, z, ENG[0], ENG[1], 0.36, 0.14, M.bell, M.inner);
    cyl(en, 0.14, 0.18, M.copper, x, ENG[1] + 0.09, z, "y", 8);
    box(en, 0.22, 0.2, 0.22, M.steel, x + 0.18, ENG[1] + 0.1, z);
  }
  cyl(en, R * 0.95, 0.12, M.steel, 0, B0 - 0.06, 0, "y", 16);
  // Manifolds: the oxygen line (right) and fuel line (left) each branch to every engine's pump.
  for (const [x, z] of [[0, 0], [0.62, 0.62], [-0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]]) {
    pipe(en, [[0.35, B0 - 0.14, 0.55], [x + 0.18, B0 - 0.14, z + 0.06], [x + 0.18, ENG[1] + 0.2, z + 0.06]], 0.045, M.feed, 5);
    pipe(en, [[-0.35, B0 - 0.2, 0.55], [x - 0.1, B0 - 0.2, z - 0.1], [x - 0.1, ENG[1] + 0.18, z - 0.1]], 0.04, M.copper, 5);
  }
  merge(en);

  // 4. FIRST STAGE: the big lower body. Inside, a fuel tank and above it a liquid-oxygen tank, with
  // the oxygen's feed line running down through the fuel. Four fins at the bottom keep it straight.
  const bo = node("booster", root);
  shell(bo, B0, B1, M.body);
  cyl(bo, R + 0.02, 0.5, M.band, 0, 4.2, 0, "y", 20);
  const FT = [B0 + 0.4, 7.2]; // fuel tank
  const OT = [7.7, B1 - 0.4]; // oxygen tank
  cyl(bo, 1.02, FT[1] - FT[0], M.fuel, 0, (FT[0] + FT[1]) / 2, 0, "y", 14);
  cyl(bo, 1.02, OT[1] - OT[0], M.lox, 0, (OT[0] + OT[1]) / 2, 0, "y", 14);
  for (const y of [FT[0], FT[1], OT[0], OT[1]]) cyl(bo, 1.08, 0.1, M.tankWall, 0, y, 0, "y", 14);
  cyl(bo, 0.13, OT[0] - B0, M.feed, 0.35, (B0 + OT[0]) / 2, 0.55, "y", 6); // oxygen line
  cyl(bo, 0.11, FT[0] - B0, M.feed, -0.35, (B0 + FT[0]) / 2, 0.55, "y", 6); // fuel line
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    box(bo, 0.12, 1.5, 0.9, M.band, Math.cos(a) * (R + 0.35), B0 + 0.9, Math.sin(a) * (R + 0.35), 0, -a, 0);
  }
  // The stage's engine computer sits above the oxygen tank; a cable tunnel runs down the back
  // wall to the engines, so it can start them, steer them and shut them down.
  box(bo, 0.7, 0.3, 0.3, M.pcb, 0, B1 - 0.2, -0.85);
  for (const dx of [-0.2, 0, 0.2]) box(bo, 0.06, 0.06, 0.04, M.led, dx, B1 - 0.15, -0.69);
  box(bo, 0.14, B1 - B0 - 0.4, 0.14, M.cable, 0.3, (B0 + B1) / 2 - 0.1, -1.08);
  merge(bo);

  // 5. INTERSTAGE: a dark ring joining the two stages. It hides the upper stage's engine and stays
  // with the first stage when they split.
  const is = node("interstage", root);
  shell(is, B1, I1, M.dark, R, 20);
  // Pushers round the joint: they shove the two stages apart once the bolts are cut.
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    cyl(is, 0.08, 0.5, M.steel, Math.cos(a) * (R - 0.2), I1 - 0.3, Math.sin(a) * (R - 0.2), "y", 6);
  }
  cyl(is, R - 0.05, 0.08, M.clamp, 0, I1 - 0.04, 0, "y", 20);
  merge(is);

  // 6. UPPER STAGE: a shorter second rocket with one engine (inside the interstage) and its own
  // fuel and oxygen tanks. It lights after the first stage falls away and carries on to orbit.
  const up = node("upper", root);
  bell(up, 0, 0, B1 + 0.15, I1 - 0.1, 0.62, 0.2, M.bell, M.inner);
  cyl(up, 0.2, 0.22, M.copper, 0, I1 - 0.0, 0, "y", 8);
  shell(up, I1, U1, M.body);
  cyl(up, 1.0, 1.6, M.fuel, 0, I1 + 1.15, 0, "y", 14);
  cyl(up, 1.0, 2.0, M.lox, 0, I1 + 3.35, 0, "y", 14);
  for (const y of [I1 + 0.35, I1 + 1.95, I1 + 2.35, I1 + 4.35]) cyl(up, 1.06, 0.08, M.tankWall, 0, y, 0, "y", 14);
  cyl(up, R + 0.02, 0.35, M.band, 0, U1 - 0.3, 0, "y", 20);
  // Feed lines: fuel straight down from its tank, oxygen down past the fuel tank, both to the pump.
  pipe(up, [[-0.3, I1 + 0.35, 0.5], [-0.3, I1 + 0.12, 0.5], [-0.12, I1 + 0.05, 0.1]], 0.07, M.feed, 6);
  pipe(up, [[0.45, I1 + 2.35, 0.75], [0.45, I1 + 0.12, 1.02], [0.12, I1 + 0.05, 0.1]], 0.08, M.feed, 6);
  box(up, 0.3, 0.25, 0.3, M.steel, 0, I1 + 0.12, 0.05);
  // The flight computer ring at the top of the stage: navigation, guidance and the radio. It
  // senses where the rocket is, steers the engines and decides when to separate and release.
  cyl(up, 1.02, 0.1, M.tankWall, 0, U1 - 0.55, 0, "y", 16);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.25 + i * 0.25) + Math.PI;
    const x = Math.cos(a) * 0.7;
    const z = Math.sin(a) * 0.7;
    box(up, 0.4, 0.3, 0.25, i === 2 ? M.foil : M.pcb, x, U1 - 0.35, z, 0, -a - Math.PI / 2, 0);
    box(up, 0.06, 0.06, 0.04, M.led, x * 0.8, U1 - 0.3, z * 0.8);
  }
  box(up, 0.14, U1 - I1 - 0.6, 0.14, M.cable, 0.3, (I1 + U1) / 2 - 0.2, -1.08);
  merge(up);

  // 7. PAYLOAD: the satellite the rocket is carrying, on an adapter ring, with its solar panels
  // folded flat against its sides for launch.
  const pl = node("payload", root, 0, U1 + 0.25, 0);
  cyl(pl, 0.7, 0.25, M.steel, 0, 0, 0, "y", 12, 0.45);
  box(pl, 1.1, 1.4, 1.1, M.sat, 0, 0.85, 0);
  box(pl, 0.2, 0.3, 0.2, M.steel, 0, 1.7, 0);
  for (const s of [-1, 1]) {
    // Hinged at the front edge of each side; folded flat for launch, they swing out to the side.
    const w = node(`payload_panel${s < 0 ? "L" : "R"}`, pl, s * 0.58, 0.85, 0.55);
    box(w, 0.05, 1.25, 1.05, M.cell, s * 0.03, 0, -0.55);
    box(w, 0.08, 0.15, 0.1, M.steel, 0, 0, 0);
    merge(w);
  }
  merge(pl);

  // 8. FAIRING: the nose cone, in two halves. It protects the satellite from the air on the way up,
  // then splits open and falls away once the rocket is above the thick part of the atmosphere.
  const fa = node("fairing", root);
  const prof = [[R, U1], [R, U1 + 2.4]];
  for (let j = 1; j <= 10; j++) {
    const u = j / 10;
    prof.push([Math.max(0.03, R * (1 - u ** 1.7) ** 0.62), U1 + 2.4 + u * (F1 - U1 - 2.4)]);
  }
  const deg = Math.PI / 180;
  const open = (CUT[1] - CUT[0]) * deg;
  for (const side of [-1, 1]) {
    const h = node(`fairing_${side < 0 ? "l" : "r"}`, fa);
    // Right half from the cut's edge round the back to x = 0; left half the mirror of it.
    const start = side > 0 ? (90 - CUT[0]) * deg : -Math.PI;
    lathe(h, prof, M.body, start, Math.PI - open / 2, 10, M.dark);
    // A seam band where the two halves meet, and a ring at the base.
    for (const y of [U1 + 0.12, U1 + 2.3]) {
      lathe(h, [[R + 0.03, y - 0.08], [R + 0.03, y + 0.08]], M.steel, start, Math.PI - open / 2, 10);
    }
    merge(h);
  }
  merge(fa);

  // 9. CREW: the people on the pad. Three astronauts in their suits, training for their own flight
  // on the next rocket, and two pad technicians in orange who load the propellant and check every
  // valve before the pad is cleared.
  const cw = node("crew", root);
  astronaut("astro_a", cw, 2.4, 3.6, -0.5, { y: PAD });
  astronaut("astro_b", cw, 3.2, 3.2, -0.7, { y: PAD, flag: "#c8402e" });
  astronaut("astro_c", cw, 1.6, 3.9, -0.3, { y: PAD, flag: "#3a8a5a" });
  const lead = worker("pad_tech_a", cw, 4.3, 1.0, -1.4, { y: PAD, tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  // The astronauts wave the rocket off.
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));
  for (const [i, id] of ["astro_a", "astro_b", "astro_c"].entries()) tracks.push(...breathe(id, DUR, { look: 0.35, t0: i * 1.7 }));
  tracks.push(wave("astro_a", DUR, 6), wave("astro_b", DUR, 9, "L"), wave("astro_c", DUR, 7.5));
  const gate = (name, t0, t1, ramp = 0.15) => track(name, "scale", DUR, (t) => onBetween(t, t0, t1, ramp), 20);

  // The rocket's layers move: the first stage together, the upper stage, payload and fairing together.
  for (const id of ["engines", "booster", "interstage"]) {
    tracks.push(track(id, "position", DUR, at(s1), 20));
    tracks.push(track(id, "rotation", DUR, (t) => [0, 0, t >= 28 ? 0 : s1rot(t)], 20));
    tracks.push(track(id, "scale", DUR, (t) => (t > 20.5 && t < 28 ? 0 : back(t)), 20));
  }
  tracks.push(track("upper", "position", DUR, at((t) => [0, s2y(t) - (t > 22 ? 0.9 * smooth((t - 22) / 4) : 0), 0]), 20));
  tracks.push(track("upper", "scale", DUR, back, 20));
  // Payload: carried until 19 s, then drifts up and away and opens its solar panels.
  const free = (t) => smooth((t - 19) / 4);
  tracks.push(track("payload", "position", DUR, at((t) => [0, U1 + 0.25 + s2y(t) + 0.9 * free(t), 0]), 20));
  tracks.push(track("payload", "rotation", DUR, (t) => [0, t >= 28 ? 0 : 0.5 * free(t), 0], 20));
  tracks.push(track("payload", "scale", DUR, back, 20));
  for (const s of [-1, 1]) {
    tracks.push(track(`payload_panel${s < 0 ? "L" : "R"}`, "rotation", DUR, (t) => [0, t >= 28 ? 0 : -s * (Math.PI / 2) * smooth((t - 21) / 2), 0], 20));
  }
  // Fairing halves: ride with the upper stage, split at 16 s and fall away to each side.
  tracks.push(track("fairing", "position", DUR, at((t) => [0, s2y(t), 0]), 20));
  tracks.push(track("fairing", "scale", DUR, back, 20));
  for (const side of [-1, 1]) {
    const k = (t) => clamp01((t - 16) / 5);
    tracks.push(track(`fairing_${side < 0 ? "l" : "r"}`, "position", DUR, (t) => (t >= 28 ? [0, 0, 0] : [side * 3.5 * k(t) ** 1.4, -2.5 * k(t) ** 2, 0]), 20));
    tracks.push(track(`fairing_${side < 0 ? "l" : "r"}`, "rotation", DUR, (t) => [0, 0, t >= 28 ? 0 : -side * 0.9 * k(t)], 20));
    tracks.push(track(`fairing_${side < 0 ? "l" : "r"}`, "scale", DUR, (t) => (t > 20.5 && t < 28 ? 0 : 1), 20));
  }

  // Venting oxygen during the countdown: puffs from the side of the oxygen tank.
  const vt = node("vent", life);
  for (let i = 0; i < 4; i++) {
    const p = node(`vent_${i}`, vt, -R - 0.3, 11 - i * 0.4, 0.2);
    box(p, 0.5, 0.5, 0.5, M.vent);
    tracks.push(track(`vent_${i}`, "position", DUR, (t) => { const k = ((t * 0.7 + i / 4) % 1); return [-R - 0.3 - k * 1.6, 11.5 - i * 0.5 + k * 0.6, 0.2]; }, 20));
    tracks.push(track(`vent_${i}`, "scale", DUR, (t) => onBetween(t, 0.2, 4.6, 0.4) * (0.6 + ((t * 0.7 + i / 4) % 1) * 1.4), 20));
  }

  // Engine flames: five cones under the first stage, flickering; a longer flame after lift-off.
  const f1 = node("flame1", life);
  for (const [x, z] of [[0, 0], [0.62, 0.62], [-0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]]) {
    cyl(f1, 0.3, 1.8, M.flame, x, -0.9, z, "y", 6, 0.01).rotation.x = Math.PI;
    cyl(f1, 0.14, 1.0, M.core, x, -0.5, z, "y", 5, 0.01).rotation.x = Math.PI;
  }
  tracks.push(track("flame1", "position", DUR, (t) => { const p = s1(t); return [p[0], ENG[0] + p[1], p[2]]; }, 20));
  tracks.push(track("flame1", "scale", DUR, (t) => {
    const on = onBetween(t, 3.4, SEP, 0.4);
    const len = 1 + 1.2 * smooth((t - 5) / 3);
    const fl = 0.9 + 0.1 * Math.sin(t * 47);
    return [on * fl, on * len * fl, on * fl];
  }, 30));
  const f2 = node("flame2", life);
  cyl(f2, 0.45, 2.4, M.flame, 0, -1.2, 0, "y", 6, 0.01).rotation.x = Math.PI;
  cyl(f2, 0.2, 1.3, M.core, 0, -0.65, 0, "y", 5, 0.01).rotation.x = Math.PI;
  tracks.push(track("flame2", "position", DUR, (t) => [0, B1 + 0.15 + s2y(t), 0], 20));
  tracks.push(track("flame2", "scale", DUR, (t) => { const on = onBetween(t, 14.2, 22, 0.4); const fl = 0.9 + 0.1 * Math.sin(t * 41); return [on * fl, on * fl, on * fl]; }, 30));

  // Smoke and steam billowing out of the flame trench while the rocket clears the pad.
  const sm = node("smoke", life);
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const z = (Math.floor(i / 2) - 1.5) * 0.9;
    const p = node(`smoke_${i}`, sm, 0, 0.6, z);
    box(p, 1, 1, 1, M.smoke);
    const k = (t) => clamp01((t - 4 - i * 0.12) / 6);
    tracks.push(track(`smoke_${i}`, "position", DUR, (t) => [side * (1.5 + 4.5 * k(t)), 0.6 + 1.4 * k(t), z + side * 0.4 * k(t)], 20));
    tracks.push(track(`smoke_${i}`, "scale", DUR, (t) => onBetween(t, 4, 14, 1.2) * (0.6 + 1.6 * k(t)), 20));
  }

  // Propellant flowing down the feed lines to the engines while they burn (rides with stage one).
  const fl = node("flow", life);
  tracks.push(...arrowStream("loxflow", fl, [[0.35, 11, 0.55], [0.35, B0 + 0.1, 0.55]], 4, 1.5, DUR, M.loxFlow, 0.4));
  tracks.push(...arrowStream("fuelflow", fl, [[-0.35, 6.6, 0.75], [-0.35, B0 + 0.1, 0.75]], 3, 1.5, DUR, M.fuelFlow, 0.4));
  tracks.push(track("flow", "position", DUR, at(s1), 20));
  tracks.push(gate("flow", 3.6, SEP, 0.3));

  // THRUST (lime, up) and WEIGHT (amber, down) arrows beside the rocket. Before ignition only the
  // weight shows; then thrust grows bigger than weight, and the rocket rises.
  const arrow = (name, m, dir) => {
    const a = node(name, life, -R - 1.6, 6, 0);
    cyl(a, 0.24, 3.4, m, 0, dir * 1.7, 0, "y", 4);
    const tip = cyl(a, 0.6, 1.1, m, 0, dir * 3.9, 0, "y", 4, 0.001);
    if (dir < 0) tip.rotation.x = Math.PI;
    return a;
  };
  arrow("thrust", M.hi, 1);
  arrow("weight", M.amber, -1);
  tracks.push(track("thrust", "position", DUR, (t) => [-R - 1.6, 6.2 + lift(Math.min(t, SEP)), 0.3], 20));
  tracks.push(track("weight", "position", DUR, (t) => [-R - 1.6, 5.4 + lift(Math.min(t, SEP)), -0.3], 20));
  tracks.push(track("thrust", "scale", DUR, (t) => { const on = onBetween(t, 3.6, SEP, 0.3); return [on, on * (0.4 + 1.1 * smooth((t - 3.6) / 2)), on]; }, 20));
  tracks.push(track("weight", "scale", DUR, (t) => { const on = onBetween(t, 0.4, SEP, 0.3); return [on, on * 0.9, on]; }, 20));

  // Air rushing past once the rocket is flying (shows its speed while the upper stage holds still).
  const air = node("air", life);
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 1 : -1) * (R + 0.8 + (i % 5) * 0.5);
    const z = ((i * 37) % 7) / 7 * 2 - 1;
    const s = node(`air_${i}`, air, x, 20, z);
    box(s, 0.06, 1.6, 0.06, M.streak);
    tracks.push(track(`air_${i}`, "position", DUR, (t) => [x, 30 - ((t * 9 + i * 3.1) % 22), z], 20));
  }
  tracks.push(gate("air", 10, 26, 1));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const ROCKET = {
  id: "rocket",
  world: "space",
  build: buildRocket,
  clip: "how_it_works",
  available: true,
  display: 6.5,
  views: { explore: [2.8, 3.4, 6.6], how: [0.4, 4.5, 11.8], build: [6.5, 8.5, 10.5] },
  parts: ["pad", "tower", "engines", "booster", "interstage", "upper", "payload", "fairing"],
  steps: [["pad"], ["tower"], ["engines"], ["booster"], ["interstage"], ["upper"], ["payload"], ["fairing"]],
  tutorial: { parts: 9, tools: 6, steps: 6 },
};
