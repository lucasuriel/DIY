// VENTILATOR: an intensive-care ventilator breathing for a patient, built in its real order, one
// node per layer: the stand, the patient, the lungs (with the breathing tube and diaphragm), the
// oxygen supply, the ventilator unit (its case cut away to show the blower and valves), the
// humidifier, the breathing circuit and the controls. Units are metres; +z is the front.
// How It Works (24 s loop): six breaths. For each one the blower pushes air (cyan) and the mixer
// adds oxygen (white); the mix runs through the warm humidifier, along the blue hose and down the
// tube, and the lungs fill. The exhale valve stays shut for a moment to hold the breath, then
// opens: the lungs spring back on their own and the used air (grey) flows back along the other
// hose and out. The screen draws the pressure for every breath.
import * as THREE from "three";
import { arrowStream, box, breathe, cyl, hose, mat, merge, node, pipe, span, track } from "../structures/sk.js";
import { TAU, smooth } from "../power/pk.js";
import { cart, patient, trace } from "./mk.js";

const DUR = 24;
const BREATH = 4; // seconds per breath (15 a minute)
const PX = -0.9;
const S = 2.0 / 1.75; // the patient's scale
const SEAT = 0.75; // seat top
const YP = SEAT - 0.37 * S; // the patient's feet
const C = (lx, ly, lz = 0) => [PX + lx * S, YP + (ly - 0.37) * S, lz * S]; // a point on the seated body
const LS = 0.55; // the lungs' scale
const DIA = C(0, 0.86, 0); // diaphragm
const Y = C(0, 1.53, 0.4); // the Y-piece, in front of the mouth
const TUBE = [Y, C(0, 1.53, 0.15), C(0, 1.46, 0.05), C(0, 1.3, 0.01)];
const UX = 1.0; // ventilator unit centre x
const phase = (t) => (t % BREATH) / BREATH;
const IN = 0.32; // breathing in ends here
const HOLD = 0.4; // and the hold ends here
// How full the lungs are, 0 to 1.
const fill = (t) => { const p = phase(t); return p < IN ? smooth(p / IN) : p < HOLD ? 1 : 1 - smooth((p - HOLD) / 0.45); };
const pressure = (t) => { const p = phase(t); return p < IN ? 0.2 + 0.75 * smooth(p / IN) : p < HOLD ? 0.75 : Math.max(0.05, 0.75 - 4 * (p - HOLD)); };
const inhaling = (t) => phase(t) < IN;
const exhaling = (t) => { const p = phase(t); return p > HOLD && p < 0.85; };

