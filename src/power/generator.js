// GENERATOR: a power-station turbine-generator, built in its real order, one node per layer. Steam
// spins a turbine; the turbine spins the rotor, an electromagnet, inside the stator's copper coils;
// the spinning magnet makes electricity flow in the coils. The front is cut away so the turbine
// blades, rotor poles and coils can be seen. Units are metres; the shaft runs along x; +z is the
// front.
// How It Works (24 s loop): the steam valve opens and white steam arrows run into the turbine. The
// shaft spins up. The exciter feeds the rotor's coils so its poles glow lime: it's now a magnet.
// As each pole sweeps past, the stator's three coil groups (red, yellow, blue) light up in turn:
// that's three-phase electricity. Lime arrows leave the output cables towards the transformer, and
// the control screen's bars rise to full. Then the valve closes and it all spins down.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";
import { TAU, alongX, cablePit, clamp01, pace, shellX, smooth, spin } from "./pk.js";

const DUR = 24;
const SY = 1.5; // shaft height
const T = [-3.4, -1.3]; // turbine casing along x
const S = [-0.9, 1.8]; // stator along x
const RS = 1.25; // stator frame radius
const EX = [2.3, 3.0]; // exciter
const RUN = [3, 7.5, 19, 22.5]; // valve opens, full speed, valve closes, stopped
const turn = spin(...RUN, 36, DUR);
const go = pace(...RUN);
const OPEN = 1.7; // front cutaway, radians
// A coil at angle a (y = cos a, z = sin a) sits in the cutaway if it faces the front (+z).
const inCut = (a) => Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < OPEN / 2 - 0.05;

