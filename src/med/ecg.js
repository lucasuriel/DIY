// ECG MONITOR: a heart monitor and the patient it's watching, built in its real order, one node
// per layer: the stand, the patient (with a see-through chest), the heart and its wiring (the
// pacemaker cells that set off each beat), the sticky electrodes, the lead cables, the amplifier
// (its case cut away), the cart and the monitor. Units are metres; +z is the front.
// How It Works (24 s loop): every beat starts with a lime spark at the top of the heart (the
// pacemaker). It spreads over the top chambers, which glow and squeeze, pauses at the junction in
// the middle, then races down and across the big bottom chambers, which squeeze hard. That
// electricity reaches the skin, the electrodes pick up its tiny voltage, it flows down the leads to
// the amplifier, which makes it a thousand times bigger, and the monitor draws it: the familiar
// bump, spike and wave, once per beat.
import * as THREE from "three";
import { arrowStream, box, breathe, cyl, hose, mat, merge, node, pipe, span, track } from "../structures/sk.js";
import { cart, patient, trace } from "./mk.js";

const DUR = 24;
const BEATS = 20; // 50 beats a minute
const PX = -0.9; // patient centre
const S = 2.0 / 1.75; // the patient's scale (a little larger than life, so the heart shows)
const SEAT = 0.75; // seat top
const YP = SEAT - 0.37 * S; // the patient's feet
const C = (lx, ly, lz = 0.135) => [PX + lx * S, YP + (ly - 0.37) * S, lz * S]; // a point on the seated body
const HEART = C(0.05, 1.17, 0.0);
const HS = 0.62; // the heart model's scale
const beatPhase = (t) => ((t * BEATS) / DUR) % 1;
// The ECG: P wave (top chambers), QRS spike (bottom chambers), T wave (recovery).
const bump = (p, c, w) => Math.exp(-(((p - c) / w) ** 2));
const ecg = (t) => {
  const p = beatPhase(t);
  return 0.15 * bump(p, 0.1, 0.035) - 0.12 * bump(p, 0.23, 0.012) + bump(p, 0.26, 0.014) - 0.25 * bump(p, 0.29, 0.014) + 0.3 * bump(p, 0.5, 0.06);
};
const atria = (t) => bump(beatPhase(t), 0.13, 0.05);
const ventricles = (t) => bump(beatPhase(t), 0.3, 0.06);

