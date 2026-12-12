// ROVER: a six-wheeled Mars rover, built in its real order, one node per layer: the body, the
// computer and batteries inside it, the rocker-bogie suspension, six wheels with motors (the four corner wheels also steer), a nuclear
// power unit at the back, a camera mast, a robotic arm with a drill, and the antennas. Units are
// metres; +z is the front.
// How It Works (24 s loop): the rover drives on red Mars ground; a rock passes under its left wheels
// and the rocker and bogie tilt so all six wheels stay on the ground. It stops at a rock, the mast
// turns to look, the arm unfolds and the drill spins into the rock. Then the dish tilts up and
// cyan arrows carry the data to an orbiter overhead, which relays it to Earth.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";

const DUR = 24;
const R = 0.27; // wheel radius
const WX = 1.05; // wheel track (half width)
const WZ = [1.1, 0, -1.1]; // front, middle, rear wheel z
const BODY = { x: 0.75, y0: 0.85, y1: 1.4, z0: -1.15, z1: 1.2 };
const ROCK_PIV = [-0.15, 0.95]; // rocker pivot on the body (z, y)
const BOGIE_PIV = [0.55, 0.62]; // bogie pivot (z, y)
const DRIVE = [0, 10]; // driving
const SPEED = 0.6; // metres per second while driving

const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
const TAU = Math.PI * 2;
// Distance driven so far; the wheels turn with it, a whole number of turns per loop.
const dist = (t) => SPEED * Math.min(Math.max(t - DRIVE[0], 0), DRIVE[1] - DRIVE[0]);
const TURNS = Math.round((SPEED * (DRIVE[1] - DRIVE[0])) / (TAU * R));
const wheelAngle = (t) => (dist(t) / (SPEED * (DRIVE[1] - DRIVE[0]))) * TURNS * TAU;
// The bump rock on the left track: comes in from the front, passes under all three left wheels.
const rockZ = (t) => 3.2 - dist(t) * 1.0;
const bump = (z) => { const d = Math.abs(z - 0) / 0.42; return d >= 1 ? 0 : 0.24 * (0.5 + 0.5 * Math.cos(d * Math.PI)); };
const lift = (t, wz) => bump(wz - rockZ(t));
const bogieAngle = (t) => -Math.atan2(lift(t, WZ[0]) - lift(t, WZ[1]), WZ[0] - WZ[1]);
const rockerAngle = (t) => -Math.atan2((lift(t, WZ[0]) + lift(t, WZ[1])) / 2 - lift(t, WZ[2]), BOGIE_PIV[0] - WZ[2]);

