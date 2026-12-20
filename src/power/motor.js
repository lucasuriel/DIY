// INDUSTRIAL MOTOR: a three-phase induction motor driving a water pump, built in its real order,
// one node per layer: the baseplate, the stator, the rotor, the frame (its front cut away), the
// cooling fan, the terminal box, the variable-speed drive that feeds it, and the pump it turns.
// Units are metres; the shaft runs along x; +z is the front.
// How It Works (24 s loop): the drive switches on and its screen counts up the speed. Power runs
// down the three cables into the stator, whose three coil groups (red, yellow, blue) light up one
// after another, round and round: that makes a magnetic field that spins (the cyan arrow). The
// field drags the rotor's metal bars round after it, always a little slower (that small "slip" is
// what makes it work), and the shaft turns the pump: blue water arrows flow through the pipes.
// The fan on the back blows cooling air along the fins. Then the drive slows it all to a stop.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";
import { TAU, cablePit, pace, shellX, spin } from "./pk.js";

const DUR = 24;
const SY = 1.0; // shaft height
const MOT = [-1.6, 0.9]; // stator/frame along x
const RF = 0.75; // frame radius
const RUN = [2.5, 7, 18.5, 22.5];
const rotor = spin(...RUN, 30, DUR);
const field = spin(...RUN, 32, DUR); // the field runs a little ahead: slip
const go = pace(...RUN);
const OPEN = 1.6;
const inCut = (a) => Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < OPEN / 2 - 0.05;

