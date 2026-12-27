// PRINTING PRESS: a wooden screw press like Gutenberg's, which made books cheap enough for everyone.
// Units are metres x 0.6. How It Works (12 s): the printer dabs ink on the metal letters with the ink
// balls (1-3 s); lays a sheet on the tympan and folds it down (3-4.5 s); winds the bed under the
// platen (4.5-6 s); pulls the bar, the big screw turns and presses the platen down hard (6-7.5 s);
// lets go, winds the bed out (7.5-9 s) and lifts the sheet: a printed page (9.5 s).
import { box, cyl, node, person, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const S = 0.6;
const span = (t, a, b) => (t < a ? 0 : t > b ? 1 : smooth((t - a) / (b - a)));
const ink = (t) => (t > 1 && t < 3 ? Math.abs(Math.sin((t - 1) * Math.PI * 2)) : 0);
const fold = (t) => span(t, 3.5, 4.5) - span(t, 9, 9.8);
const bedIn = (t) => span(t, 4.5, 6) - span(t, 7.6, 9);
const pull = (t) => span(t, 6, 6.6) - span(t, 7, 7.5);

function buildPress() {
  const { scene, root, life, tracks } = start("press");
  const M = mats({
    oak: ["#7a5634", { noise: 6, line: "#5e4026", every: 5 }], dark: ["#4a3220", { noise: 6 }], iron: "#3a3834", brass: "#d0a040",
    type: "#5a5e66", inkM: "#1c1c22", paper: "#f2ece0", leather: "#8a5a34", stone: ["#9a948a", { noise: 7 }],
  });
  const printed = glowMat("#1c1c22");

  // 1. FRAME: two heavy oak posts joined by crossbeams, strong enough to take the huge squeeze.
  const fr = node("frame", root);
  for (const s of [-1, 1]) box(fr, 0.18 * S, 3.4 * S, 0.18 * S, M.oak, s * 0.7 * S, 1.7 * S, 0);
  box(fr, 1.6 * S, 0.25 * S, 0.3 * S, M.oak, 0, 3.3 * S, 0);
  box(fr, 1.6 * S, 0.22 * S, 0.3 * S, M.oak, 0, 2.6 * S, 0); // head, where the screw's nut is
  box(fr, 1.6 * S, 0.2 * S, 0.5 * S, M.oak, 0, 0.9 * S, 0);
  // 2. SCREW AND BAR: a big wooden screw through the head; pulling the bar turns it and drives it down.
  const sc = node("screw", root);
  const ss = node("screw_turn", sc, 0, 2.2 * S, 0);
  cyl(ss, 0.08 * S, 0.9 * S, M.dark, 0, 0.1 * S, 0, "y", 10);
  for (let k = 0; k < 6; k++) box(ss, 0.2 * S, 0.03 * S, 0.03 * S, M.dark, 0, -0.2 * S + k * 0.1 * S, 0, 0, (k / 6) * Math.PI, 0);
  box(ss, 1.1 * S, 0.06 * S, 0.06 * S, M.iron, 0.55 * S, -0.2 * S, 0); // the bar
  // 3. PLATEN: the flat block that presses the paper evenly onto the type.
  const pl = node("platen", root);
  const pm = node("platen_move", pl, 0, 1.68 * S, 0);
  box(pm, 0.8 * S, 0.1 * S, 0.6 * S, M.oak, 0, 0, 0);
  // 4. BED AND STONE: a sliding carriage with a smooth stone, wound in and out on rails.
  const bd = node("bed", root);
  for (const s of [-1, 1]) box(bd, 0.05 * S, 0.05 * S, 2.6 * S, M.dark, s * 0.4 * S, 1.02 * S, 0.6 * S);
  const bm = node("bed_move", bd, 0, 1.08 * S, 1.2 * S);
  box(bm, 0.9 * S, 0.08 * S, 0.8 * S, M.oak, 0, 0, 0);
  box(bm, 0.8 * S, 0.04 * S, 0.7 * S, M.stone, 0, 0.06 * S, 0);
  // 5. TYPE: rows of small metal letters, each one cast separately so they can be rearranged for every page.
  const tp = node("type", bm);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) box(tp, 0.05 * S, 0.05 * S, 0.06 * S, M.type, -0.27 * S + c * 0.06 * S, 0.1 * S, -0.22 * S + r * 0.08 * S);
  const inked = node("inked", tp, 0, 0.13 * S, -0.02 * S);
  box(inked, 0.6 * S, 0.005 * S, 0.47 * S, M.inkM, 0, 0, 0);
  // 6. TYMPAN AND FRISKET: a hinged frame that holds the paper in place and folds down onto the type.
  const ty = node("tympan", bm);
  const tf = node("tympan_fold", ty, 0, 0.08 * S, 0.4 * S);
  box(tf, 0.82 * S, 0.02 * S, 0.72 * S, M.dark, 0, 0, -0.36 * S);
  box(tf, 0.7 * S, 0.01 * S, 0.6 * S, M.paper, 0, -0.015 * S, -0.36 * S);
  const pr = node("print", tf, 0, -0.022 * S, -0.36 * S);
  for (let r = 0; r < 6; r++) box(pr, 0.55 * S, 0.003 * S, 0.03 * S, printed, 0, 0, -0.2 * S + r * 0.08 * S);
  // 7. INK BALLS: leather pads on handles, used to dab sticky ink evenly onto the type.
  const ib = node("ink_balls", root);
  const ibm = node("ink_move", ib, 0.9 * S, 1.3 * S, 1.2 * S);
  for (const s of [-1, 1]) { cyl(ibm, 0.09 * S, 0.07 * S, M.leather, s * 0.15 * S, 0, 0, "y", 10); cyl(ibm, 0.02 * S, 0.25 * S, M.oak, s * 0.15 * S, 0.15 * S, 0, "y", 6); }
  // 8. PRINTER: the person who works the press. A team of two could print hundreds of pages an hour.
  const pp = node("printer_person", root);
  const p = person("printer", pp, { shirt: "#3a60c0", h: 1.7 });
  p.scale.setScalar(S);
  p.position.set(0.95 * S, 0, 0.5 * S);
  p.rotation.y = -Math.PI / 2;

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("ink_move", "position", DUR, (t) => [t > 1 && t < 3 ? 0.1 * S : 0.9 * S, (1.3 - (t > 1 && t < 3 ? 0.1 + 0.05 * ink(t) : 0)) * S, 1.2 * S], 30));
  tracks.push(track("inked", "scale", DUR, (t) => (t > 1.6 && t < 9.2 ? 1 : 0.001), 30));
  tracks.push(track("tympan_fold", "rotation", DUR, (t) => [(1 - fold(t)) * 2.2, 0, 0], 30));
  tracks.push(track("bed_move", "position", DUR, (t) => [0, 1.08 * S, (1.2 - 1.2 * bedIn(t)) * S], 30));
  tracks.push(track("screw_turn", "rotation", DUR, (t) => [0, -pull(t) * 1.4, 0], 30));
  tracks.push(track("screw_turn", "position", DUR, (t) => [0, (2.2 - 0.05 * pull(t)) * S, 0], 30));
  tracks.push(track("platen_move", "position", DUR, (t) => [0, (1.68 - 0.05 * pull(t)) * S, 0], 30));
  tracks.push(track("print", "scale", DUR, (t) => (t > 7 && t < 11.8 ? 1 : 0.001), 30));
  void TAU; void life;
  return finish(scene, tracks);
}

export const PRESS = def("press", "mill", buildPress, ["frame", "screw", "platen", "bed", "type", "tympan", "ink_balls", "printer_person"], { display: 3.8 });
