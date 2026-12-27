// DC MOTOR: the small brushed motor inside toys, drones, fans and robot joints, on a thrust test
// stand (the kind used to test drone motors), built in its real order, one node per layer: the
// stand, the steel can, the two magnets, the armature (iron arms wound with copper coils), the
// commutator, the brushes, the end cap, the propeller and the battery pack. Units are metres at
// toy scale x 20; the shaft runs along x; +z is the front, cut away so the inside shows.
// How It Works (12 s loop): current runs from the battery up the red wire, through a brush into
// the commutator and round whichever coils it is touching; those coils light up and become
// magnets, pulled round by the can's magnets. Just as they line up, the commutator switches the
// current to the next coils, so the armature never stops turning. The propeller pushes air.
// TRY IT: the same motor in a challenge: pick the battery, the magnet and the coil, then run it
// and see whether it spins fast enough to lift a drone without cooking its coils (see TRYIT below).
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, track } from "../structures/sk.js";
import { TAU, pace, shellX, spin } from "../power/pk.js";

const DUR = 12;
const SY = 0.95; // shaft height
const CAN = [-0.8, 0.8]; // can along x
const RC = 0.55; // can radius
const OPEN = 1.5; // front cut, radians
const RUN = [1, 2.5, 9.5, 11.2];
const rotor = spin(...RUN, 26, DUR);
const go = pace(...RUN);
const ARMS = [0, TAU / 3, (2 * TAU) / 3];

/** A curved strip round the x axis from x0 to x1, from angle a0 for len radians (0 faces +z, pi/2 faces down). */
function arcX(parent, x0, x1, r0, r1, m, a0, len) {
  const n = new THREE.Group();
  n.rotation.z = -Math.PI / 2;
  parent.add(n);
  const pts = [[r0, x0], [r1, x0], [r1, x1], [r0, x1], [r0, x0]].map(([r, y]) => new THREE.Vector2(r, y));
  n.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 8, a0, len), m));
  return n;
}

