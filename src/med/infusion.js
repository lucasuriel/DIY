// INFUSION PUMP: a hospital pump that gives fluid and medicine into a vein at an exact rate, built
// in its real order, one node per layer: the drip stand, the bag, the drip chamber, the pump (its
// front cut away to show the fingers that squeeze the tube), the safety sensors, the line, and the
// patient's arm with its cannula. Units are metres; +z is the front.
// How It Works (24 s loop): drops fall in the drip chamber and the sensor counts them. Inside the
// pump a row of fingers presses the tube one after another, like a wave, pushing an exact amount
// along each turn: cyan arrows flow down the line into the arm. Then an air bubble comes down the
// tube: the air sensor spots it, the pump stops at once and the alarm flashes red, so no air reaches
// the vein. A nurse clears it and the pump carries on.
import * as THREE from "three";
import { arrowStream, box, breathe, cyl, hose, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";
import { armPatient } from "./mk.js";
import { TAU } from "../power/pk.js";

const DUR = 24;
const PX = 0.3; // pole x
const PUMP = { x0: PX - 0.05, x1: PX + 0.5, y0: 1.05, y1: 1.6 }; // pump case
const TX = PX + 0.03; // the tube runs down the pump's left side here
const FZ = 0.33; // tube depth in the pump's channel
const BUBBLE = [12.5, 14.6, 18]; // a bubble enters, is caught, is cleared
const stopped = (t) => t > BUBBLE[1] && t < BUBBLE[2];
// The fingers' cycle; frozen while the alarm is on.
const pumpTime = (t) => (t < BUBBLE[1] ? t : t < BUBBLE[2] ? BUBBLE[1] : t - (BUBBLE[2] - BUBBLE[1]));

export function buildInfusion() {
  const scene = new THREE.Group();
  const root = node("infusion", scene);
  const M = {
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    chair: mat("#3a6a8a", { noise: 4 }),
    bag: mat("#cfe0e8", { plain: true, glass: 0.35 }),
    fluid: mat("#9ad0e8", { plain: true, glass: 0.5 }),
    label: mat("#E6E0D2", { noise: 2 }),
    tube: mat("#cfe0e8", { plain: true, glass: 0.55 }),
    clamp: mat("#3a60c0", { noise: 3 }),
    case: mat("#d8d4ca", { noise: 4 }),
    inside: mat("#5a6068", { noise: 4 }),
    finger: mat("#c8693a", { noise: 3 }),
    cam: mat("#B3AA9D", { noise: 3 }),
    sensor: mat("#5a8a5a", { noise: 3 }),
    tape: mat("#E6E0D2", { noise: 2 }),
    yellow: mat("#e0b040", { noise: 2 }),
    screen: mat("#0f1f2a", { plain: true }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    flow: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    drop: mat("#9ad0e8", { plain: true, glow: "#3a8ab0" }),
    bubble: mat("#ffffff", { plain: true, glow: "#a8c8d8" }),
    alarm: mat("#ff3a2a", { plain: true, glow: "#ff3a2a" }),
  };

  // 1. POLE: a drip stand on five wheels, so it can roll along with the patient.
  const po = node("pole", root);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU;
    span(po, [PX - 0.02, 0.06, -0.02], [PX + 0.02, 0.1, 0.02], M.steel);
    const leg = box(po, 0.36, 0.04, 0.05, M.steel, PX + Math.cos(a) * 0.18, 0.1, Math.sin(a) * 0.18, 0, -a, 0);
    cyl(po, 0.04, 0.04, M.dark, PX + Math.cos(a) * 0.36, 0.04, Math.sin(a) * 0.36, "x", 6);
    leg.position.y = 0.1;
  }
  cyl(po, 0.02, 2.35, M.steel, PX, 1.25, 0, "y", 6);
  for (const s of [-1, 1]) pipe(po, [[PX, 2.42, 0], [PX + s * 0.15, 2.45, 0], [PX + s * 0.18, 2.4, 0]], 0.012, M.steel, 4);
  merge(po);

  // 2. BAG: the fluid: salt water, sugar water or medicine, hung high.
  const bg = node("bag", root);
  span(bg, [PX - 0.32, 1.95, -0.04], [PX - 0.04, 2.38, 0.04], M.bag);
  span(bg, [PX - 0.31, 1.97, -0.035], [PX - 0.05, 2.22, 0.035], M.fluid);
  span(bg, [PX - 0.25, 2.05, 0.04], [PX - 0.11, 2.15, 0.045], M.label);
  merge(bg);

  // 3. DRIP CHAMBER: a little clear chamber under the bag where you can see the drops fall. A
  // sensor clipped round it counts them, and a roller clamp below can pinch the line shut by hand.
  const dr = node("drip", root);
  cyl(dr, 0.03, 0.12, M.tube, PX - 0.18, 1.86, 0.0, "y", 8);
  cyl(dr, 0.028, 0.04, M.fluid, PX - 0.18, 1.82, 0.0, "y", 8);
  box(dr, 0.09, 0.05, 0.09, M.sensor, PX - 0.18, 1.9, 0.0);
  box(dr, 0.06, 0.1, 0.05, M.clamp, PX - 0.18, 1.7, 0.03);
  merge(dr);

  // 4. PUMP: clamped to the pole. Inside, a motor turns a shaft of offset cams that push a row of
  // fingers against the tube one after another, squeezing fluid along in exact little amounts.
  const pu = node("pump", root);
  const { x0, x1, y0, y1 } = PUMP;
  span(pu, [x0, y0, 0.05], [x1, y1, 0.08], M.case); // back
  span(pu, [x1 - 0.03, y0, 0.05], [x1, y1, 0.38], M.case);
  span(pu, [x0, y1 - 0.03, 0.05], [x1, y1, 0.38], M.case);
  span(pu, [x0, y0, 0.05], [x1, y0 + 0.03, 0.38], M.case);
  span(pu, [x0 + 0.1, y0 + 0.03, 0.36], [x1 - 0.03, y1 - 0.03, 0.38], M.case); // front, right of the tube channel
  span(pu, [x0 + 0.12, y0 + 0.28, 0.38], [x1 - 0.06, y1 - 0.06, 0.39], M.screen);
  for (let k = 0; k < 3; k++) box(pu, 0.06, 0.04, 0.02, M.cam, x0 + 0.18 + k * 0.1, y0 + 0.12, 0.39);
  span(pu, [PX - 0.04, y0 + 0.2, -0.04], [PX + 0.04, y0 + 0.35, 0.05], M.dark); // pole clamp
  cyl(pu, 0.025, y1 - y0 - 0.1, M.cam, TX + 0.11, (y0 + y1) / 2, 0.2, "y", 6); // camshaft
  box(pu, 0.08, 0.1, 0.08, M.dark, TX + 0.11, y0 + 0.06, 0.2); // motor
  merge(pu);
  const fingers = [];
  for (let k = 0; k < 6; k++) {
    const id = `pump_finger${k}`;
    const f = node(id, pu, TX + 0.07, y1 - 0.1 - k * 0.065, FZ - 0.05);
    box(f, 0.05, 0.05, 0.1, M.finger, 0, 0, 0);
    merge(f);
    fingers.push(id);
  }

  // 5. SENSORS: an air sensor on the line below the pump listens for bubbles with sound, and a
  // pressure sensor feels if the line is blocked. Either one stops the pump and sounds the alarm.
  const se = node("sensors", root);
  box(se, 0.08, 0.1, 0.08, M.sensor, TX, y0 - 0.08, FZ);
  box(se, 0.08, 0.06, 0.08, M.yellow, TX, y0 - 0.22, FZ);
  pipe(se, [[TX + 0.04, y0 - 0.08, FZ - 0.04], [x0 + 0.15, y0 + 0.05, 0.1]], 0.01, M.dark, 4);
  merge(se);

  // 7. ARM: the patient sits in a recliner with their arm out. A cannula, a soft plastic tube left
  // in a vein on the back of the hand, is taped in place; the line clips onto it.
  const am = node("arm", root);
  const { point } = armPatient("inf_pt", am, -1.75, 0.05, M, { skin: "#e0b896", hair: "#8a5a2a" });
  const CAN = point(0.58, 0.07);
  box(am, 0.1, 0.015, 0.08, M.tape, CAN[0], CAN[1] + 0.01, CAN[2]);
  box(am, 0.05, 0.035, 0.035, M.yellow, CAN[0] + 0.06, CAN[1] + 0.03, CAN[2]);
  merge(am);

  // 6. LINE: thin clear tubing from the drip chamber, through the pump, down to the cannula.
  const ln = node("line", root);
  const UP = [[PX - 0.18, 1.66, 0.03], [PX - 0.18, 1.64, 0.25], [TX, y1 + 0.04, FZ], [TX, y0 - 0.03, FZ]];
  const DOWN = [[TX, y0 - 0.03, FZ], [TX, y0 - 0.3, FZ], ...hose(ln, [[TX, y0 - 0.3, FZ], [TX - 0.15, 0.75, 0.5], [-0.6, 0.85, 0.45], [CAN[0] + 0.25, CAN[1] + 0.06, CAN[2] + 0.1], [CAN[0] + 0.08, CAN[1] + 0.03, CAN[2]]], 0.012, M.tube, 5)];
  pipe(ln, UP, 0.012, M.tube, 4);
  pipe(ln, DOWN.slice(0, 2), 0.012, M.tube, 4);
  merge(ln);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...breathe("inf_pt", DUR, { look: 0.15 }));

  // The fingers press in a wave down the tube.
  fingers.forEach((id, k) => tracks.push(track(id, "position", DUR, (t) => {
    const s = Math.max(0, Math.sin(pumpTime(t) * 4 - k * 0.9));
    return [TX + 0.07 - 0.035 * s, y1 - 0.1 - k * 0.065, FZ - 0.05];
  }, 30)));
  // Drops falling in the chamber (they keep dripping only while the pump runs).
  const dp = node("drops", life);
  box(dp, 0.02, 0.025, 0.02, M.drop);
  tracks.push(track("drops", "position", DUR, (t) => [PX - 0.18, 1.91 - 0.07 * ((pumpTime(t) / 0.9) % 1), 0.0], 30));
  tracks.push(track("drops", "scale", DUR, (t) => (stopped(t) ? 0 : 1), 30));
  // Fluid flowing down the line into the arm.
  const fl = node("flow", life);
  tracks.push(...arrowStream("f1", fl, [...UP, ...DOWN.slice(1)], 7, 3, DUR, M.flow, 0.06));
  tracks.push(track("flow", "scale", DUR, (t) => (stopped(t) ? 0 : 1), 30));
  // The air bubble: comes down from the drip chamber, is caught at the sensor, then cleared.
  const bb = node("bubble", life);
  cyl(bb, 0.018, 0.05, M.bubble, 0, 0, 0, "y", 6);
  const bpath = (k) => {
    const pts = [[PX - 0.18, 1.66, 0.03], [PX - 0.18, 1.64, 0.25], [TX, y1 + 0.04, FZ], [TX, y0 - 0.08, FZ]];
    const seg = Math.min(2, Math.floor(k * 3));
    const f = k * 3 - seg;
    return pts[seg].map((v, i) => v + (pts[seg + 1][i] - v) * f);
  };
  tracks.push(track("bubble", "position", DUR, (t) => bpath(Math.min(1, Math.max(0, (t - BUBBLE[0]) / (BUBBLE[1] - BUBBLE[0])))), 30));
  tracks.push(track("bubble", "scale", DUR, (t) => onBetween(t, BUBBLE[0], BUBBLE[2], 0.1), 30));
  // Alarm: the sensor and the pump's light flash red while it's stopped.
  const al = node("alarm", life);
  box(al, 0.1, 0.12, 0.1, M.alarm, TX, y0 - 0.08, FZ);
  box(al, 0.06, 0.06, 0.02, M.alarm, x1 - 0.08, y1 - 0.03, 0.39);
  span(al, [x0 + 0.12, y0 + 0.28, 0.392], [x1 - 0.06, y1 - 0.06, 0.395], M.alarm);
  tracks.push(track("alarm", "scale", DUR, (t) => (stopped(t) && Math.sin(t * 12) > 0 ? 1 : 0), 30));
  // The screen: a bar for the rate, steady while it runs.
  const rb = node("rate", life, x0 + 0.16, y0 + 0.32, 0.392);
  box(rb, 0.25, 0.04, 0.01, M.led, 0.125, 0, 0);
  tracks.push(track("rate", "scale", DUR, (t) => (stopped(t) ? 0 : 1), 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const INFUSION = {
  id: "infusion",
  world: "med",
  build: buildInfusion,
  clip: "how_it_works",
  available: true,
  display: 3.4,
  views: { explore: [-0.3, 2.6, 5.4], how: [-0.5, 2.4, 4.6], build: [6.5, 8.5, 10.5] },
  parts: ["pole", "bag", "drip", "pump", "sensors", "line", "arm"],
  steps: [["pole"], ["bag"], ["drip"], ["pump"], ["sensors"], ["arm"], ["line"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