export function buildMotor() {
  const scene = new THREE.Group();
  const root = node("motor", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    steel: mat("#6f7a80", { noise: 5 }),
    paint: mat("#3d6a8a", { noise: 5, line: "#335a76", every: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    core: mat("#4a4a52", { noise: 3, line: "#3a3a40", every: 2 }),
    copper: mat("#b0703a", { noise: 4 }),
    alu: mat("#B3AA9D", { noise: 3 }),
    pA: mat("#d04040", { noise: 2 }),
    pB: mat("#e0b040", { noise: 2 }),
    pC: mat("#3a60c0", { noise: 2 }),
    pump: mat("#a8402e", { noise: 4 }),
    pipe: mat("#7f8f9a", { noise: 4 }),
    cable: mat("#1c1c22", { plain: true }),
    cab: mat("#d8d4ca", { noise: 4 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    field: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    water: mat("#6a9aff", { plain: true, glow: "#3a6aff" }),
    air: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.7 }),
    gA: mat("#ff5a4a", { plain: true, glow: "#ff3a2a", glass: 0.75 }),
    gB: mat("#ffd24a", { plain: true, glow: "#ffb020", glass: 0.75 }),
    gC: mat("#6a9aff", { plain: true, glow: "#3a6aff", glass: 0.75 }),
  };

  // 1. BASEPLATE: a steel bed bolted to a concrete block. The motor and pump sit on the same bed so
  // their shafts stay perfectly in line.
  const bs = node("base", root);
  span(bs, [-2.4, 0, -0.9], [3.1, 0.2, 0.9], M.concrete);
  span(bs, [-2.3, 0.2, -0.7], [3.0, 0.3, 0.7], M.steel);
  for (const x of [-2.1, -0.4, 1.2, 2.8]) for (const z of [-0.6, 0.6]) cyl(bs, 0.05, 0.08, M.dark, x, 0.34, z, "y", 6);
  merge(bs);

  // 2. STATOR: a ring of thin iron sheets with copper coils in its slots, in three groups, one for
  // each phase of the supply. Fed in turn, they make a magnetic field that spins.
  const st = node("stator", root);
  const ring = shellX(st, MOT[0] + 0.15, MOT[1] - 0.15, 0.62, M.core, OPEN, 16);
  ring.position.y = SY;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU + 0.26;
    if (inCut(a)) continue;
    box(st, MOT[1] - MOT[0] - 0.2, 0.08, 0.12, [M.pA, M.pB, M.pC][k % 3], (MOT[0] + MOT[1]) / 2, SY + Math.cos(a) * 0.52, Math.sin(a) * 0.52, a, 0, 0);
  }
  for (const x of [MOT[0] + 0.1, MOT[1] - 0.1]) {
    const er = shellX(st, x - 0.06, x + 0.06, 0.56, M.copper, OPEN, 16);
    er.position.y = SY;
  }
  merge(st);

  // 3. ROTOR: the spinning part: an iron drum with aluminium bars through it, joined at both ends
  // by rings, like a hamster wheel (that's why it's called a squirrel cage). No wires go to it:
  // the stator's spinning field pushes currents round the bars and drags it along.
  const ro = node("rotor", root);
  const rs = node("rotor_spin", ro, 0, SY, 0);
  cyl(rs, 0.07, 4.2, M.steel, 0.15, 0, 0, "x", 8);
  cyl(rs, 0.38, MOT[1] - MOT[0] - 0.45, M.core, (MOT[0] + MOT[1]) / 2, 0, 0, "x", 12);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    box(rs, MOT[1] - MOT[0] - 0.35, 0.06, 0.06, M.alu, (MOT[0] + MOT[1]) / 2, Math.cos(a) * 0.38, Math.sin(a) * 0.38, a, 0, 0.12);
  }
  for (const x of [MOT[0] + 0.25, MOT[1] - 0.25]) cyl(rs, 0.4, 0.05, M.alu, x, 0, 0, "x", 12);
  merge(rs);
  merge(ro);

  // 4. FRAME: the cast-iron body, ribbed with fins to shed heat, with end shields holding the
  // bearings and feet bolted to the base. Its front is cut away here.
  const fr = node("frame", root);
  const sh = shellX(fr, MOT[0], MOT[1], RF, M.paint, OPEN, 16, M.dark);
  sh.position.y = SY;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU;
    if (inCut(a)) continue;
    box(fr, MOT[1] - MOT[0], 0.1, 0.03, M.paint, (MOT[0] + MOT[1]) / 2, SY + Math.cos(a) * (RF + 0.05), Math.sin(a) * (RF + 0.05), a, 0, 0);
  }
  for (const x of [MOT[0] - 0.05, MOT[1] + 0.05]) {
    cyl(fr, RF, 0.1, M.paint, x, SY, 0, "x", 16);
    cyl(fr, 0.14, 0.14, M.dark, x + (x < 0 ? -0.08 : 0.08), SY, 0, "x", 8); // bearing housing
  }
  for (const x of [MOT[0] + 0.3, MOT[1] - 0.3]) for (const z of [-0.55, 0.55]) span(fr, [x - 0.15, 0.3, z - 0.12], [x + 0.15, SY - 0.5, z + 0.12], M.paint);
  merge(fr);

  // 5. FAN: a fan on the back end of the shaft, inside a grilled cowl, blows air along the fins.
  const fn = node("fan", root);
  const cowl = shellX(fn, MOT[0] - 0.65, MOT[0] - 0.1, RF + 0.02, M.paint, OPEN, 16, M.dark);
  cowl.position.y = SY;
  for (let k = 0; k < 6; k++) box(fn, 0.03, 2 * RF - 0.1, 0.04, M.dark, MOT[0] - 0.66, SY, -RF + 0.15 + k * 0.25);
  const fb = node("fan_spin", fn, MOT[0] - 0.35, SY, 0);
  for (let k = 0; k < 6; k++) box(fb, 0.08, 0.6, 0.12, M.dark, 0, 0.3, 0, (k / 6) * TAU, 0, 0).geometry.translate(0, 0, 0);
  merge(fb);
  merge(fn);

  // 6. TERMINAL BOX: where the three supply cables are connected to the three coil groups.
  const tb = node("terminal", root);
  span(tb, [-0.65, SY + RF - 0.05, -0.3], [-0.05, SY + RF + 0.35, 0.3], M.paint);
  for (let k = 0; k < 3; k++) cyl(tb, 0.04, 0.08, M.copper, -0.55 + k * 0.2, SY + RF + 0.39, 0.0, "y", 6);
  [M.pA, M.pB, M.pC].forEach((mm, k) => pipe(tb, [[-0.55 + k * 0.2, SY + RF + 0.4, 0.0], [-0.55 + k * 0.2, SY + RF + 0.6, -0.1 - k * 0.08], [-2.6, SY + RF + 0.6, -0.1 - k * 0.08]], 0.04, mm, 4));
  merge(tb);

  // 7. DRIVE: a variable-speed drive. It turns the grid's fixed supply into one whose speed it can
  // change, so the motor starts gently and runs only as fast as the pump needs, saving energy.
  const dv = node("drive", root);
  span(dv, [-3.3, 0.2, -0.6], [-2.5, 2.4, 0.2], M.cab);
  span(dv, [-3.15, 1.6, 0.2], [-2.65, 2.0, 0.22], M.screen);
  for (let k = 0; k < 3; k++) box(dv, 0.06, 0.06, 0.02, M.led, -3.05 + k * 0.15, 1.35, 0.22);
  for (let y = 0.4; y < 1.2; y += 0.12) span(dv, [-3.15, y, 0.2], [-2.65, y + 0.05, 0.22], M.steel);
  [0, 1, 2].forEach((k) => pipe(dv, [[-2.6, SY + RF + 0.6, -0.1 - k * 0.08], [-2.5, SY + RF + 0.6, -0.1 - k * 0.08]], 0.04, M.cable, 4));
  // The supply from the grid comes up out of a cable pit into the bottom of the drive.
  pipe(dv, [[-2.9, 0.2, -0.45], [-2.9, 0.12, -1.1], [-3.4, 0.1, -1.4]], 0.06, M.cable, 4);
  cablePit(dv, -3.4, -1.4, M.concrete, M.steel, 0.5, 0.5);
  merge(dv);

  // 8. LOAD: a flexible coupling joins the motor's shaft to a water pump. Its spinning impeller
  // flings water outwards, sucking more in at the middle and pushing it up the outlet pipe.
  const ld = node("load", root);
  const cp = node("load_coupling", ld, 1.3, SY, 0);
  cyl(cp, 0.2, 0.3, M.dark, 0, 0, 0, "x", 8);
  for (let k = 0; k < 4; k++) box(cp, 0.32, 0.08, 0.08, M.pB, 0, Math.cos((k / 4) * TAU) * 0.16, Math.sin((k / 4) * TAU) * 0.16);
  merge(cp);
  span(ld, [1.6, 0.3, -0.35], [2.6, SY - 0.5, 0.35], M.steel);
  const pc = shellX(ld, 1.75, 2.45, 0.55, M.pump, 1.2, 14, M.dark);
  pc.position.y = SY;
  for (const x of [1.75, 2.45]) cyl(ld, 0.55, 0.06, M.pump, x, SY, 0, "x", 14);
  const im = node("load_impeller", ld, 2.1, SY, 0);
  for (let k = 0; k < 6; k++) box(im, 0.4, 0.42, 0.06, M.alu, 0, 0.21, 0, (k / 6) * TAU, 0, 0);
  merge(im);
  pipe(ld, [[2.8, SY, 0], [3.85, SY, 0]], 0.18, M.pipe, 8); // suction in, from the sump
  pipe(ld, [[2.1, SY + 0.5, -0.2], [2.1, SY + 1.6, -0.2], [3.4, SY + 1.6, -0.2], [3.4, SY + 1.6, -1.2], [3.85, SY + 1.6, -1.2]], 0.15, M.pipe, 8); // outlet, up to the header tank
  // The sump the pump draws from, and the raised header tank it fills; an overflow pipe runs back
  // down to the sump, so the test loop goes round and round.
  cyl(ld, 0.48, 1.5, M.pump, 4.3, 0.75, 0, "y", 14);
  cyl(ld, 0.5, 0.06, M.steel, 4.3, 1.5, 0, "y", 14);
  for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) span(ld, [4.3 + dx - 0.05, 0, -1.2 + dz - 0.05], [4.3 + dx + 0.05, SY + 1.05, -1.2 + dz + 0.05], M.steel);
  cyl(ld, 0.48, 1.1, M.pump, 4.3, SY + 1.6, -1.2, "y", 14);
  cyl(ld, 0.5, 0.06, M.steel, 4.3, SY + 2.15, -1.2, "y", 14);
  pipe(ld, [[4.3, SY + 1.05, -1.2], [4.3, 1.75, -1.2], [4.3, 1.75, -0.2], [4.3, 1.5, -0.2]], 0.09, M.pipe, 6);
  cyl(ld, 0.2, 0.25, M.pump, 2.6, SY, 0, "x", 8);
  merge(ld);

  // An electrician checks the drive's settings on a tablet.
  const cw = node("crew", root);
  const lead = worker("motor_tech", cw, -2.4, 1.3, -2.6, { tablet: true, skin: 2 });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));

  for (const id of ["rotor_spin", "load_coupling", "load_impeller", "fan_spin"]) tracks.push(track(id, "rotation", DUR, (t) => [rotor(t), 0, 0], 30));

  // Power from the drive down the three cables.
  const pw = node("power", life);
  [0, 1, 2].forEach((k) => tracks.push(...arrowStream(`p${k}`, pw, [[-2.5, SY + RF + 0.66, -0.1 - k * 0.08], [-0.55 + k * 0.2, SY + RF + 0.66, -0.1 - k * 0.08], [-0.55 + k * 0.2, SY + RF + 0.4, 0.0]], 2, 1.5, DUR, M.power, 0.25)));
  tracks.push(track("power", "scale", DUR, (t) => (go(t) > 0.05 ? 1 : 0), 20));
  // The three coil groups light in turn: the spinning field.
  [M.gA, M.gB, M.gC].forEach((mm, ph) => {
    const n = node(`phase_${ph}`, life);
    for (let k = ph; k < 12; k += 3) {
      const a = (k / 12) * TAU + 0.26;
      if (inCut(a)) continue;
      box(n, MOT[1] - MOT[0] - 0.16, 0.12, 0.16, mm, (MOT[0] + MOT[1]) / 2, SY + Math.cos(a) * 0.52, Math.sin(a) * 0.52, a, 0, 0);
    }
    tracks.push(track(`phase_${ph}`, "scale", DUR, (t) => (go(t) > 0.2 && Math.cos(field(t) - (ph * TAU) / 3) > 0.5 ? 1 : 0), 30));
  });
  // The field itself: a cyan arrow spinning round the gap, a little ahead of the rotor.
  const fd = node("field", life, (MOT[0] + MOT[1]) / 2 + 0.9, SY, 0);
  box(fd, 0.05, 0.42, 0.06, M.field, 0, 0.2, 0);
  cyl(fd, 0.1, 0.16, M.field, 0, 0.46, 0, "y", 4, 0.001);
  tracks.push(track("field", "rotation", DUR, (t) => [field(t), 0, 0], 30));
  tracks.push(track("field", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 20));
  // Water through the pump, and cooling air along the fins.
  const wt = node("water", life);
  tracks.push(...arrowStream("w", wt, [[3.6, SY, 0], [2.4, SY, 0], [2.1, SY + 0.2, -0.1], [2.1, SY + 1.6, -0.2], [3.4, SY + 1.6, -0.2]], 5, 2, DUR, M.water, 0.32));
  tracks.push(track("water", "scale", DUR, (t) => (go(t) > 0.4 ? 1 : 0), 20));
  const ai = node("cooling_air", life);
  for (const a of [0.0, 2.1, 4.2]) tracks.push(...arrowStream(`air${a}`.replace(".", "n"), ai, [[MOT[0] - 0.1, SY + Math.cos(a) * (RF + 0.2), Math.sin(a) * (RF + 0.2)], [MOT[1], SY + Math.cos(a) * (RF + 0.2), Math.sin(a) * (RF + 0.2)]], 2, 2, DUR, M.air, 0.22));
  tracks.push(track("cooling_air", "scale", DUR, (t) => (go(t) > 0.4 ? 1 : 0), 20));
  // The drive's screen: a bar that shows the speed.
  const sb = node("speed", life, -2.64, 1.65, 0.0);
  sb.rotation.y = 0;
  const mesh = box(sb, 0.01, 0.3, 0.06, M.power, 0, 0.15, 0.0);
  mesh.position.set(0, 0.15, 0);
  tracks.push(track("speed", "scale", DUR, (t) => [1, Math.max(0.03, go(t)), 1], 20));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const MOTOR = {
  id: "motor",
  world: "power",
  build: buildMotor,
  clip: "how_it_works",
  available: true,
  display: 5.6,
  views: { explore: [2.4, 3.0, 6.8], how: [0.4, 3.0, 7.8], build: [7.5, 9.5, 11.5] },
  parts: ["base", "stator", "rotor", "frame", "fan", "terminal", "drive", "load"],
  steps: [["base"], ["stator"], ["rotor"], ["frame"], ["fan"], ["terminal"], ["drive"], ["load"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
};