export function buildDCMotor() {
  const scene = new THREE.Group();
  const root = node("dcmotor", scene);
  const M = {
    wood: mat("#9a6a3e", { noise: 7, line: "#86592f", every: 3 }),
    steel: mat("#8c959b", { noise: 5 }),
    dark: mat("#2b2b35", { noise: 3 }),
    iron: mat("#4f535c", { noise: 3, line: "#3d4048", every: 2 }),
    copper: mat("#c27a3a", { noise: 5, line: "#a5652c", every: 2 }),
    brass: mat("#d0a040", { noise: 3 }),
    carbon: mat("#1e1e24", { noise: 2 }),
    north: mat("#c8443a", { noise: 3 }),
    south: mat("#3a60c0", { noise: 3 }),
    cap: mat("#E6E0D2", { noise: 3 }),
    prop: mat("#39FF14", { noise: 2 }),
    cell: mat("#3d8a4a", { noise: 3, line: "#2f6e3a", every: 4 }),
    red: mat("#d03a2a", { plain: true }),
    black: mat("#1c1c22", { plain: true }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    air: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.6 }),
    live: mat("#ffb84a", { plain: true, glow: "#ff9a20", glass: 0.8 }),
    hot: mat("#ff4a2a", { plain: true, glow: "#ff2a10", glass: 0.85 }),
    smoke: mat("#8a8a90", { plain: true, glass: 0.7 }),
    lift: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. STAND: a wooden block with a steel strap that clamps the motor, like a drone thrust stand.
  const st = node("stand", root);
  span(st, [-1.5, 0, -0.6], [1.1, 0.22, 0.6], M.wood);
  for (const x of [-0.5, 0.5]) {
    span(st, [x - 0.08, 0.22, -0.62], [x + 0.08, SY, -0.5], M.steel);
    span(st, [x - 0.08, 0.22, 0.5], [x + 0.08, SY - 0.35, 0.62], M.steel);
    const strap = arcX(st, x - 0.08, x + 0.08, RC + 0.01, RC + 0.05, M.steel, Math.PI * 0.35, Math.PI * 1.3);
    strap.position.y = SY;
  }
  merge(st);

  // 2. CAN: the steel case. It also carries the magnets' pull round from one to the other.
  const cn = node("can", root);
  const shell = shellX(cn, CAN[0], CAN[1], RC, M.steel, OPEN, 16, M.dark);
  shell.position.y = SY;
  cyl(cn, RC, 0.06, M.steel, CAN[1] + 0.03, SY, 0, "x", 16); // front face
  cyl(cn, 0.1, 0.12, M.brass, CAN[1] + 0.1, SY, 0, "x", 8); // front bearing
  merge(cn);

  // 3. MAGNETS: two curved permanent magnets glued inside the can, north on top, south below.
  const mg = node("magnets", root);
  arcX(mg, CAN[0] + 0.08, CAN[1] - 0.08, 0.44, RC - 0.02, M.north, Math.PI * 1.5 - 0.85, 1.7).position.y = SY;
  arcX(mg, CAN[0] + 0.08, CAN[1] - 0.08, 0.44, RC - 0.02, M.south, Math.PI * 0.5 - 0.85, 1.7).position.y = SY;
  merge(mg);

  // 4. ARMATURE: the part that spins: three iron arms on the shaft, each wound with a copper coil.
  // Current in a coil makes it a magnet, pulled round by the can's magnets.
  const ar = node("armature", root);
  const as = node("armature_spin", ar, 0, SY, 0);
  cyl(as, 0.05, 3.1, M.steel, 0.15, 0, 0, "x", 8); // the shaft
  for (const [k, a] of ARMS.entries()) {
    const arm = node(`arm_${k}`, as);
    box(arm, 1.1, 0.2, 0.12, M.iron, 0, Math.cos(a) * 0.18, Math.sin(a) * 0.18, a, 0, 0);
    box(arm, 1.1, 0.07, 0.34, M.iron, 0, Math.cos(a) * 0.37, Math.sin(a) * 0.37, a, 0, 0); // pole shoe
    box(arm, 0.8, 0.16, 0.22, M.copper, 0, Math.cos(a) * 0.22, Math.sin(a) * 0.22, a, 0, 0); // the coil
    merge(arm);
    // A glow over the coil while current flows in it (How It Works), and a red one when it overheats (TRY IT).
    const live = node(`coil_live_${k}`, as);
    box(live, 0.84, 0.19, 0.25, M.live, 0, Math.cos(a) * 0.22, Math.sin(a) * 0.22, a, 0, 0);
    live.scale.setScalar(0);
    const hot = node(`coil_hot_${k}`, as);
    box(hot, 0.86, 0.21, 0.27, M.hot, 0, Math.cos(a) * 0.22, Math.sin(a) * 0.22, a, 0, 0);
    hot.scale.setScalar(0);
  }
  merge(as);

  // 5. COMMUTATOR: three copper segments on the shaft, with gaps between them. As it turns, it
  // swaps which coils the current flows through, so the pull always keeps going the same way.
  const co = node("commutator", root);
  const cs = node("commutator_spin", co, 0, SY, 0);
  for (const a of ARMS) {
    const seg = arcX(cs, CAN[0] - 0.38, CAN[0] - 0.1, 0.05, 0.13, M.copper, a + 0.15, TAU / 3 - 0.3);
    seg.position.y = 0;
  }
  merge(cs);

  // 6. BRUSHES: two carbon blocks pressed onto the commutator by springs: the sliding contacts
  // that let current reach a part that never stops turning.
  const br = node("brushes", root);
  for (const s of [1, -1]) {
    box(br, 0.16, 0.18, 0.16, M.carbon, CAN[0] - 0.24, SY + s * 0.22, 0);
    for (let k = 0; k < 4; k++) box(br, 0.12, 0.025, 0.12, M.steel, CAN[0] - 0.24, SY + s * (0.34 + k * 0.05), 0); // spring
    box(br, 0.2, 0.04, 0.2, M.brass, CAN[0] - 0.24, SY + s * 0.55, 0);
  }
  merge(br);

  // 7. END CAP: the plastic back that holds the brushes and the rear bearing, with the two
  // terminals the wires solder to (red +, black -). Cut away at the front too.
  const ec = node("endcap", root);
  const cap = shellX(ec, CAN[0] - 0.48, CAN[0], RC - 0.02, M.cap, OPEN, 16, M.dark);
  cap.position.y = SY;
  cyl(ec, RC - 0.02, 0.05, M.cap, CAN[0] - 0.5, SY, 0, "x", 16);
  cyl(ec, 0.08, 0.1, M.brass, CAN[0] - 0.56, SY, 0, "x", 8);
  box(ec, 0.06, 0.2, 0.12, M.red, CAN[0] - 0.56, SY + 0.32, 0.15);
  box(ec, 0.06, 0.2, 0.12, M.black, CAN[0] - 0.56, SY - 0.32, 0.15);
  merge(ec);

  // 8. PROPELLER: two blades on the front of the shaft. Each blade is tilted, so as it turns it
  // pushes air backwards, and the air pushes the propeller (and the drone) forwards.
  const pr = node("propeller", root);
  const ps = node("propeller_spin", pr, CAN[1] + 0.55, SY, 0);
  cyl(ps, 0.12, 0.22, M.dark, 0, 0, 0, "x", 8);
  for (const s of [1, -1]) box(ps, 0.05, 1.05, 0.2, M.prop, 0, s * 0.6, 0, 0, 0, 0).rotation.y = s * 0.35;
  merge(ps);

  // 9. BATTERY: a holder of four AA cells (1.5 volts each) on the bench, wired to the terminals.
  const bt = node("battery", root);
  span(bt, [-3.2, 0, -0.55], [-1.9, 0.12, 0.55], M.dark);
  for (let k = 0; k < 4; k++) {
    cyl(bt, 0.12, 1.1, M.cell, -2.55, 0.25, -0.39 + k * 0.26, "x", 8);
    cyl(bt, 0.05, 0.06, M.steel, -1.97, 0.25, -0.39 + k * 0.26, "x", 6);
  }
  pipe(bt, [[-1.95, 0.25, 0.45], [-1.7, 0.4, 0.5], [-1.6, SY + 0.32, 0.4], [CAN[0] - 0.6, SY + 0.32, 0.15]], 0.035, M.red, 4);
  pipe(bt, [[-1.95, 0.25, -0.45], [-1.6, 0.35, -0.3], [-1.6, SY - 0.32, 0.25], [CAN[0] - 0.6, SY - 0.32, 0.15]], 0.035, M.black, 4);
  merge(bt);

  // ---------------------------------------------------------------- TRY IT only (driven by code)
  // Smoke when the coils overheat, and a lime arrow for the pull the propeller makes.
  for (let k = 0; k < 4; k++) {
    const s = node(`smoke_${k}`, root, -0.2 + k * 0.15, SY + 0.6, 0.1);
    box(s, 0.22, 0.22, 0.22, M.smoke, 0, 0, 0);
    s.scale.setScalar(0);
  }
  const lf = node("lift", root, CAN[1] + 1.0, SY, 0);
  box(lf, 0.9, 0.08, 0.08, M.lift, 0.45, 0, 0);
  cyl(lf, 0.16, 0.26, M.lift, 1.0, 0, 0, "x", 4, 0.001).rotation.z = -Math.PI / 2;
  lf.scale.setScalar(0);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  for (const id of ["armature_spin", "commutator_spin", "propeller_spin"]) tracks.push(track(id, "rotation", DUR, (t) => [rotor(t), 0, 0], 30));
  // The coils the commutator is feeding light up: two at a time, swapping as it turns.
  ARMS.forEach((a, k) => tracks.push(track(`coil_live_${k}`, "scale", DUR, (t) => (go(t) > 0.15 && Math.abs(Math.sin(rotor(t) + a)) > 0.5 ? 1 : 0), 30)));
  // Current out of the battery's + end, up the red wire and in; back down the black wire.
  const pw = node("power", life);
  tracks.push(...arrowStream("cur_in", pw, [[-1.95, 0.32, 0.45], [-1.7, 0.47, 0.5], [-1.6, SY + 0.39, 0.4], [CAN[0] - 0.6, SY + 0.39, 0.15]], 3, 2, DUR, M.power, 0.22));
  tracks.push(...arrowStream("cur_out", pw, [[CAN[0] - 0.6, SY - 0.25, 0.25], [-1.6, SY - 0.25, 0.32], [-1.6, 0.42, -0.3], [-1.95, 0.32, -0.45]], 3, 2, DUR, M.power, 0.22));
  tracks.push(track("power", "scale", DUR, (t) => (go(t) > 0.05 ? 1 : 0), 20));
  // Air pushed backwards past the propeller.
  const ai = node("air", life);
  for (const z of [-0.45, 0.45]) tracks.push(...arrowStream(`air${z > 0 ? "f" : "b"}`, ai, [[CAN[1] + 1.4, SY + 0.35, z], [CAN[1] - 0.1, SY + 0.35, z]], 2, 1.5, DUR, M.air, 0.26));
  tracks.push(track("air", "scale", DUR, (t) => (go(t) > 0.4 ? 1 : 0), 20));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

// ---------------------------------------------------------------- TRY IT
// A small, honest model of a brushed DC motor spinning a propeller:
//   volts V = 1.5 x cells; the motor constant k grows with magnet strength and coil turns;
//   coil resistance R grows with turns; current I = (V - k w) / R; motor torque k I balances the
//   propeller's drag c w^2. Heat in the coils is I^2 R. To lift the drone: at least LIFT_RPM,
//   with heat no more than HEAT_MAX. Two of the 16 setups win.
export const LIFT_RPM = 7000;
export const HEAT_MAX = 8;
export function runMotor({ cells, magnet, turns }) {
  const V = 1.5 * cells;
  const mag = magnet === "strong" ? 1 : 0.6;
  const n = turns === "many" ? 1.3 : 0.7;
  const k = 0.004 * mag * n;
  const R = 1.0 * n;
  const c = 1.2e-8;
  const b = (k * k) / R;
  const w = (-b + Math.sqrt(b * b + (4 * c * k * V) / R)) / (2 * c);
  const amps = (V - k * w) / R;
  const rpm = (w * 60) / TAU;
  const heat = amps * amps * R;
  const lift = rpm >= LIFT_RPM;
  const cool = heat <= HEAT_MAX;
  return { volts: V, rpm, amps, heat, lift, cool, win: lift && cool };
}

const CHOICES = {
  cells: [1, 2, 3, 4],
  magnet: ["weak", "strong"],
  turns: ["few", "many"],
};

/** Moves the TRY IT effects on the model: red coils and smoke when hot, the pull arrow when it lifts. */
function tryUpdate(model, s, time) {
  const hotOn = s.ran && !s.result.cool;
  model.traverse((o) => {
    if (o.name.startsWith("coil_hot_")) o.scale.setScalar(hotOn ? 1 : 0);
    if (o.name.startsWith("smoke_")) {
      const k = +o.name.slice(6);
      const ph = ((time * 0.6 + k / 4) % 1);
      o.position.y = SY + 0.6 + ph * 1.4;
      o.scale.setScalar(hotOn ? 0.6 + ph * 0.9 : 0);
    }
    if (o.name === "lift") o.scale.set(s.ran ? Math.min(1.6, (s.result.rpm / LIFT_RPM) ** 2) : 0, s.ran ? 1 : 0, s.ran ? 1 : 0);
  });
}

export const DCMOTOR = {
  id: "dcmotor",
  world: "parts",
  build: buildDCMotor,
  clip: "how_it_works",
  available: true,
  display: 4.2,
  xray: ["can", "endcap"],
  views: { explore: [1.2, 2.6, 5.6], how: [0.2, 2.4, 5.4], build: [5.5, 6.5, 8.5] },
  parts: ["stand", "can", "magnets", "armature", "commutator", "brushes", "endcap", "propeller", "battery"],
  steps: [["stand"], ["can"], ["magnets"], ["armature"], ["commutator"], ["brushes"], ["endcap"], ["propeller"], ["battery"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
  foundIn: ["drone", "rover", "arm", "humanoid"],
  tryit: { choices: CHOICES, heads: { cells: "battery" }, start: { cells: 1, magnet: "weak", turns: "few" }, run: runMotor, update: tryUpdate, wins: 2, spinAt: 6000 },
};