export function buildEcg() {
  const scene = new THREE.Group();
  const root = node("ecg", scene);
  const M = {
    wood: mat("#8B7B66", { noise: 6 }),
    cushion: mat("#3a6a8a", { noise: 3 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    gown: mat("#5a8aa8", { noise: 4 }),
    heart: mat("#b0303a", { noise: 4 }),
    atrium: mat("#c85060", { noise: 3 }),
    vessel: mat("#3a50a0", { noise: 3 }),
    aorta: mat("#c8402e", { noise: 3 }),
    node: mat("#e0b040", { noise: 2 }),
    pad: mat("#E6E0D2", { noise: 2 }),
    gel: mat("#7a7a80", { noise: 2 }),
    lead: [mat("#E6E0D2", { noise: 2 }), mat("#1c1c22", { plain: true }), mat("#d04040", { noise: 2 }), mat("#3a8a4a", { noise: 2 }), mat("#3a60c0", { noise: 2 })],
    cab: mat("#d8d4ca", { noise: 4 }),
    pcb: mat("#2f6b3a", { noise: 3 }),
    chip: mat("#1c1c22", { noise: 2 }),
    screen: mat("#0f1f2a", { plain: true }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    spark: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    glowA: mat("#ff8a9a", { plain: true, glow: "#ff3a5a", glass: 0.6 }),
    glowV: mat("#ff5a6a", { plain: true, glow: "#ff2a3a", glass: 0.6 }),
    signal: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
  };

  // 1. STAND: an exam chair with a padded seat, a backrest and a footrest, so the patient sits
  // still and relaxed (moving muscles make their own electrical noise).
  const sd = node("stand", root);
  span(sd, [PX - 0.42, 0.0, -0.45], [PX + 0.42, 0.05, 0.75], M.steel);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) span(sd, [PX + sx * 0.3 - 0.03, 0.05, sz * 0.24 - 0.03], [PX + sx * 0.3 + 0.03, SEAT - 0.08, sz * 0.24 + 0.03], M.steel);
  span(sd, [PX - 0.34, SEAT - 0.1, -0.32], [PX + 0.34, SEAT, 0.34], M.cushion);
  span(sd, [PX - 0.34, SEAT, -0.34], [PX + 0.34, SEAT + 0.85, -0.22], M.cushion);
  span(sd, [PX - 0.03, SEAT - 0.1, -0.36], [PX + 0.03, SEAT + 0.6, -0.33], M.steel);
  span(sd, [PX - 0.3, YP - 0.05, 0.38], [PX + 0.3, YP, 0.7], M.steel); // footrest
  for (const sx of [-1, 1]) span(sd, [PX + sx * 0.26 - 0.02, YP, 0.3], [PX + sx * 0.26 + 0.02, SEAT - 0.1, 0.34], M.steel);
  merge(sd);

  // 2. PATIENT: a whole person, see-through so you can watch the heart while the monitor does.
  const pt = node("patient", root);
  patient("ecg_pt", pt, { x: PX, y: YP, pose: "sit", h: 2.0, arms: { L: [0, 0, -0.12], R: [0, 0, 0.12] } });

  // 3. HEART: four chambers. The two small ones on top (atria) collect blood and squeeze it down
  // into the two big ones (ventricles), which pump it to the lungs and the body. A patch of
  // pacemaker cells at the top fires each beat; a junction in the middle passes it on.
  const ht = node("heart", root, ...HEART);
  ht.scale.setScalar(HS);
  const hb = node("heart_beat", ht);
  box(hb, 0.3, 0.32, 0.26, M.heart, 0, -0.06, 0, 0, 0, 0.25);
  for (const s of [-1, 1]) box(hb, 0.14, 0.13, 0.2, M.atrium, s * 0.08, 0.16, 0);
  cyl(hb, 0.04, 0.22, M.aorta, 0.02, 0.3, 0, "y", 6);
  cyl(hb, 0.035, 0.18, M.vessel, -0.1, 0.27, -0.03, "y", 6);
  box(hb, 0.04, 0.04, 0.04, M.node, -0.11, 0.21, 0.1); // pacemaker
  box(hb, 0.03, 0.03, 0.03, M.node, 0, 0.08, 0.1); // junction
  merge(hb);
  merge(ht);

  // 4. ELECTRODES: sticky pads with a dab of gel that picks up the heart's tiny electrical signal
  // through the skin: one on each shoulder, one low on the left, and a row across the chest.
  const el = node("electrodes", root);
  const PADS = [C(-0.17, 1.33), C(0.17, 1.33), C(0.16, 0.9), C(-0.02, 1.12), C(0.1, 1.05)].map(([x, y]) => [x, y]);
  const PZ = 0.135 * S;
  for (const [x, y] of PADS) {
    cyl(el, 0.045, 0.015, M.pad, x, y, PZ, "z", 8);
    cyl(el, 0.016, 0.03, M.gel, x, y, PZ + 0.012, "z", 6);
  }
  merge(el);

  // 5. LEADS: a coloured cable from each pad, gathered into one trunk to the amplifier.
  const ld = node("leads", root);
  const JOIN = [PX + 0.5, 0.95, 0.3];
  PADS.forEach(([x, y], i) => hose(ld, [[x, y, PZ + 0.02], [x + 0.05, y - 0.06, PZ + 0.09], [(x + JOIN[0]) / 2, (y + JOIN[1]) / 2 - 0.05, JOIN[2] + 0.02], JOIN], 0.008, M.lead[i], 4));
  hose(ld, [JOIN, [0.0, 0.88, 0.36], [0.35, 0.98, 0.32], [0.5, 1.05, 0.3]], 0.018, M.dark, 6);
  merge(ld);

  // 6. AMPLIFIER: the heart's signal at the skin is about a thousandth of a volt. This makes it a
  // thousand times bigger, filters out noise from muscles and the mains, and turns it into numbers.
  // An isolation barrier inside keeps the patient safely separated from the mains power.
  const am = node("amplifier", root);
  span(am, [0.4, 0.85, -0.35], [0.95, 1.2, -0.32], M.cab); // back (the front is cut away)
  span(am, [0.4, 0.85, -0.35], [0.95, 0.88, 0.08], M.cab);
  span(am, [0.4, 1.17, -0.35], [0.95, 1.2, 0.08], M.cab);
  for (const x of [0.4, 0.92]) span(am, [x, 0.85, -0.35], [x + 0.03, 1.2, 0.08], M.cab);
  span(am, [0.45, 0.88, -0.3], [0.9, 0.9, 0.02], M.pcb);
  box(am, 0.1, 0.03, 0.1, M.chip, 0.55, 0.92, -0.1);
  box(am, 0.08, 0.03, 0.08, M.chip, 0.75, 0.92, -0.1);
  box(am, 0.02, 0.2, 0.3, M.vessel, 0.66, 0.98, -0.15); // isolation barrier
  box(am, 0.04, 0.04, 0.02, M.led, 0.94, 1.12, -0.05);
  merge(am);

  // 7. CART: a wheeled stand that carries the monitor and amplifier.
  const ct = node("cart", root);
  cart(ct, 0.9, -0.1, 1.1, 0.8, 0.82, M);
  merge(ct);

  // 8. MONITOR: draws the signal as a moving line, and works out the heart rate from the spikes.
  const mo = node("monitor", root);
  span(mo, [0.82, 0.9, -0.42], [0.98, 1.5, -0.3], M.steel);
  span(mo, [0.45, 1.45, -0.45], [1.45, 2.15, -0.3], M.dark);
  span(mo, [0.5, 1.5, -0.3], [1.4, 2.1, -0.29], M.screen);
  pipe(mo, [[0.95, 1.05, -0.35], [0.95, 1.45, -0.38]], 0.02, M.dark, 4);
  merge(mo);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...breathe("ecg_pt", DUR, { look: 0.15 }));

  // Each beat: the heart squeezes.
  tracks.push(track("heart_beat", "scale", DUR, (t) => { const v = ventricles(t); return [1 - 0.12 * v, 1 - 0.1 * v - 0.04 * atria(t), 1 - 0.12 * v]; }, 30));
  // The electrical wave through the heart: pacemaker, top chambers, junction, down and across.
  const sp = node("spark", life);
  box(sp, 0.04, 0.04, 0.04, M.spark);
  const path = [[-0.11, 0.21, 0.13], [0.0, 0.08, 0.13], [0.0, -0.12, 0.13], [0.09, -0.2, 0.13]];
  const sparkAt = (p) => {
    const k = p < 0.15 ? p / 0.15 * 0.33 : p < 0.22 ? 0.33 : p < 0.32 ? 0.33 + ((p - 0.22) / 0.1) * 0.67 : 1;
    const seg = Math.min(2, Math.floor(k * 3));
    const f = k * 3 - seg;
    const a = path[seg];
    const b = path[seg + 1];
    return [HEART[0] + HS * (a[0] + (b[0] - a[0]) * f), HEART[1] + HS * (a[1] + (b[1] - a[1]) * f), HEART[2] + HS * (a[2] + (b[2] - a[2]) * f)];
  };
  tracks.push(track("spark", "position", DUR, (t) => sparkAt(beatPhase(t)), 30));
  tracks.push(track("spark", "scale", DUR, (t) => (beatPhase(t) < 0.34 ? 1 : 0), 30));
  const ga = node("glow_atria", life, HEART[0], HEART[1] + 0.16 * HS, HEART[2]);
  ga.scale.setScalar(HS);
  box(ga, 0.32, 0.15, 0.24, M.glowA);
  tracks.push(track("glow_atria", "scale", DUR, (t) => (atria(t) > 0.4 ? HS : 0), 30));
  const gv = node("glow_ventricles", life, HEART[0], HEART[1] - 0.06 * HS, HEART[2]);
  gv.scale.setScalar(HS);
  box(gv, 0.34, 0.34, 0.3, M.glowV, 0, 0, 0, 0, 0, 0.25);
  tracks.push(track("glow_ventricles", "scale", DUR, (t) => (ventricles(t) > 0.4 ? HS : 0), 30));
  // The tiny signal from the pads down the leads to the amplifier, then up to the monitor.
  const sg = node("signal", life);
  tracks.push(...arrowStream("sg", sg, [[PADS[4][0], PADS[4][1], PZ + 0.06], [JOIN[0], JOIN[1], JOIN[2] + 0.04], [0.1, 0.97, 0.36], [0.5, 1.07, 0.34]], 4, 2, DUR, M.signal, 0.12));
  tracks.push(...arrowStream("sg2", sg, [[0.95, 1.1, -0.33], [0.95, 1.45, -0.36]], 2, 1, DUR, M.signal, 0.12));
  // The trace on the monitor, scrolling.
  const tr = node("trace", life);
  tracks.push(...trace("ecg_dot", tr, 0.56, 1.75, -0.28, 0.78, 0.55, 34, DUR, ecg, M.led, 0.035));
  const hr = node("rate", life, 1.32, 2.0, -0.28);
  box(hr, 0.08, 0.08, 0.01, M.led);
  tracks.push(track("rate", "scale", DUR, (t) => (ventricles(t) > 0.5 ? 1.4 : 1), 30));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const ECG = {
  id: "ecg",
  world: "med",
  build: buildEcg,
  clip: "how_it_works",
  available: true,
  display: 3.6,
  views: { explore: [0.8, 2.9, 5.8], how: [0.4, 2.9, 5.2], build: [6.5, 8.5, 10.5] },
  parts: ["stand", "patient", "heart", "electrodes", "leads", "amplifier", "cart", "monitor"],
  steps: [["stand"], ["patient"], ["heart"], ["electrodes"], ["leads"], ["cart"], ["amplifier"], ["monitor"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