export function buildVentilator() {
  const scene = new THREE.Group();
  const root = node("ventilator", scene);
  const M = {
    wood: mat("#8B7B66", { noise: 6 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    cushion: mat("#3a6a8a", { noise: 3 }),
    gown: mat("#5a8aa8", { noise: 4 }),
    lung: mat("#d88a9a", { noise: 4 }),
    airway: mat("#E6E0D2", { noise: 3 }),
    muscle: mat("#a84a4a", { noise: 4 }),
    tube: mat("#cfe0e8", { plain: true, glass: 0.5 }),
    o2: mat("#3a8a5a", { noise: 3 }),
    o2wall: mat("#E6E0D2", { noise: 2 }),
    cab: mat("#d8d4ca", { noise: 4 }),
    inside: mat("#5a6068", { noise: 4 }),
    fan: mat("#3a60c0", { noise: 3 }),
    valve: mat("#c8693a", { noise: 3 }),
    hoseIn: mat("#6a9ae0", { noise: 2 }),
    hoseOut: mat("#B3AA9D", { noise: 2 }),
    water: mat("#3b8fe0", { plain: true, glow: "#1a4a8a", glass: 0.55 }),
    heater: mat("#a8402e", { noise: 3 }),
    screen: mat("#0f1f2a", { plain: true }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    air: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    oxy: mat("#E6E0D2", { plain: true, glow: "#7E766C" }),
    used: mat("#9aa3a8", { plain: true, glow: "#4a4a52" }),
  };

  // 1. STAND: a chair with a high back, so the patient sits propped upright (in intensive care they
  // would lie back on a bed, propped up the same way, which helps the lungs).
  const sd = node("stand", root);
  span(sd, [PX - 0.42, 0.0, -0.45], [PX + 0.42, 0.05, 0.75], M.steel);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) span(sd, [PX + sx * 0.3 - 0.03, 0.05, sz * 0.24 - 0.03], [PX + sx * 0.3 + 0.03, SEAT - 0.08, sz * 0.24 + 0.03], M.steel);
  span(sd, [PX - 0.34, SEAT - 0.1, -0.32], [PX + 0.34, SEAT, 0.34], M.cushion);
  span(sd, [PX - 0.34, SEAT, -0.34], [PX + 0.34, SEAT + 1.0, -0.22], M.cushion);
  span(sd, [PX - 0.3, YP - 0.05, 0.38], [PX + 0.3, YP, 0.7], M.steel); // footrest
  for (const sx of [-1, 1]) span(sd, [PX + sx * 0.26 - 0.02, YP, 0.3], [PX + sx * 0.26 + 0.02, SEAT - 0.1, 0.34], M.steel);
  merge(sd);

  // 2. PATIENT: too ill to breathe alone, so the machine breathes for them through a soft tube
  // passed through the mouth into the windpipe. The whole body is see-through here.
  const pt = node("patient", root);
  patient("vent_pt", pt, { x: PX, y: YP, pose: "sit", h: 2.0, skin: "#8d5f3e", hair: "#1c1c22", arms: { L: [0, 0, -0.12], R: [0, 0, 0.12] } });

  // 3. LUNGS: two spongy lungs full of tiny air sacs, the windpipe that branches into them, and
  // the dome-shaped diaphragm muscle underneath. The breathing tube ends in the windpipe.
  const lg = node("lungs", root);
  for (const s of [-1, 1]) {
    const l = node(`lungs_${s < 0 ? "L" : "R"}`, lg, ...C(s * 0.1, 1.1, 0));
    l.scale.setScalar(LS);
    box(l, 0.28, 0.6, 0.34, M.lung, 0, 0, 0);
    box(l, 0.22, 0.12, 0.28, M.lung, 0, 0.34, 0);
    merge(l);
  }
  const WP = C(0, 1.28, 0.01);
  cyl(lg, 0.025, 0.24, M.airway, WP[0], WP[1] + 0.08, WP[2], "y", 6);
  for (const s of [-1, 1]) pipe(lg, [WP, C(s * 0.08, 1.2, 0.01)], 0.02, M.airway, 5);
  const dia = node("lungs_diaphragm", lg, ...DIA);
  dia.scale.setScalar(LS);
  box(dia, 0.82, 0.06, 0.46, M.muscle, 0, 0, 0);
  box(dia, 0.5, 0.08, 0.4, M.muscle, 0, 0.06, 0);
  merge(dia);
  // The breathing tube: in at the mouth, down the windpipe.
  pipe(lg, TUBE, 0.022, M.tube, 5);
  merge(lg);

  // 4. OXYGEN: a cylinder of pure oxygen with a regulator that lowers its pressure. Air alone has about a fifth
  // oxygen; sick lungs may need much more, so the ventilator mixes in exactly what's set.
  const ox = node("oxygen", root);
  const OX = UX + 0.75;
  cyl(ox, 0.13, 1.0, M.o2, OX, 0.5, -0.35, "y", 10);
  cyl(ox, 0.13, 0.15, M.o2wall, OX, 1.07, -0.35, "y", 10, 0.06); // white shoulder
  box(ox, 0.1, 0.12, 0.1, M.steel, OX, 1.22, -0.35); // regulator
  cyl(ox, 0.05, 0.03, M.led, OX, 1.25, -0.29, "z", 8); // gauge
  pipe(ox, [[OX, 1.28, -0.35], [OX - 0.1, 1.35, -0.3], [UX + 0.45, 1.05, -0.28], [UX + 0.2, 1.0, -0.25]], 0.03, M.o2, 5);
  merge(ox);

  // 5. UNIT: the ventilator. A fast blower makes the push, a mixer valve adds oxygen, a sensor
  // measures every breath and an exhale valve lets the used air out. The front is cut away.
  const un = node("unit", root);
  cart(un, UX, -0.1, 1.0, 0.8, 0.75, M);
  span(un, [UX - 0.45, 0.83, -0.45], [UX + 0.45, 1.33, -0.4], M.cab); // back
  for (const x of [UX - 0.45, UX + 0.42]) span(un, [x, 0.83, -0.45], [x + 0.03, 1.33, 0.25], M.cab);
  span(un, [UX - 0.45, 1.3, -0.45], [UX + 0.45, 1.33, 0.25], M.cab);
  span(un, [UX - 0.42, 0.83, -0.4], [UX + 0.42, 0.85, 0.22], M.inside);
  cyl(un, 0.13, 0.12, M.dark, UX - 0.22, 1.02, -0.1, "z", 10); // blower housing
  box(un, 0.12, 0.12, 0.1, M.valve, UX + 0.15, 1.0, -0.25); // oxygen mixer
  box(un, 0.1, 0.1, 0.1, M.valve, UX + 0.25, 1.12, 0.1); // exhale valve
  box(un, 0.12, 0.06, 0.06, M.dark, UX - 0.02, 1.0, 0.05); // flow sensor
  pipe(un, [[UX - 0.1, 1.02, -0.1], [UX + 0.15, 1.0, -0.2], [UX + 0.0, 1.0, 0.05], [UX - 0.1, 1.0, 0.22]], 0.03, M.hoseIn, 4);
  merge(un);
  const fan = node("unit_fan", un, UX - 0.22, 1.02, -0.04);
  for (let k = 0; k < 5; k++) box(fan, 0.02, 0.2, 0.03, M.fan, 0, 0.0, 0, 0, 0, (k / 5) * Math.PI);
  merge(fan);

  // 6. HUMIDIFIER: dry gas from a machine would parch the airways, so it bubbles past a heated
  // chamber of water and leaves warm and damp, like air breathed through the nose.
  const hu = node("humidifier", root);
  span(hu, [UX - 0.5, 0.25, 0.32], [UX - 0.15, 0.32, 0.62], M.heater);
  cyl(hu, 0.14, 0.22, M.water, UX - 0.32, 0.44, 0.47, "y", 10);
  cyl(hu, 0.15, 0.04, M.cab, UX - 0.32, 0.57, 0.47, "y", 10);
  merge(hu);

  // 7. CIRCUIT: the breathing hoses. Fresh gas goes out along the blue one, used air comes back
  // along the grey one; they meet at a Y-piece by the patient's mouth.
  const ci = node("circuit", root);
  const INP = [[UX - 0.1, 1.0, 0.25], [UX - 0.3, 0.75, 0.47], [UX - 0.32, 0.59, 0.47]];
  pipe(ci, INP, 0.045, M.hoseIn, 6);
  // The two hoses run side by side in a gentle curve from the machine up to the Y-piece.
  const INP2 = hose(ci, [[UX - 0.32, 0.59, 0.55], [UX - 0.55, 0.85, 0.85], [0.0, 1.25, 0.95], [PX + 0.4, Y[1] - 0.05, Y[2] + 0.35], [Y[0] + 0.03, Y[1], Y[2] + 0.03]], 0.04, M.hoseIn, 8);
  const OUTP = hose(ci, [[Y[0] + 0.03, Y[1] - 0.02, Y[2] - 0.02], [PX + 0.42, Y[1] - 0.15, Y[2] + 0.22], [0.0, 1.15, 0.8], [UX - 0.2, 1.2, 0.55], [UX + 0.25, 1.15, 0.15]], 0.04, M.hoseOut, 8);
  box(ci, 0.1, 0.08, 0.08, M.dark, ...Y); // Y-piece
  merge(ci);

  // 8. CONTROLS: the screen and dials where the team sets how big each breath is, how many a
  // minute and how much oxygen, and where alarms warn if anything changes.
  const co = node("controls", root);
  span(co, [UX - 0.4, 1.36, -0.42], [UX + 0.4, 1.9, -0.32], M.dark);
  span(co, [UX - 0.35, 1.4, -0.32], [UX + 0.35, 1.85, -0.31], M.screen);
  for (let k = 0; k < 3; k++) cyl(co, 0.04, 0.04, M.steel, UX - 0.2 + k * 0.2, 1.39, -0.3, "z", 8);
  box(co, 0.05, 0.05, 0.02, M.led, UX + 0.33, 1.87, -0.3);
  span(co, [UX - 0.05, 1.33, -0.42], [UX + 0.05, 1.36, -0.35], M.steel);
  merge(co);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...breathe("vent_pt", DUR, { look: 0.15 }));

  for (const s of ["L", "R"]) tracks.push(track(`lungs_${s}`, "scale", DUR, (t) => { const f = fill(t); return [LS * (1 + 0.25 * f), LS * (1 + 0.12 * f), LS * (1 + 0.25 * f)]; }, 30));
  tracks.push(track("lungs_diaphragm", "position", DUR, (t) => [DIA[0], DIA[1] - 0.05 * fill(t), DIA[2]], 30));
  tracks.push(track("unit_fan", "rotation", DUR, (t) => [0, 0, (60 * TAU * t) / DUR], 30));

  // Breathing in: air from the blower, oxygen from the wall, through the humidifier to the lungs.
  const ins = node("breath_in", life);
  tracks.push(...arrowStream("o2", ins, [[UX + 0.75, 1.3, -0.35], [UX + 0.65, 1.37, -0.3], [UX + 0.45, 1.08, -0.28], [UX + 0.2, 1.03, -0.25]], 2, 1, DUR, M.oxy, 0.14));
  tracks.push(...arrowStream("air", ins, [[UX - 0.1, 1.05, -0.1], [UX + 0.0, 1.05, 0.05], ...INP, ...INP2, ...TUBE.slice(1)], 7, 1.2, DUR, M.air, 0.12));
  tracks.push(track("breath_in", "scale", DUR, (t) => (inhaling(t) ? 1 : 0), 30));
  // Breathing out: used air back along the grey hose and out of the exhale valve.
  const outs = node("breath_out", life);
  tracks.push(...arrowStream("out", outs, [...TUBE.slice(1).reverse(), ...OUTP, [UX + 0.6, 1.12, 0.3]], 6, 1.4, DUR, M.used, 0.12));
  tracks.push(track("breath_out", "scale", DUR, (t) => (exhaling(t) ? 1 : 0), 30));
  // The pressure trace on the screen.
  const tr = node("pressure_trace", life);
  tracks.push(...trace("pdot", tr, UX - 0.3, 1.5, -0.3, 0.6, 0.55, 28, DUR, (t) => pressure(t) * 2 - 1, M.led, 0.1));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const VENTILATOR = {
  id: "ventilator",
  world: "med",
  build: buildVentilator,
  clip: "how_it_works",
  available: true,
  display: 3.6,
  views: { explore: [0.8, 2.9, 5.8], how: [0.4, 2.9, 5.2], build: [6.5, 8.5, 10.5] },
  parts: ["stand", "patient", "lungs", "oxygen", "unit", "humidifier", "circuit", "controls"],
  steps: [["stand"], ["patient"], ["lungs"], ["unit"], ["oxygen"], ["humidifier"], ["circuit"], ["controls"]],
  tutorial: { parts: 6, tools: 6, steps: 6 },
};