export function buildGenerator() {
  const scene = new THREE.Group();
  const root = node("generator", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    steel: mat("#6f7a80", { noise: 5 }),
    dark: mat("#2b2b35", { noise: 3 }),
    paint: mat("#3d6a8a", { noise: 5, line: "#335a76", every: 8 }),
    turb: mat("#9aa3a8", { noise: 4 }),
    blade: mat("#c3ccd0", { noise: 3 }),
    core: mat("#4a4a52", { noise: 4, line: "#3a3a40", every: 2 }),
    copper: mat("#b0703a", { noise: 4 }),
    pole: mat("#7f8f9a", { noise: 4 }),
    pipe: mat("#B3AA9D", { noise: 3 }),
    hot: mat("#a8402e", { noise: 3 }),
    cable: mat("#1c1c22", { plain: true }),
    pA: mat("#d04040", { noise: 2 }),
    pB: mat("#e0b040", { noise: 2 }),
    pC: mat("#3a60c0", { noise: 2 }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    steam: mat("#E6E0D2", { plain: true, glow: "#7E766C" }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    field: mat("#39FF14", { plain: true, glow: "#39FF14", glass: 0.6 }),
    gA: mat("#ff5a4a", { plain: true, glow: "#ff3a2a", glass: 0.75 }),
    gB: mat("#ffd24a", { plain: true, glow: "#ffb020", glass: 0.75 }),
    gC: mat("#6a9aff", { plain: true, glow: "#3a6aff", glass: 0.75 }),
  };

  // 1. BASE: a heavy concrete block with steel bearing pedestals. The machine weighs as much as a
  // few houses and spins 50 times a second, so it needs a base that never moves.
  const bs = node("base", root);
  span(bs, [-3.8, 0, -1.3], [3.6, 0.45, 1.3], M.concrete);
  for (const x of [-3.55, -1.1, 2.05, 3.25]) {
    span(bs, [x - 0.18, 0.45, -0.35], [x + 0.18, SY - 0.15, 0.35], M.steel);
    cyl(bs, 0.2, 0.32, M.dark, x, SY, 0, "x", 10); // bearing
  }
  merge(bs);

  // 2. TURBINE: high-pressure steam from the boiler blasts through rings of blades and spins them.
  // The rings get bigger along the way because the steam spreads out as it loses pressure.
  const tb = node("turbine", root);
  shellX(tb, T[0], T[1], 0.95, M.turb, OPEN, 16, M.dark);
  for (const x of T) cyl(tb, 0.97, 0.08, M.steel, x, SY, 0, "x", 16);
  // Steam in from the top, out of the bottom to the condenser.
  // Steam arrives from the boiler house along a pipe from the back, held up on a steel stand.
  pipe(tb, [[-2.95, 0.0, -2.4], [-2.95, 4.0, -2.4], [-2.95, 4.0, -0.3], [-2.95, SY + 0.9, -0.3]], 0.16, M.hot, 6);
  cyl(tb, 0.3, 0.12, M.steel, -2.95, 0.06, -2.4, "y", 10);
  span(tb, [-3.1, 0, -2.0], [-2.8, 3.84, -1.85], M.steel);
  span(tb, [-3.1, 3.7, -2.0], [-2.8, 3.84, -1.6], M.steel);
  cyl(tb, 0.24, 0.3, M.dark, -2.95, 2.95, -0.3, "y", 8); // control valve
  pipe(tb, [[-1.65, SY - 0.9, -0.2], [-1.65, 0.5, -0.2]], 0.22, M.pipe, 6);
  const tspin = node("turbine_spin", tb, 0, SY, 0);
  [[-3.1, 0.5], [-2.6, 0.62], [-2.1, 0.75], [-1.6, 0.86]].forEach(([x, r]) => {
    cyl(tspin, 0.32, 0.08, M.steel, x, 0, 0, "x", 10);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      box(tspin, 0.06, r - 0.3, 0.16, M.blade, x, Math.cos(a) * (r + 0.3) / 2 + Math.cos(a) * 0.0, Math.sin(a) * (r + 0.3) / 2, a, 0, 0.35);
    }
  });
  merge(tspin);
  merge(tb);

  // 3. ROTOR: the spinning electromagnet on the shaft, with four iron poles wrapped in copper
  // coils. The same shaft runs from the turbine, through the stator, to the exciter.
  const ro = node("rotor", root);
  const rspin = node("rotor_spin", ro, 0, SY, 0);
  cyl(rspin, 0.14, EX[1] - T[0] + 0.3, M.steel, (T[0] + EX[1]) / 2, 0, 0, "x", 8);
  cyl(rspin, 0.45, S[1] - S[0] - 0.4, M.core, (S[0] + S[1]) / 2, 0, 0, "x", 12);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU;
    const p = node(`rotor_pole${k}`, rspin);
    p.rotation.x = a;
    box(p, S[1] - S[0] - 0.5, 0.18, 0.42, M.pole, (S[0] + S[1]) / 2, 0.58, 0);
    box(p, S[1] - S[0] - 0.7, 0.12, 0.5, M.copper, (S[0] + S[1]) / 2, 0.46, 0);
    merge(p);
  }
  // Two slip rings carry the exciter's current onto the spinning coils.
  for (const x of [1.95, 2.1]) cyl(rspin, 0.2, 0.08, M.copper, x, 0, 0, "x", 10);
  merge(rspin);
  merge(ro);

  // 4. STATOR: the still part round the rotor: a stack of thin iron rings with copper coils laid in
  // its slots. As the rotor's poles sweep past, electricity is pushed round these coils.
  const st = node("stator", root);
  const sh = shellX(st, S[0], S[1], RS, M.paint, OPEN, 16, M.dark);
  sh.position.y = SY;
  const ring = shellX(st, S[0] + 0.1, S[1] - 0.1, 1.02, M.core, OPEN, 16, M.core);
  ring.position.y = SY;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU + 0.26;
    if (inCut(a)) continue; // in the cutaway
    const mm = [M.pA, M.pB, M.pC][k % 3];
    box(st, S[1] - S[0] + 0.1, 0.1, 0.14, mm, (S[0] + S[1]) / 2, SY + Math.cos(a) * 0.82, Math.sin(a) * 0.82, a, 0, 0);
  }
  for (const x of [S[0] - 0.02, S[1] + 0.02]) {
    const er = shellX(st, x - 0.07, x + 0.07, 0.92, M.copper, OPEN, 16);
    er.position.y = SY;
  }
  for (const x of [S[0] + 0.3, S[1] - 0.3]) span(st, [x - 0.15, 0.45, -1.1], [x + 0.15, SY - 0.6, 1.1], M.steel); // feet
  merge(st);

  // 5. EXCITER: a small generator on the end of the shaft. It makes the steady current that turns
  // the rotor into a magnet, fed in through brushes on the slip rings.
  const ex = node("exciter", root);
  shellX(ex, EX[0], EX[1], 0.48, M.paint, 0, 12);
  for (const x of EX) cyl(ex, 0.5, 0.06, M.steel, x, SY, 0, "x", 12);
  for (const x of [1.95, 2.1]) span(ex, [x - 0.05, SY + 0.2, -0.06], [x + 0.05, SY + 0.36, 0.06], M.dark); // brushes
  pipe(ex, [[1.95, SY + 0.36, 0], [2.0, SY + 0.6, 0.1], [2.4, SY + 0.55, 0.1]], 0.025, M.cable, 4);
  merge(ex);

  // 6. COOLER: spinning magnets and current heat the machine up. A fan pushes air through the
  // stator and across water-cooled fins in the box on top.
  const co = node("cooler", root);
  span(co, [-0.6, SY + RS - 0.05, -0.7], [1.5, SY + RS + 0.7, 0.7], M.paint);
  for (let x = -0.45; x < 1.45; x += 0.18) span(co, [x - 0.03, SY + RS + 0.7, -0.68], [x + 0.03, SY + RS + 0.78, 0.68], M.steel);
  pipe(co, [[1.5, SY + RS + 0.45, 0.4], [2.0, SY + RS + 0.45, 0.4], [2.0, 0.45, 0.9]], 0.06, M.pC, 5);
  pipe(co, [[1.5, SY + RS + 0.2, 0.55], [2.15, SY + RS + 0.2, 0.55], [2.15, 0.45, 1.05]], 0.06, M.pA, 5);
  merge(co);

  // 7. OUTPUT: three thick cables, one for each phase, leave a terminal box on the back and run
  // down into a trench towards the transformer.
  const ou = node("output", root);
  span(ou, [0.0, SY - 0.4, -RS - 0.5], [0.9, SY + 0.5, -RS + 0.05], M.dark);
  [M.pA, M.pB, M.pC].forEach((mm, i) => {
    const x = 0.15 + i * 0.3;
    cyl(ou, 0.06, 0.25, M.hot, x, SY - 0.4, -RS - 0.3, "y", 6);
    pipe(ou, [[x, SY - 0.5, -RS - 0.3], [x, 0.5, -RS - 0.6], [x - 0.3, 0.1, -RS - 0.9], [1.5, 0.1, -RS - 0.9]], 0.07, mm, 5);
  });
  // The cables dive into a pit and run underground to the transformer.
  cablePit(ou, 1.75, -RS - 0.9, M.concrete, M.steel, 0.6, 0.6);
  merge(ou);

  // 8. CONTROLS: the governor and voltage regulator. The governor opens and closes the steam valve
  // to keep the speed exact; the regulator sets the exciter's current to keep the voltage steady.
  const ct = node("controls", root);
  span(ct, [3.9, 0, -1.6], [4.8, 2.2, -0.6], M.dark);
  span(ct, [3.88, 1.3, -1.4], [3.9, 1.95, -0.8], M.screen);
  for (let k = 0; k < 3; k++) box(ct, 0.02, 0.06, 0.06, M.led, 3.87, 0.9, -1.35 + k * 0.2);
  // To the steam valve: down to the floor, along the back of the base, up to the valve.
  pipe(ct, [[4.3, 0.3, -1.6], [3.7, 0.08, -1.7], [-3.25, 0.08, -1.7], [-3.25, 2.95, -1.7], [-3.25, 2.95, -0.45], [-3.15, 2.95, -0.35]], 0.04, M.cable, 4);
  pipe(ct, [[3.9, 0.6, -1.1], [2.7, 0.6, -0.9], [2.65, SY - 0.4, -0.3]], 0.04, M.cable, 4);
  merge(ct);

  // An engineer watches the governor's screen; a technician checks the bearings.
  const cw = node("crew", root);
  const lead = worker("gen_eng", cw, 3.4, -0.2, -1.9, { vest: null, hat: "#E6E0D2", shirt: "#3a60c0", tablet: true });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0, side: -1 }));

  // Everything on the shaft spins together.
  for (const id of ["turbine_spin", "rotor_spin"]) tracks.push(track(id, "rotation", DUR, (t) => [turn(t), 0, 0], 30));

  // Steam: down the inlet, along through the blades, out to the condenser.
  const sm = node("steam", life);
  tracks.push(...arrowStream("st", sm, [[-2.95, 4.4, -0.3], [-2.95, SY + 0.3, -0.3], [-3.2, SY + 0.3, 0.55], [-1.5, SY - 0.2, 0.55], [-1.65, SY - 0.9, -0.2], [-1.65, 0.3, -0.2]], 5, 2, DUR, M.steam, 0.35));
  tracks.push(track("steam", "scale", DUR, (t) => onBetween(t, RUN[0], RUN[2] + 0.5, 0.6), 20));
  // The rotor becomes a magnet: a lime glow on its poles while the exciter runs.
  const fg = node("field", life, 0, SY, 0);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU;
    const p = node(`field_${k}`, fg);
    p.rotation.x = a;
    box(p, S[1] - S[0] - 0.45, 0.2, 0.46, M.field, (S[0] + S[1]) / 2, 0.6, 0);
  }
  tracks.push(track("field", "rotation", DUR, (t) => [turn(t), 0, 0], 30));
  tracks.push(track("field", "scale", DUR, (t) => onBetween(t, RUN[0] + 1, RUN[3] - 0.3, 0.5), 20));
  // Three phases: each coil group glows as a pole passes it, one after another.
  [M.gA, M.gB, M.gC].forEach((mm, ph) => {
    const n = node(`phase_${ph}`, life);
    for (let k = ph; k < 12; k += 3) {
      const a = (k / 12) * TAU + 0.26;
      if (inCut(a)) continue;
      box(n, S[1] - S[0] + 0.14, 0.14, 0.18, mm, (S[0] + S[1]) / 2, SY + Math.cos(a) * 0.82, Math.sin(a) * 0.82, a, 0, 0);
    }
    tracks.push(track(`phase_${ph}`, "scale", DUR, (t) => {
      // Four poles: each phase peaks twice per turn, a third of a cycle after the one before.
      return go(t) > 0.3 && Math.cos(2 * turn(t) - (ph * TAU) / 3) > 0.5 ? 1 : 0;
    }, 30));
  });
  // Electricity out along the three cables, and the control screen's bars.
  const out = node("out", life);
  [0, 1, 2].forEach((i) => {
    const x = 0.15 + i * 0.3;
    tracks.push(...arrowStream(`pw${i}`, out, [[x, SY - 0.5, -RS - 0.3], [x, 0.5, -RS - 0.6], [x - 1.5, 0.12, -RS - 0.9], [x - 4.0, 0.12, -RS - 0.9]], 3, 2, DUR, M.power, 0.3));
  });
  tracks.push(track("out", "scale", DUR, (t) => onBetween(t, RUN[1] - 1, RUN[2] + 1.5, 0.6), 20));
  const bars = node("bars", life, 3.86, 1.35, -1.1);
  [0, 1, 2].forEach((i) => {
    const b = node(`bar_${i}`, bars, 0, 0, -0.18 + i * 0.18);
    box(b, 0.02, 0.5, 0.1, M.power, 0, 0.25, 0);
    tracks.push(track(`bar_${i}`, "scale", DUR, (t) => [1, Math.max(0.02, go(t) * (0.92 + 0.08 * Math.sin(t * 3 + i))), 1], 20));
  });

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const GENERATOR = {
  id: "generator",
  world: "power",
  build: buildGenerator,
  clip: "how_it_works",
  available: true,
  display: 5.6,
  views: { explore: [3.0, 3.4, 7.4], how: [1.0, 3.6, 8.6], build: [7.5, 9.5, 11.5] },
  parts: ["base", "turbine", "rotor", "stator", "exciter", "cooler", "output", "controls"],
  steps: [["base"], ["turbine"], ["rotor"], ["stator"], ["exciter"], ["cooler"], ["output"], ["controls"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