export function buildRover() {
  const scene = new THREE.Group();
  const root = node("rover", scene);
  const M = {
    body: mat("#d8d4ca", { noise: 5, line: "#c3bfb4", every: 8 }),
    deck: mat("#B3AA9D", { noise: 5 }),
    foil: mat("#c9a227", { noise: 8 }),
    dark: mat("#2b2b35", { noise: 3 }),
    leg: mat("#7f8f9a", { noise: 4 }),
    wheel: mat("#9aa3a8", { noise: 5, line: "#6f7a80", every: 4 }),
    tread: mat("#5a6068", { noise: 3 }),
    motor: mat("#c8693a", { noise: 3 }),
    rtg: mat("#3a3a40", { noise: 4 }),
    fin: mat("#5a6068", { noise: 3 }),
    hot: mat("#a8402e", { plain: true, glow: "#5a1408" }),
    lens: mat("#7fd8ff", { plain: true, glow: "#1f4a6e" }),
    dish: mat("#E6E0D2", { noise: 4 }),
    drill: mat("#7E766C", { noise: 3 }),
    mars: mat("#9a4a2a", { noise: 10 }),
    marsDark: mat("#6e3a22", { noise: 8 }),
    rock: mat("#5a3a2a", { noise: 8 }),
    signal: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    orbiter: mat("#c9a227", { noise: 4 }),
    cell: mat("#2a4a8a", { noise: 3, line: "#7fa8d8", every: 4 }),
    dust: mat("#c8693a", { plain: true, glow: "#5a2008", glass: 0.7 }),
    pcb: mat("#2f6b3a", { noise: 3, line: "#3f8a4a", every: 4 }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    batt: mat("#3a6ea8", { noise: 3 }),
    cable: mat("#1c1c22", { plain: true }),
    inside: mat("#8f8a80", { noise: 4 }),
    gear: mat("#4a4a52", { noise: 3 }),
  };

  // 1. BODY: the warm box that holds the computers and batteries, with insulation so the
  // electronics survive nights far below freezing. Everything else bolts on to it. The side facing
  // you is cut away to show what's inside.
  const ch = node("chassis", root);
  const W = 0.05; // wall
  const { x: BX, y0: Y0, y1: Y1, z0: Z0, z1: Z1 } = BODY;
  span(ch, [-BX, Y0, Z0], [BX, Y0 + W, Z1], M.inside); // floor
  span(ch, [-BX, Y0, Z0], [-BX + W, Y1, Z1], M.body); // far side
  span(ch, [-BX, Y0, Z1 - W], [BX, Y1, Z1], M.body); // front
  span(ch, [-BX, Y0, Z0], [BX, Y1, Z0 + W], M.body); // back
  span(ch, [BX - W, Y0, Z0], [BX, Y0 + 0.12, Z1], M.body); // near side: sill,
  span(ch, [BX - W, Y1 - 0.08, Z0], [BX, Y1, Z1], M.body); // top rail,
  for (const z of [Z0 + 0.06, -0.15, Z1 - 0.06]) span(ch, [BX - W, Y0, z - 0.06], [BX, Y1, z + 0.06], M.body); // and posts
  span(ch, [-BX - 0.05, Y1, Z0 - 0.05], [BX + 0.05, Y1 + 0.06, Z1 + 0.05], M.deck);
  span(ch, [-BX + 0.1, Y0 - 0.06, Z0 + 0.1], [BX - 0.1, Y0, Z1 - 0.1], M.foil);
  for (const x of [-0.45, 0, 0.45]) span(ch, [x - 0.12, Y1 + 0.06, -0.6], [x + 0.12, Y1 + 0.14, 0.4], M.dark); // deck equipment
  merge(ch);

  // 2. COMPUTER: the rover's brain, a main computer and an identical backup, with batteries that
  // store the power unit's electricity and a motor controller that drives all ten motors. Wires
  // run out to every wheel, the mast and the arm. Hazard cameras front and back let it drive
  // itself: Earth is minutes away by radio, too far to steer it live.
  const cp = node("computer", root);
  for (const [y, tag] of [[Y0 + 0.16, 0], [Y0 + 0.34, 1]]) {
    span(cp, [0.05, y - 0.07, -0.45], [0.55, y + 0.07, 0.35], M.pcb);
    for (let k = 0; k < 4; k++) box(cp, 0.03, 0.04, 0.06, tag ? M.lens : M.led, 0.56, y, -0.3 + k * 0.15);
  }
  for (const z of [-0.95, -0.7]) span(cp, [0.08, Y0 + W, z - 0.1], [0.55, Y0 + 0.3, z + 0.1], M.batt);
  span(cp, [0.1, Y0 + W, 0.6], [0.5, Y0 + 0.2, 1.0], M.dark); // motor controller
  for (let k = 0; k < 3; k++) box(cp, 0.03, 0.04, 0.05, M.led, 0.51, Y0 + 0.14, 0.68 + k * 0.12);
  // Wiring: batteries to the computers, computers to the motor controller, and out to the legs.
  pipe(cp, [[0.4, Y0 + 0.3, -0.7], [0.4, Y0 + 0.3, -0.45]], 0.03, M.cable, 4);
  pipe(cp, [[0.3, Y0 + 0.1, 0.35], [0.3, Y0 + 0.1, 0.6]], 0.03, M.cable, 4);
  pipe(cp, [[0.2, Y0 + 0.15, 0.6], [-0.4, Y0 + 0.12, 0.3], [-0.68, ROCK_PIV[1], ROCK_PIV[0]]], 0.03, M.cable, 4);
  pipe(cp, [[0.45, Y0 + 0.15, 0.6], [0.66, Y0 + 0.12, 0.3], [0.68, ROCK_PIV[1], ROCK_PIV[0]]], 0.03, M.cable, 4);
  // Hazard cameras: a stereo pair on the front and another on the back.
  for (const [z, d] of [[Z1 + 0.04, 1], [Z0 - 0.04, -1]]) {
    span(cp, [-0.3, Y0 + 0.02, z - 0.04], [0.3, Y0 + 0.12, z + 0.04], M.dark);
    for (const x of [-0.2, 0.2]) cyl(cp, 0.04, 0.06, M.lens, x, Y0 + 0.07, z + d * 0.04, "z", 6);
  }
  merge(cp);

  // 2. SUSPENSION: the rocker-bogie. On each side a long rocker holds the back wheel and a short
  // bogie holds the front two. They pivot, so the wheels can climb rocks while the body stays level.
  const su = node("suspension", root);
  for (const s of [-1, 1]) {
    const side = s < 0 ? "L" : "R";
    const x = s * (BODY.x + 0.12);
    const rk = node(`suspension_rocker${side}`, su, x, ROCK_PIV[1], ROCK_PIV[0]);
    // From the pivot back down to the rear wheel, and forward to the bogie pivot.
    const rel = (z, y) => [0, y - ROCK_PIV[1], z - ROCK_PIV[0]];
    beamTo(rk, rel(ROCK_PIV[0], ROCK_PIV[1]), rel(WZ[2], R + 0.08), 0.09, M.leg);
    beamTo(rk, rel(ROCK_PIV[0], ROCK_PIV[1]), rel(BOGIE_PIV[0], BOGIE_PIV[1]), 0.09, M.leg);
    box(rk, 0.16, 0.16, 0.16, M.dark);
    // The motor wires ride along the top of each leg.
    beamTo(rk, [s * 0.03, 0.07, 0], [s * 0.03, R + 0.15 - ROCK_PIV[1], WZ[2] - ROCK_PIV[0]], 0.03, M.cable);
    beamTo(rk, [s * 0.03, 0.07, 0], [s * 0.03, BOGIE_PIV[1] - ROCK_PIV[1] + 0.07, BOGIE_PIV[0] - ROCK_PIV[0]], 0.03, M.cable);
    // A lever up to the differential link.
    beamTo(rk, [0, 0, 0], [0, 0.32, -0.25], 0.07, M.leg);
    const bg = node(`suspension_bogie${side}`, rk, 0, BOGIE_PIV[1] - ROCK_PIV[1], BOGIE_PIV[0] - ROCK_PIV[0]);
    beamTo(bg, [0, 0, 0], [0, R + 0.08 - BOGIE_PIV[1], WZ[0] - BOGIE_PIV[0]], 0.08, M.leg);
    beamTo(bg, [0, 0, 0], [0, R + 0.08 - BOGIE_PIV[1], WZ[1] - BOGIE_PIV[0]], 0.08, M.leg);
    box(bg, 0.13, 0.13, 0.13, M.dark);
    for (const wz of [WZ[0], WZ[1]]) beamTo(bg, [s * 0.03, 0.07, 0], [s * 0.03, R + 0.15 - BOGIE_PIV[1], wz - BOGIE_PIV[0]], 0.03, M.cable);
    merge(bg);
    merge(rk);
  }
  // The differential bar across the top links the two rockers: one side up, the other down.
  // It turns on a post in the middle of the deck; a link drops from each end to its rocker's lever.
  const DY = BODY.y1 + 0.26;
  const DZ = ROCK_PIV[0] - 0.25;
  cyl(su, 0.05, 2 * BODY.x + 0.24, M.leg, 0, DY, DZ, "x", 6);
  span(su, [-0.1, BODY.y1 + 0.06, DZ - 0.1], [0.1, DY - 0.04, DZ + 0.1], M.dark);
  for (const s of [-1, 1]) {
    beamTo(su, [s * (BODY.x + 0.1), DY, DZ], [s * (BODY.x + 0.12), ROCK_PIV[1] + 0.32, DZ], 0.05, M.dark);
    box(su, 0.08, 0.08, 0.08, M.dark, s * (BODY.x + 0.12), DY, DZ);
  }
  merge(su);

  // 3. WHEELS: six aluminium wheels with cleats, each with its own motor in the hub. The four
  // corner wheels also have steering motors, so the rover can turn on the spot.
  const wl = node("wheels", root);
  for (const s of [-1, 1]) {
    WZ.forEach((z, i) => {
      const w = node(`wheels_${s < 0 ? "L" : "R"}${i}`, wl, s * WX, R, z);
      const sp = node(`wheels_${s < 0 ? "L" : "R"}${i}_spin`, w);
      cyl(sp, R, 0.24, M.wheel, 0, 0, 0, "x", 10);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        box(sp, 0.25, 0.05, 0.06, M.tread, 0, Math.cos(a) * (R + 0.01), Math.sin(a) * (R + 0.01), a);
      }
      merge(sp);
      // Drive motor and gearbox between the leg and the wheel, its axle into the hub.
      cyl(w, 0.13, 0.12, M.motor, -s * 0.2, 0, 0, "x", 10);
      cyl(w, 0.1, 0.06, M.gear, -s * 0.12, 0, 0, "x", 10);
      cyl(w, 0.09, 0.05, M.motor, s * 0.14, 0, 0, "x", 8); // hub cap
      box(w, 0.08, 0.2, 0.14, M.leg, -s * 0.2, 0.12, 0); // bracket up to the leg
      pipe(w, [[-s * 0.22, 0.2, -0.06], [-s * 0.2, 0.08, -0.12]], 0.02, M.cable, 4);
      if (i !== 1) {
        // Steering: a motor on top turns the whole wheel round a vertical pin.
        cyl(w, 0.09, 0.18, M.motor, -s * 0.2, 0.32, 0, "y", 8);
        cyl(w, 0.05, 0.08, M.gear, -s * 0.2, 0.2, 0, "y", 6);
      }
      merge(w);
    });
  }
  merge(wl);

  // 4. POWER: a nuclear battery at the back. Heat from decaying plutonium is turned into
  // electricity day and night, dust storm or not, and its spare heat keeps the body warm.
  const pw = node("power", root);
  const pg = node("power_unit", pw, 0, BODY.y1 - 0.05, BODY.z0 - 0.35);
  pg.rotation.x = -0.55;
  cyl(pg, 0.22, 0.75, M.rtg, 0, 0, 0, "y", 8);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    box(pg, 0.06, 0.7, 0.18, M.fin, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 0, -a, 0);
  }
  cyl(pg, 0.12, 0.08, M.hot, 0, 0.41, 0, "y", 8);
  merge(pg);
  span(pw, [-0.15, BODY.y1 - 0.25, BODY.z0 - 0.2], [0.15, BODY.y1 - 0.05, BODY.z0], M.dark);
  // The power cable runs into the body, to the batteries; warm fluid loops carry spare heat in.
  pipe(pw, [[0.1, BODY.y1 - 0.15, BODY.z0 - 0.2], [0.32, BODY.y0 + 0.2, BODY.z0 - 0.08], [0.32, BODY.y0 + 0.2, BODY.z0 + 0.1]], 0.035, M.cable, 4);
  pipe(pw, [[-0.1, BODY.y1 - 0.1, BODY.z0 - 0.15], [-0.4, BODY.y1 - 0.1, BODY.z0 - 0.05], [-0.4, BODY.y1 - 0.1, BODY.z0 + 0.1]], 0.03, M.hot, 4);
  merge(pw);

  // 5. MAST: a tall camera mast on the front deck. Its head holds stereo cameras that see in 3D,
  // like a pair of eyes, so the rover can plan a safe path.
  const ma = node("mast", root);
  const MX = 0.5;
  const MZ = 0.95;
  cyl(ma, 0.06, 1.25, M.leg, MX, BODY.y1 + 0.62, MZ, "y", 6);
  span(ma, [MX - 0.12, BODY.y1 + 0.06, MZ - 0.12], [MX + 0.12, BODY.y1 + 0.14, MZ + 0.12], M.dark);
  cyl(ma, 0.02, 1.2, M.cable, MX + 0.08, BODY.y1 + 0.66, MZ - 0.02, "y", 4);
  const mh = node("mast_head", ma, MX, BODY.y1 + 1.3, MZ);
  box(mh, 0.42, 0.22, 0.24, M.body);
  for (const dx of [-0.11, 0.11]) cyl(mh, 0.05, 0.05, M.lens, dx, 0.02, 0.13, "z", 6);
  box(mh, 0.1, 0.08, 0.06, M.dark, 0, 0.1, 0.1);
  merge(mh);
  merge(ma);

  // 6. ARM: a robotic arm on the front with a shoulder, an elbow and a turret of tools at the end:
  // a camera for close-ups and a drill that collects rock samples.
  const ar = node("arm", root);
  const sh = node("arm_shoulder", ar, -0.35, BODY.y1 - 0.15, BODY.z1 + 0.05);
  box(sh, 0.18, 0.18, 0.18, M.dark);
  beamTo(sh, [0.05, 0.08, 0.02], [0.5, 0.08, 0.12], 0.025, M.cable);
  beamTo(sh, [0, 0, 0], [0.55, 0, 0.1], 0.1, M.leg);
  const el = node("arm_elbow", sh, 0.55, 0, 0.1);
  box(el, 0.14, 0.14, 0.14, M.dark);
  beamTo(el, [0, 0, 0], [-0.1, 0, 0.45], 0.09, M.leg);
  const tu = node("arm_turret", el, -0.1, 0, 0.45);
  box(tu, 0.28, 0.22, 0.22, M.body);
  const dr = node("arm_drill", tu, 0, -0.12, 0.06);
  cyl(dr, 0.035, 0.3, M.drill, 0, -0.15, 0, "y", 5);
  cyl(tu, 0.05, 0.06, M.lens, 0.1, 0.0, 0.12, "z", 6);
  merge(dr);
  merge(tu);
  merge(el);
  merge(sh);
  merge(ar);

  // 7. ANTENNAS: a flat dish that talks straight to Earth, and a small post antenna that talks to
  // orbiters passing overhead, which relay the data much faster.
  const an = node("antenna", root);
  const hg = node("antenna_dish", an, -0.42, BODY.y1 + 0.32, -0.55);
  cyl(hg, 0.3, 0.05, M.dish, 0, 0, 0, "y", 6);
  box(hg, 0.08, 0.2, 0.08, M.dark, 0, -0.12, 0);
  merge(hg);
  cyl(an, 0.03, 0.5, M.dark, 0.42, BODY.y1 + 0.3, -0.85, "y", 5);
  cyl(an, 0.07, 0.08, M.dish, 0.42, BODY.y1 + 0.58, -0.85, "y", 6);
  merge(an);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Red Mars ground, with pebbles that slide past while the rover drives (its wheels turn the same).
  const gd = node("ground", life);
  span(gd, [-3.2, -0.08, -3.4], [3.2, 0, 4.6], M.mars);
  for (const [x, z, w] of [[-2.4, -2, 1.2], [2.2, 1.5, 1.0], [-1.6, 3.2, 0.9], [2.6, -2.8, 1.1]]) span(gd, [x - w / 2, 0, z - w / 2], [x + w / 2, 0.01, z + w / 2], M.marsDark);
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 1 : -1) * (1.7 + (i % 3) * 0.4);
    const z0 = 4.2 - i * 1.4;
    const p = node(`pebble_${i}`, life, x, 0.06, z0);
    box(p, 0.16, 0.12, 0.14, M.rock);
    tracks.push(track(`pebble_${i}`, "position", DUR, (t) => { const v = (((z0 - dist(t) + 3.4) % 6) + 6) % 6; return [x, 0.06, v - 3.4]; }, 20));
  }
  // The bump rock under the left wheels.
  const br = node("bump_rock", life, -WX, 0, 0);
  const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), M.rock);
  rk.scale.set(1, 0.55, 1.2);
  br.add(rk);
  tracks.push(track("bump_rock", "position", DUR, (t) => [-WX, 0.02, rockZ(t)], 20));
  tracks.push(track("bump_rock", "scale", DUR, (t) => onBetween(t, 0.1, DRIVE[1] + 0.2, 0.4), 20));

  // Wheels turn and ride up the rock; the rocker and bogie on the left tilt to follow.
  for (const s of [-1, 1]) {
    WZ.forEach((z, i) => {
      const n = `wheels_${s < 0 ? "L" : "R"}${i}`;
      tracks.push(track(`${n}_spin`, "rotation", DUR, (t) => [wheelAngle(t), 0, 0], 30));
      if (s < 0) tracks.push(track(n, "position", DUR, (t) => [-WX, R + lift(t, z), z], 30));
    });
  }
  tracks.push(track("suspension_rockerL", "rotation", DUR, (t) => [rockerAngle(t), 0, 0], 30));
  tracks.push(track("suspension_bogieL", "rotation", DUR, (t) => [bogieAngle(t) - rockerAngle(t), 0, 0], 30));

  // The sample rock rolls in to stop in front of the rover as it parks.
  const sr = node("sample_rock", life, 0, 0, 0);
  const sm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), M.rock);
  sm.scale.set(1.2, 0.7, 1);
  sr.add(sm);
  tracks.push(track("sample_rock", "position", DUR, (t) => [-0.25, 0.18, 2.35 + (DRIVE[1] - Math.min(t, DRIVE[1])) * SPEED], 20));
  tracks.push(track("sample_rock", "scale", DUR, (t) => onBetween(t, 0.2, 23.2, 0.6), 20));

  // Look, reach, drill: the mast turns to the rock, the arm unfolds, the drill spins and dust flies.
  const reach = (t) => onBetween(t, 11, 19.5, 1.6);
  tracks.push(track("mast_head", "rotation", DUR, (t) => [0.45 * onBetween(t, 9.5, 20, 1), 0.5 * onBetween(t, 9.5, 20, 1), 0], 20));
  tracks.push(track("arm_shoulder", "rotation", DUR, (t) => [0.55 * reach(t), -0.9 * reach(t), 0], 20));
  tracks.push(track("arm_elbow", "rotation", DUR, (t) => [0.6 * reach(t), 0.9 * reach(t), 0], 20));
  tracks.push(track("arm_turret", "rotation", DUR, (t) => [0.6 * reach(t), 0, 0], 20));
  tracks.push(track("arm_drill", "rotation", DUR, (t) => [0, onBetween(t, 13.5, 17.5, 0.3) ? (t - 13.5) * 30 : 0, 0], 30));
  const ds = node("drill_dust", life, -0.25, 0.42, 2.25);
  for (let i = 0; i < 4; i++) box(ds, 0.12, 0.12, 0.12, M.dust, Math.cos(i * 1.6) * 0.25, 0.05 * i, Math.sin(i * 1.6) * 0.25);
  tracks.push(track("drill_dust", "rotation", DUR, (t) => [0, t * 6, 0], 20));
  tracks.push(track("drill_dust", "scale", DUR, (t) => onBetween(t, 14, 17.5, 0.4), 20));

  // Phone home: the dish tilts up and data streams to an orbiter passing overhead.
  tracks.push(track("antenna_dish", "rotation", DUR, (t) => [0.0, 0, -0.6 * onBetween(t, 18.5, 23.5, 0.8)], 20));
  const ob = node("orbiter", life, 0, 6.5, -1);
  box(ob, 0.6, 0.45, 0.45, M.orbiter);
  for (const s of [-1, 1]) span(ob, [s * 0.32, -0.25, -0.02], [s * 1.6, 0.25, 0.02], M.cell);
  tracks.push(track("orbiter", "position", DUR, (t) => [-5 + 10 * clamp01((t - 17) / 7), 6.5, -1.2], 20));
  tracks.push(track("orbiter", "scale", DUR, (t) => onBetween(t, 17, 23.9, 0.5), 20));
  const up = node("uplink", life);
  tracks.push(...arrowStream("data", up, [[-0.42, BODY.y1 + 0.45, -0.55], [-0.2, 6.1, -1.1]], 4, 1.2, DUR, M.signal, 0.35));
  tracks.push(track("uplink", "scale", DUR, (t) => onBetween(t, 19.2, 23.2, 0.4), 20));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

/** A square beam between two local points (sk.beam, for nodes that will be rotated). */
function beamTo(parent, a, b, w, m) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, A.distanceTo(B), w), m);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  parent.add(mesh);
  return mesh;
}

export const ROVER = {
  id: "rover",
  world: "space",
  build: buildRover,
  clip: "how_it_works",
  available: true,
  display: 4.4,
  views: { explore: [4.2, 3.2, 5.2], how: [5.4, 4.6, 7.2], build: [6.5, 8.5, 10.5] },
  parts: ["chassis", "computer", "suspension", "wheels", "power", "mast", "arm", "antenna"],
  steps: [["chassis"], ["computer"], ["suspension"], ["wheels"], ["power"], ["mast"], ["arm"], ["antenna"]],
  tutorial: { parts: 12, tools: 7, steps: 6 },
};
